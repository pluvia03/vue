<template>
  <div class="checkout">
    <h2 class="page-title">订单结算</h2>
    <div class="checkout-container">
      <div class="form-area">
        <div class="form-card">
          <h3>收货信息</h3>
          <div class="form-item">
            <label>收货人</label>
            <input v-model="orderForm.receiverName" type="text" placeholder="请输入姓名" />
          </div>
          <div class="form-item">
            <label>手机号码</label>
            <input v-model="orderForm.phone" type="text" placeholder="请输入手机号" />
          </div>
          <div class="form-item">
            <label>城市</label>
            <input v-model="orderForm.city" type="text" placeholder="请输入所在城市" />
          </div>
          <div class="form-item">
            <label>收货地址</label>
            <input v-model="orderForm.address" type="text" placeholder="请输入详细地址" />
          </div>
          <div class="form-item">
            <label>配送方式</label>
            <select v-model="orderForm.delivery">
              <option value="standard">标准配送（免费）</option>
              <option value="express">加急配送（+¥10）</option>
            </select>
          </div>
        </div>
      </div>

      <div class="summary-area">
        <div class="summary-card">
          <h3>商品清单</h3>
          <div class="checkout-item" v-for="item in items" :key="item.id">
            <span>{{ item.name }}</span>
            <span>×{{ item.quantity }}</span>
            <span>¥{{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>

          <div class="summary-line">
            <span>商品总价</span>
            <span>¥{{ cartTotal.toFixed(2) }}</span>
          </div>
          <div v-if="discountAmount > 0" class="summary-line discount">
            <span>优惠券优惠</span>
            <span>-¥{{ discountAmount.toFixed(2) }}</span>
          </div>
          <div class="summary-line">
            <span>配送费</span>
            <span>¥{{ shippingFee.toFixed(2) }}</span>
          </div>
          <div class="summary-line total">
            <span>应付总额</span>
            <span>¥{{ totalAmount.toFixed(2) }}</span>
          </div>

          <button class="submit-btn" @click="submitOrder">提交订单</button>
          <router-link to="/cart" class="back-cart">返回购物车</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useCartStore } from '../stores/cart'
import { useOrderStore } from '../stores/orders'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

interface ValidationResult {
  isValid: boolean
  errors: Record<string, string>
}
const validateOrderForm = (form: {
  receiverName: string
  phone: string
  address: string
  city: string
}): ValidationResult => {
  const errors: Record<string, string> = {}
  if (!form.receiverName.trim()) errors.receiverName = '请输入收货人姓名'
  const phoneReg = /^1[3-9]\d{9}$/
  if (!form.phone.trim()) errors.phone = '请输入手机号码'
  else if (!phoneReg.test(form.phone.trim())) errors.phone = '请输入正确的手机号码'
  if (!form.address.trim()) errors.address = '请输入收货地址'
  if (!form.city.trim()) errors.city = '请输入所在城市'
  return { isValid: Object.keys(errors).length === 0, errors }
}

const cartStore = useCartStore()
const orderStore = useOrderStore()
const router = useRouter()
const { items, cartTotal, discountAmount } = storeToRefs(cartStore)

onMounted(() => {
  if (items.value.length === 0) router.push('/cart')
})

const orderForm = ref({
  receiverName: '',
  phone: '',
  address: '',
  city: '',
  delivery: 'standard'
})

const shippingFee = computed(() => orderForm.value.delivery === 'express' ? 10 : 0)
const totalAmount = computed(() => cartTotal.value - discountAmount.value + shippingFee.value)

const submitOrder = () => {
  const res = validateOrderForm(orderForm.value)
  if (!res.isValid) {
    alert(Object.values(res.errors)[0])
    return
  }

  const orderItems = items.value.map(item => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: item.quantity
  }))
  const fullAddress = `${orderForm.value.city} ${orderForm.value.address}，收货人：${orderForm.value.receiverName}，联系电话：${orderForm.value.phone}`

  const newOrder = orderStore.createOrder(orderItems, totalAmount.value, fullAddress)
  cartStore.clearCart()

  alert(`✅订单提交成功！\n订单号：${newOrder.id}`)
  router.push('/user')
}
</script>

<style scoped>
.checkout {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px;
}
.page-title {
  font-size: 30px;
  margin-bottom: 24px;
}
.checkout-container {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 24px;
  margin-top: 20px;
}
.form-card,.summary-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
}
.form-card h3,.summary-card h3 {
  margin: 0 0 16px;
  font-size: 18px;
}
.form-item {
  margin-bottom: 14px;
}
.form-item label {
  display: block;
  margin-bottom: 6px;
  font-size:14px;
}
.form-item input,.form-item select {
  width:100%;
  box-sizing: border-box;
  padding:8px 10px;
  border:1px solid #ddd;
  border-radius:4px;
}
.checkout-item {
  display:flex;
  justify-content:space-between;
  font-size:14px;
  padding:8px 0;
  border-bottom:1px solid #eee;
}
.summary-line {
  display:flex;
  justify-content:space-between;
  margin:10px 0;
  font-size:14px;
}
.summary-line.discount {
  color:#f44336;
}
.summary-line.total {
  margin-top:14px;
  padding-top:12px;
  border-top:1px solid #ddd;
  font-weight:bold;
}
.submit-btn {
  width:100%;
  padding:12px;
  background:#4caf50;
  color:#fff;
  border:none;
  border-radius:4px;
  margin-top:16px;
  cursor:pointer;
}
.back-cart {
  display:block;
  text-align:center;
  margin-top:10px;
  color:#4caf50;
  text-decoration:none;
  font-size:14px;
}
@media(max-width:768px){
  .checkout-container {
    grid-template-columns:1fr;
  }
}
</style>
