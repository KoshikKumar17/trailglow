import { json, isAdmin } from '../_lib.js';

export async function onRequestGet({ params, env }) {
  const run = await env.RUNS.get(params.id);
  if (!run) return json({ error: 'This run is no longer available.' }, 404);
  return new Response(run, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

export async function onRequestDelete({ request, params, env }) {
  if (!await isAdmin(request, env)) return json({ error: 'Wrong password.' }, 401);
  await env.RUNS.delete(params.id);
  return json({ ok: true });
}
