import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Product } from './products'

export interface CartItem extends Product {
  quantity: number
}

export const useCartStore = defineStore('cart', () => {
  // state
  const items = ref<CartItem[]>([])

  // PBL‑1：从localStorage读取恢复购物车
  const loadFromLocalStorage = () => {
    const saved = localStorage.getItem('cart-items')
    if (saved) {
      try {
        items.value = JSON.parse(saved)
      } catch (err) {
        console.error('购物车本地数据解析失败', err)
        items.value = []
      }
    }
  }
  loadFromLocalStorage()

  // PBL‑1：深度监听购物车变化自动保存
  watch(items, (newVal) => {
    localStorage.setItem('cart-items', JSON.stringify(newVal))
  }, { deep: true })

  // getters
  const cartCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const cartTotal = computed(() => {
    return items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  })

  const isEmpty = computed(() => {
    return items.value.length === 0
  })

  // 优惠券相关 state
  const couponCode = ref('')
  const availableCoupons = ref([
    { code: 'SAVE10', type: 'fixed', value: 10, minAmount: 50, description: '满50减10' },
    { code: 'SAVE20', type: 'percent', value: 0.2, minAmount: 100, description: '满100打8折' },
    { code: 'NEWUSER', type: 'fixed', value: 15, minAmount: 0, description: '新用户立减15' }
  ])

  const discountAmount = computed(() => {
    const coupon = availableCoupons.value.find(c => c.code === couponCode.value)
    if (!coupon) return 0
    if (cartTotal.value < coupon.minAmount) return 0
    if (coupon.type === 'fixed') {
      return coupon.value
    } else if (coupon.type === 'percent') {
      return cartTotal.value * coupon.value
    }
    return 0
  })

  const finalTotal = computed(() => {
    const total = cartTotal.value - discountAmount.value
    return total > 0 ? total : 0
  })

  // actions 【AI助手模块优化 addToCart 库存、参数校验】
  const addToCart = (product: Product, quantity: number = 1) => {
    if (quantity < 1) {
      quantity = 1
    }
    const existingItem = items.value.find(item => item.id === product.id)
    if (existingItem) {
      const newQty = existingItem.quantity + quantity
      if (newQty > product.stock) {
        existingItem.quantity = product.stock
        console.warn(`商品【${product.name}】已达到库存上限`)
      } else {
        existingItem.quantity += quantity
      }
    } else {
      const realQty = Math.min(quantity, product.stock)
      items.value.push({
        ...product,
        quantity: realQty
      })
    }
  }

  const removeFromCart = (productId: number) => {
    const index = items.value.findIndex(item => item.id === productId)
    if (index > -1) {
      items.value.splice(index, 1)
    }
  }

  const updateQuantity = (productId: number, quantity: number) => {
    const item = items.value.find(i => i.id === productId)
    if (item && quantity > 0) {
      item.quantity = quantity
    }
  }

  const increaseQuantity = (productId: number) => {
    const item = items.value.find(i => i.id === productId)
    if (item) {
      item.quantity++
    }
  }

  const decreaseQuantity = (productId: number) => {
    const item = items.value.find(i => i.id === productId)
    if (item && item.quantity > 1) {
      item.quantity--
    }
  }

  const clearCart = () => {
    items.value = []
    localStorage.removeItem('cart-items') //PBL‑1清空同步删除本地存储
  }

  const applyCoupon = (code: string) => {
    const coupon = availableCoupons.value.find(c => c.code === code)
    if (coupon) {
      couponCode.value = code
      return true
    }
    return false
  }

  const removeCoupon = () => {
    couponCode.value = ''
  }

  return {
    items,
    cartCount,
    cartTotal,
    isEmpty,
    couponCode,
    availableCoupons,
    discountAmount,
    finalTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    applyCoupon,
    removeCoupon
  }
})
