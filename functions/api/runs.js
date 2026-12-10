import { json, isAdmin } from './_lib.js';

const MAX_BYTES = 3_000_000;
const KEYS = ['t','lat','lon','ele','hr','cad','dist','pw','temp','seg'];
const num = v => typeof v === 'number' && Number.isFinite(v) ? v : null;
const str = (v, max) => String(v ?? '').slice(0, max);

// Keep only the fields the viewer uses, so uploads can't inject markup.
function clean(body) {
  const p = body?.points;
  const n = p?.lat?.length;
  if (!Number.isInteger(n) || n < 2 || n > 100000) return null;
  const points = {};
  for (const k of KEYS) points[k] = Array.from({ length: n }, (_, i) => num(p[k]?.[i]));
  const laps = Array.isArray(body.lapDefs) ? body.lapDefs.slice(0, 1000) : null;
  return {
    title: str(body.title, 120), sport: str(body.sport, 40),
    source: ['GPX','FIT','Sample'].includes(body.source) ? body.source : 'GPX',
    lapLabel: body.lapLabel === 'Segment' ? 'Segment' : 'Lap',
    lapDefs: laps && laps.map(l => ({ s: num(l?.s), e: num(l?.e), elapsed: num(l?.elapsed), timer: num(l?.timer), dist: num(l?.dist) })),
    points
  };
}

export async function onRequestPost({ request, env }) {
  const text = await request.text();
  if (text.length > MAX_BYTES) return json({ error: 'This run is too large to share.' }, 413);
  let run;
  try { run = clean(JSON.parse(text)); } catch { run = null; }
  if (!run) return json({ error: 'This run could not be read.' }, 400);
  const id = crypto.randomUUID().replaceAll('-', '').slice(0, 12);
  const meta = {
    title: run.title, sport: run.sport, created: Date.now(),
    start: run.points.t.find(v => v != null) ?? null,
    dist: run.points.dist.reduce((m, v) => v > m ? v : m, 0)
  };
  await env.RUNS.put(id, JSON.stringify(run), { metadata: meta });
  return json({ id }, 201);
}

export async function onRequestGet({ request, env }) {
  if (!await isAdmin(request, env)) return json({ error: 'Wrong password.' }, 401);
  const runs = [];
  let cursor;
  do {
    const page = await env.RUNS.list({ cursor });
    for (const k of page.keys) runs.push({ id: k.name, ...k.metadata });
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  runs.sort((a, b) => b.created - a.created);
  return json({ runs });
}
