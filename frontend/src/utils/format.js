export const money = paise => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format((Number(paise) || 0) / 100);
export const dateTime = value => value ? new Date(value).toLocaleString('en-IN') : '—';
export const shortId = value => String(value || '').slice(-6).toUpperCase();
export const human = value => String(value ?? '').replaceAll('_',' ').replace(/^./, c => c.toUpperCase());
export const roleHome = role => ({ superadmin: '/admin', owner: '/owner', manager: '/owner', kitchen: '/kitchen', waiter: '/waiter', cashier: '/cashier' })[role] || '/login';
export const localDate = date => new Date(date).toISOString().slice(0,10);
