export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
export class ApiError extends Error {
  constructor(message, status, issues) { super(message); this.status = status; this.issues = issues; }
}
export async function api(path, { method = 'GET', body, token, sessionToken, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  if (sessionToken) headers['X-Session-Token'] = sessionToken;
  let response;
  try {
    response = await fetch(API_BASE + '/api' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Cannot reach SmartDine API. Check your connection and try again.', 0);
  }
  let data; let parsed = true;
  try { data = await response.json(); } catch { parsed = false; }
  if (!response.ok) {
    const detail = data?.issues?.map(x => x.path.join('.') + ': ' + x.message).join('; ');
    throw new ApiError(detail || data?.message || 'Request failed (' + response.status + ')', response.status, data?.issues);
  }
  if (!parsed) throw new ApiError('API returned an unexpected response', response.status);
  return data;
}
