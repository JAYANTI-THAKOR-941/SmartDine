const transitions = {
  pending: ['accepted','cancelled'], accepted: ['preparing','cancelled'],
  preparing: ['ready'], ready: ['served'], served: [], cancelled: []
};
const permissions = {
  kitchen: ['accepted','preparing','ready'], waiter: ['served'],
  cashier: [], owner: ['accepted','preparing','ready','served','cancelled'],
  manager: ['accepted','preparing','ready','served','cancelled']
};
export const canTransition = (role, from, to) => Boolean(transitions[from]?.includes(to) && permissions[role]?.includes(to));
