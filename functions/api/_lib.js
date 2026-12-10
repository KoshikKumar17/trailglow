export const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});
export async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  let given = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  try { given = decodeURIComponent(given); } catch { return false; }
  const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([hash(given), hash(env.ADMIN_PASSWORD)]);
  return a.reduce((diff, v, i) => diff | (v ^ b[i]), 0) === 0;
}
