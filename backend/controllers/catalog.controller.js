import { Branch, Category, FoodItem, Inventory } from '../models/index.js';
import { limit } from '../middleware/validate.middleware.js';
import { requireValue } from '../utils/errors.js';
function crud(Model, check = async () => {}) {
  return {
    list: async (req, res) => res.json(await Model.find({ restaurant: req.tenant }).sort({ createdAt: -1 }).limit(limit(req))),
    create: async (req, res) => { await check(req); res.status(201).json(await Model.create({ ...req.body, restaurant: req.tenant })); },
    update: async (req, res) => {
      await check(req);
      res.json(requireValue(await Model.findOneAndUpdate({ _id: req.params.id, restaurant: req.tenant }, req.body, { new: true, runValidators: true }), 404, 'Record not found'));
    }
  };
}
export const branches = crud(Branch);
export const categories = crud(Category);
export const food = crud(FoodItem, async req => {
  if (req.body.category) requireValue(await Category.exists({ _id: req.body.category, restaurant: req.tenant }), 404, 'Category not found');
  if(req.body.recipe?.length){const count=await Inventory.countDocuments({restaurant:req.tenant,_id:{$in:req.body.recipe.map(x=>x.inventory)}});requireValue(count===req.body.recipe.length,400,'Invalid recipe ingredient');}
});
export const inventory = crud(Inventory, async req => {
  if (req.body.branch) requireValue(await Branch.exists({ _id: req.body.branch, restaurant: req.tenant, active: true }), 404, 'Branch not found');
});
