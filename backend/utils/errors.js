export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function requireValue(value, status, message) {
  if (!value) throw new HttpError(status, message);
  return value;
}
