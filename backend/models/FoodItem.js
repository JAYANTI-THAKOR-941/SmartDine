import { model, tenant, ref, money, ObjectId } from './shared.js';
export default model('FoodItem', {
  restaurant: tenant(), category: ref('Category'), name: { type: String, required: true },
  description: { type: String, default: '' }, imageUrl: { type: String, default: '' },
  price: money(), recipe: { type: [{ inventory: {type:ObjectId, ref:'Inventory', required:true}, quantity:{type:Number,required:true,min:0.000001}, _id:false }], default: [] }, vegetarian: { type: Boolean, default: true }, available: { type: Boolean, default: true }
}, [[{ restaurant: 1, category: 1, name: 1 }, { unique: true }]], 'fooditems');
