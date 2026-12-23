export async function api(path) {
  const res = await fetch('/api/shop' + path);
  if (!res.ok) throw new Error('Request failed');
  return res.json();
}
