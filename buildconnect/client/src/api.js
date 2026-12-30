export async function api(path, method = 'GET', body) {
  const token = JSON.parse(localStorage.getItem('session') || 'null')?.token;
  const res = await fetch('/api' + path, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Server is not reachable');
  return data;
}
export const values = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
