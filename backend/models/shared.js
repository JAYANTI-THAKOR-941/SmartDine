import mongoose from 'mongoose';
export const ObjectId = mongoose.Schema.Types.ObjectId;
export const ref = (model, required = true) => ({ type: ObjectId, ref: model, required, index: true });
export const tenant = () => ref('Restaurant');
export const money = (required = true) => ({ type: Number, required, min: 0, max: 1000000000, validate: Number.isSafeInteger });
export function model(name, fields, indexes = [], collection) {
  const schema = new mongoose.Schema(fields, { timestamps: true, strict: 'throw', collection });
  for (const [keys, opts] of indexes) schema.index(keys, opts);
  return mongoose.models[name] || mongoose.model(name, schema);
}
