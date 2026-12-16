import { model, tenant, ref } from './shared.js';
export default model('StaffRequest', {
  restaurant: tenant(), branch: ref('Branch'), table: ref('Table'), session: ref('TableSession'),
  kind: { type: String, enum: ['waiter','water','bill'], required: true },
  status: { type: String, enum: ['pending','resolved'], default: 'pending' }
}, [[{ session: 1, kind: 1 }, { unique: true, partialFilterExpression: { status: 'pending' } }]], 'staffrequests');
