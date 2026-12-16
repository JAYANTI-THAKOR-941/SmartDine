import { FoodItem,Inventory,OrderItem } from '../models/index.js';
import { HttpError } from '../utils/errors.js';
export async function deductStock(order,db){
 if(order.stockDeducted)return;
 const lines=await OrderItem.find({order:order._id,restaurant:order.restaurant}).session(db);
 const food=await FoodItem.find({restaurant:order.restaurant,_id:{$in:lines.map(x=>x.foodItem)}}).session(db);
 const map=new Map(food.map(x=>[x.id,x]));const amounts=new Map();
 for(const line of lines){const item=map.get(String(line.foodItem));if(!item)throw new HttpError(409,'Menu item missing; check inventory');for(const recipe of item.recipe||[]){const id=String(recipe.inventory);amounts.set(id,(amounts.get(id)||0)+recipe.quantity*line.quantity);}}
 for(const [id,quantity] of amounts){const result=await Inventory.updateOne({_id:id,restaurant:order.restaurant,branch:order.branch,quantity:{$gte:quantity}},{$inc:{quantity:-quantity}},{session:db});if(!result.modifiedCount)throw new HttpError(409,'Insufficient stock or ingredient belongs to another branch');}
 order.stockDeducted=true;
}
