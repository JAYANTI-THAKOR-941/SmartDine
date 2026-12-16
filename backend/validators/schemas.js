import { z } from 'zod';
import { id, text, optionalText, password, price } from '../middleware/validate.middleware.js';
const strict = shape => z.object(shape).strict();
const email = z.string().trim().email().max(254).transform(v => v.toLowerCase());
const staffRole = z.enum(['manager','kitchen','waiter','cashier']);
const restaurant = strict({ name: text(), slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80), address: optionalText(), phone: optionalText(30) });
const account = strict({ name: text(), email, password });
const branch = strict({ name: text(), address: optionalText(), active: z.boolean().optional() });
const category = strict({ name: text(), active: z.boolean().optional() });
const food = strict({ category: id, name: text(), description: optionalText(1000), imageUrl: z.union([z.literal(''), z.string().url().max(1000).refine(v => v.startsWith('https://'), 'HTTPS URL required')]).optional(), price, recipe: z.array(strict({inventory:id,quantity:z.number().finite().positive().max(100000)})).max(30).refine(x=>new Set(x.map(i=>i.inventory)).size===x.length,'Duplicate ingredient').optional(), vegetarian: z.boolean().optional(), available: z.boolean().optional() });
const inventory = strict({ branch: id, name: text(), unit: text(30), quantity: z.number().finite().min(0).max(1e9), reorderLevel: z.number().finite().min(0).max(1e9).optional() });
const table = strict({ branch: id, number: text(30), capacity: z.number().int().min(1).max(100).optional() });
export const schemas = {
  login: strict({ email, password: z.string().min(1).max(72) }),
  onboard: strict({ restaurant, owner: account }),
  restaurantUpdate: restaurant.omit({ slug: true }).partial().extend({ active: z.boolean().optional() }),
  staff: account.extend({ role: staffRole }),
  staffUpdate: strict({ name: text().optional(), active: z.boolean().optional(), role: staffRole.optional() }),
  branch, branchUpdate: branch.partial(),
  category, categoryUpdate: category.partial(),
  food, foodUpdate: food.partial(),
  inventory, inventoryUpdate: inventory.omit({ branch: true }).partial(),
  table, tableUpdate: table.omit({ branch: true }).partial().extend({ active: z.boolean().optional() }),
  qr: strict({ qrToken: z.string().regex(/^[a-f0-9]{64}$/) }),
  order: strict({ requestId: z.string().uuid(), items: z.array(strict({ foodItem: id, quantity: z.number().int().min(1).max(30) })).min(1).max(30).refine(items => new Set(items.map(x => x.foodItem)).size === items.length, 'Duplicate food item'), notes: optionalText(500), couponCode: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{2,20}$/).optional() }),
  orderStatus: strict({ status: z.enum(['accepted','preparing','ready','served','cancelled']) }),
  request: strict({ kind: z.enum(['waiter','water','bill']) }),
  feedback: strict({ order: id, rating: z.number().int().min(1).max(5), comment: optionalText(1000) }),
  coupon: strict({code:z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{2,20}$/),percent:z.number().int().min(1).max(90),minimum:price,active:z.boolean().optional(),expiresAt:z.coerce.date().optional()}),
  couponUpdate: strict({percent:z.number().int().min(1).max(90).optional(),minimum:price.optional(),active:z.boolean().optional(),expiresAt:z.coerce.date().optional()}),
  subscription: strict({ plan: z.enum(['basic','professional','enterprise']), status: z.enum(['trial','active','expired','cancelled']), startsAt: z.coerce.date(), endsAt: z.coerce.date() }).refine(v => v.endsAt > v.startsAt, 'Invalid date range'),
  paymentVerify: strict({ razorpay_order_id: text(100), razorpay_payment_id: text(100), razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/) })
};
