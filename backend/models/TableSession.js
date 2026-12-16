import { model, tenant, ref } from './shared.js';
export default model('TableSession', {
  restaurant: tenant(), branch: ref('Branch'), table: ref('Table'),
  tokenHash: { type: String, required: true, select: false },
  status: { type: String, enum: ['open','closed'], default: 'open' },
  expiresAt: { type: Date, required: true }
}, [[{ tokenHash: 1 }, { unique: true }], [{ table: 1 }, { unique: true, partialFilterExpression: { status: 'open' } }]], 'tablesessions');
