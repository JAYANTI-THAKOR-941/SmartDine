const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export async function getHealth(signal) {
  const response = await fetch(base + '/api/health', { signal, headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('API unavailable');
  return response.json();
}
