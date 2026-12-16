import { model, tenant, ref, money } from './shared.js';
export default model('OrderItem', {
  restaurant: tenant(), order: ref('Order'), foodItem: ref('FoodItem'),
  name: { type: String, required: true }, unitPrice: money(),
  quantity: { type: Number, required: true, min: 1, max: 30, validate: Number.isSafeInteger }, total: money()
}, [[{ order: 1, foodItem: 1 }, { unique: true }]], 'orderitems');
