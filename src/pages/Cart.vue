<template>
  <div class="cart">
    <h2 class="page-title">购物车</h2>
    <!-- 购物车有商品时 -->
    <div v-if="cartItems.length > 0" class="cart-container">
      <!-- 左侧:商品列表 -->
      <div class="cart-items">
        <div v-for="item in cartItems" :key="item.id" class="cart-item">
          <img :src="item.image" :alt="item.name" class="item-image" />
          <!-- 商品信息 -->
          <div class="item-details">
            <h3 class="item-name">{{ item.name }}</h3>
            <p class="item-price">¥{{ item.price.toFixed(2) }}</p>
          </div>
          <!-- 数量调节 -->
          <div class="item-quantity">
            <button @click="decreaseQuantity(item.id)" class="qty-btn">-</button>
            <input
              type="number"
              v-model.number="item.quantity"
              class="qty-input"
              min="1"
              @change="validateQuantity(item)"
            />
            <button @click="increaseQuantity(item.id)" class="qty-btn">+</button>
          </div>
          <!-- 金额小计 -->
          <div class="item-subtotal">
            ¥{{ (item.price * item.quantity).toFixed(2) }}
          </div>
          <!-- 删除按钮 -->
          <button @click="removeItem(item.id)" class="remove-btn">删除</button>
        </div>
      </div>
      <!-- 右侧:订单汇总 -->
      <aside class="cart-summary">
        <div class="summary-card">
          <h3>订单汇总</h3>
          <div class="summary-item">
            <span>商品总数:</span>
            <span>{{ totalQuantity }}</span>
          </div>
          <div class="summary-item">
            <span>商品总价:</span>
            <span>¥{{ totalPrice.toFixed(2) }}</span>
          </div>
          <div class="coupon-section">
            <div class="coupon-input-group">
              <input v-model="couponInput" class="coupon-input" type="text" placeholder="输入优惠码"/>
              <button @click="handleApplyCoupon" class="coupon-btn">使用</button>
            </div>
            <p v-if="couponMessage" :class="couponMessageType">{{ couponMessage }}</p>
          </div>
          <div v-if="cartStore.discountAmount > 0" class="summary-item discount">
            <span>优惠:</span>
            <span class="discount-amount">-¥{{ cartStore.discountAmount.toFixed(2) }}</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-total">
            <span>应付总额:</span>
            <span class="total-price">¥{{ finalTotal.toFixed(2)}}</span>
          </div>
          <button class="checkout-btn" @click="goToCheckout">去结算</button>
          <router-link to="/" class="continue-shopping">继续购物</router-link>
        </div>
      </aside>
    </div>
    <!-- 购物车为空时 -->
    <div v-else class="empty-cart">
      <div class="empty-icon">🛒</div>
      <p class="empty-text">购物车为空</p>
      <router-link to="/" class="back-to-home">返回首页继续购物</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { ref } from 'vue'
import { storeToRefs } from 'pinia'


const router = useRouter()
const cartStore = useCartStore()

// 直接从Store 获取数据——响应式绑定
const {
  items: cartItems,
  cartCount: totalQuantity,
  cartTotal: totalPrice,
  finalTotal
} = storeToRefs(cartStore)


// 数量增加/减少——调用Store 中的Action
const increaseQuantity = (itemId: number) => {
  cartStore.increaseQuantity(itemId)
}

const decreaseQuantity = (itemId: number) => {
  cartStore.decreaseQuantity(itemId)
}

// 删除单个商品
const removeItem = (itemId: number) => {
  cartStore.removeFromCart(itemId)
}


const validateQuantity = (item: any) => {
  // 如果是NaN、undefined 或小于1，重置为1
  if (isNaN(item.quantity) || item.quantity < 1) {
    item.quantity = 1
  }
  // 如果是小数，向下取整
  if (!Number.isInteger(item.quantity)) {
    item.quantity = Math.floor(item.quantity)
  }
  // 同步到Store
  cartStore.updateQuantity(item.id, item.quantity)
}
const couponInput = ref('')
const couponMessage = ref('')
const couponMessageType = ref<'success'|'error'>('success')

const handleApplyCoupon = () => {
  const code = couponInput.value.trim().toUpperCase()
  if (!code) {
    couponMessage.value = '请输入优惠码'
    couponMessageType.value = 'error'
    return
  }
  const success = cartStore.applyCoupon(code)
  if (success) {
    couponMessage.value = '优惠券已应用'
    couponMessageType.value = 'success'
  } else {
    couponMessage.value = '无效的优惠码'
    couponMessageType.value = 'error'
  }
}

// 跳转到结账页面
const goToCheckout = () => {
  router.push('/checkout')
}

</script>

<style scoped>
.cart {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px 40px;
}

.page-title {
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 30px;
  color: #333;
}

.cart-container {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 30px;
}

.cart-items {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.cart-item {
  display: grid;
  grid-template-columns: 80px 1fr 150px 120px 60px;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
  transition: background-color 0.3s ease;
}

.cart-item:hover {
  background-color: #f9f9f9;
}

.item-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.item-details {
  min-width: 0;
}

.item-name {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 5px;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-price {
  font-size: 14px;
  color: #ff6b6b;
  margin: 0;
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty-btn {
  width: 30px;
  height: 30px;
  border: 1px solid #e0e0e0;
  background-color: white;
  cursor: pointer;
  border-radius: 4px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.qty-btn:hover {
  border-color: #4caf50;
  color: #4caf50;
}

.qty-input {
  width: 50px;
  padding: 5px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  text-align: center;
  font-size: 14px;
}

.item-subtotal {
  font-size: 16px;
  font-weight: 600;
  color: #ff6b6b;
  text-align: right;
}

.remove-btn {
  padding: 6px 12px;
  background-color: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  cursor: pointer;
  color: #999;
  font-size: 12px;
  transition: all 0.3s ease;
}

.remove-btn:hover {
  background-color: #ffebee;
  border-color: #f44336;
  color: #f44336;
}

.cart-summary {
  height: fit-content;
  position: sticky;
  top: 100px;
}

.summary-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.summary-card h3 {
  margin: 0 0 20px;
  font-size: 18px;
  color: #333;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 14px;
  color: #666;
}

.summary-divider {
  height: 1px;
  background-color: #e0e0e0;
  margin: 15px 0;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: 600;
}

.total-price {
  color: #ff6b6b;
  font-size: 20px;
}

.checkout-btn {
  width: 100%;
  padding: 12px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 10px;
  transition: background-color 0.3s ease;
}

.checkout-btn:hover {
  background-color: #45a049;
}

.continue-shopping {
  display: block;
  text-align: center;
  color: #4caf50;
  text-decoration: none;
  font-size: 14px;
  padding: 8px 0;
  border-top: 1px solid #e0e0e0;
}

.continue-shopping:hover {
  color: #45a049;
}

.empty-cart {
  text-align: center;
  padding: 60px 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-text {
  font-size: 18px;
  color: #999;
  margin-bottom: 20px;
}

.back-to-home {
  display: inline-block;
  color: #4caf50;
  text-decoration: none;
  padding: 10px 20px;
  border: 1px solid #4caf50;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.back-to-home:hover {
  background-color: #4caf50;
  color: white;
}

@media (max-width: 768px) {
  .cart-container {
    grid-template-columns: 1fr;
  }

  .cart-item {
    grid-template-columns: 60px 1fr;
    gap: 10px;
  }

  .item-quantity,
  .item-subtotal,
  .remove-btn {
    grid-column: 2;
  }

  .cart-summary {
    position: relative;
    top: 0;
  }
}

.coupon-section {
  margin: 12px 0;
}
.coupon-input-group {
  display: flex;
  gap: 6px;
}
.coupon-input {
  flex: 1;
  padding: 6px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}
.coupon-btn {
  padding: 6px 10px;
  background: #4caf50;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.success {
  color: #4caf50;
  font-size: 13px;
  margin: 4px 0 0;
}
.error {
  color: #f44336;
  font-size: 13px;
  margin: 4px 0 0;
}
.discount .discount-amount {
  color: #f44336;
}

</style>