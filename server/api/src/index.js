/* Village Twin API (IV server) — receives people counts from the V1 camera box, keeps them in PostgreSQL,
   and serves them to the check-in system and the Digital Twin.  Docs: docs/SERVER_IV.md
   Env: DATABASE_URL (required) · PORT (3000) · READ_API_KEY (optional: required on read endpoints when set)
        PARTNER_API_KEY (optional: opens the outside channel on PARTNER_PORT (3001), people counts only; empty = closed)
        PARTNER_INGEST (on = the outside channel also takes counts, POST /api/v1/ingest with a device key; anything else = closed)
        HOUSES_DIR (../../config/houses) · RETAIN_RAW_DAYS (30) · STALE_S (120)
        EMPTY_AFTER_S (60: the V1 box sends only while it sees people → no message for this long = 0 people) */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { Pool } = require('pg');

const PORT = +process.env.PORT || 3000, API_VERSION = 1;
const READ_KEY = process.env.READ_API_KEY || '';
/* outside channel (check-in system on the internet): its own port and key, so it can be closed or re-keyed without touching the screens */
const PARTNER_PORT = +process.env.PARTNER_PORT || 3001, PARTNER_KEY_SET = (process.env.PARTNER_API_KEY || '').trim();
const PARTNER_KEY_BAD = !PARTNER_KEY_SET ? '' : PARTNER_KEY_SET.length < 32 ? 'shorter than 32 characters' : PARTNER_KEY_SET === READ_KEY ? 'the same as READ_API_KEY' : '';
const PARTNER_KEY = PARTNER_KEY_BAD ? '' : PARTNER_KEY_SET;
/* counts come in from the internet: the box may only send to the CAS system (cndb), which forwards to a public HTTPS address */
const PARTNER_INGEST = (process.env.PARTNER_INGEST || '').trim().toLowerCase() === 'on';
const STALE_S = +process.env.STALE_S || 120, RETAIN_RAW_DAYS = +process.env.RETAIN_RAW_DAYS || 30, EMPTY_AFTER_S = +process.env.EMPTY_AFTER_S || 60;
/* the box clock may be wrong. A message up to CLOCK_TOLERANCE_S old, or "from the future", is live: the time received is used.
   Older ones keep their own time (history only) and mark the camera offline, so a badly wrong clock shows as a fault, never as "0 people". */
const CLOCK_TOLERANCE_S = +process.env.CLOCK_TOLERANCE_S || 600;
const MAX_BODY = 6 * 1024 * 1024;   // the V1 box attaches a JPEG (base64) to each message: ≥ 2 MB asked
const HOUSES_DIR = process.env.HOUSES_DIR || path.resolve(__dirname, '../../../config/houses');
if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is required, e.g. postgres://iv:secret@db:5432/iv_twin'); process.exit(1); }
const db = new Pool({ connectionString: process.env.DATABASE_URL, max: 8 });

/* ---------- houses (rooms, cameras) from config/houses/<id>.js — data only ---------- */
function loadHouses() {
  const out = {};
  try {
    for (const f of fs.readdirSync(HOUSES_DIR).filter(f => f.endsWith('.js'))) {
      const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(HOUSES_DIR, f), 'utf8'), box, { timeout: 1000 });
      const H = box.window.IV_HOUSE; if (H && H.id) out[H.id] = H;
    }
  } catch (e) { console.warn('houses: cannot read', HOUSES_DIR, e.message); }
  return out;
}
let HOUSES = loadHouses();
const roomsOf = h => HOUSES[h] ? HOUSES[h].rooms.map(r => r.id) : null;
const cameraRoom = (h, id) => { const c = HOUSES[h] && HOUSES[h].cameras.find(c => c.id === +id); return c ? c.room : null; };

/* ---------- helpers ---------- */
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
function send(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-IV-API': String(API_VERSION), 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Api-Key' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
const bad = msg => Object.assign(new Error(msg), { status: 400 });   // thrown in a route → 400 with this text
const err = (res, code, msg, extra) => send(res, code, Object.assign({ error: msg }, extra || {}));
function readBody(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => { let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(Object.assign(new Error('body too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8'))); req.on('error', reject); });
}
// key: Authorization: Bearer … · X-Api-Key · or ?key=… (the V1 box cannot set headers; nginx keeps the query string out of its logs)
const keyOf = (req, u) => { const a = req.headers.authorization || ''; return a.startsWith('Bearer ') ? a.slice(7).trim() : ((req.headers['x-api-key'] || '').trim() || (u && u.searchParams.get('key')) || ''); };
const isTime = v => typeof v === 'string' && !isNaN(Date.parse(v));
const houseOk = h => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(h || '');

/* ---------- ingest: read what the V1 box sends (format to confirm with the box owner) ----------
   Accepted shapes (any one):
     {house, at, counts:[{room|camera, n|count}], cameras:[{id, online, fps, conf}]}     ← proposed
     {house, at, room|camera, n|count}                                                  ← one value
     {house, at, people:{A3:3, A4:1}}                                                   ← map per room
   house may be left out: the device's house is used. at may be left out: time received is used. */
/* the V1 box's own message (22 Dec sample):
   {id, boxCode, equipmentId, equipmentName:"A3-A4 2", taskName:"Density detection", installationLocation:"A3-A4",
    sendTime: 1797846604000 (epoch ms), strRes:"1" (people, as text), imageUrl:"<base64 JPEG>"}
   → one count for one camera. Camera = config cameras[].box.equipmentId / .equipmentName, else the number at the end of the name. */
function boxCamera(house, body) {
  const cams = (HOUSES[house] && HOUSES[house].cameras) || [];
  const byId = cams.find(c => c.box && c.box.equipmentId && c.box.equipmentId === body.equipmentId);
  const byName = cams.find(c => c.box && c.box.equipmentName && c.box.equipmentName === body.equipmentName);
  if (byId || byName) return (byId || byName).id;
  const m = /(\d+)\s*$/.exec(String(body.equipmentName || '')); if (m && cams.some(c => c.id === +m[1])) return +m[1];
  return null;
}
function parseBox(body, dev) {
  const house = dev.house, cam = boxCamera(house, body);
  if (cam == null) throw new Error(`unknown camera "${body.equipmentName}" (${body.equipmentId}) — add it to config/houses/${house}.js → cameras[].box`);
  const n = parseInt(String(body.strRes).trim(), 10);
  if (!Number.isFinite(n) || n < 0 || n > 500) throw new Error(`strRes "${body.strRes}" is not a people count`);
  const t = +body.sendTime, now = new Date(), sent = Number.isFinite(t) && t > 0 ? new Date(t < 1e12 ? t * 1000 : t) : now;
  const lateS = isNaN(sent) ? 0 : Math.round((now - sent) / 1000), late = lateS > CLOCK_TOLERANCE_S, at = late ? sent : now;
  const warning = Math.abs(lateS) > 30 ? `sendTime is ${Math.abs(lateS)} s ${lateS > 0 ? 'behind' : 'ahead of'} the server${late ? ' — kept as history, not as the current count' : ' — time received used'}; check the box clock (NTP)` : null;
  return { house, at: now, warning, counts: [], cams: [{ id: cam, online: !late, fps: null, conf: null, room: cameraRoom(house, cam) }], camCounts: [{ camera: cam, n, at }] };
}
const isBox = b => b && typeof b === 'object' && ('strRes' in b || 'equipmentName' in b || 'equipmentId' in b);
// never keep camera images (PDPA): keep only their size · also drops characters PostgreSQL cannot store (NUL, half emoji)
const cleanText = s => s.replace(/\u0000/g, '').toWellFormed();
function stripImages(b, depth = 0) {
  if (typeof b === 'string') return cleanText(b); if (!b || typeof b !== 'object') return b;
  if (depth > 20) throw bad('body is nested too deeply');
  const o = Array.isArray(b) ? [] : {};
  for (const k0 of Object.keys(b)) { const v = b[k0], k = cleanText(k0); if (k === '__proto__') continue;
    if (typeof v === 'string' && (/image|img|photo|picture|snapshot/i.test(k) || (v.length > 2000 && /^(data:image\/|\/9j\/|iVBOR)/.test(v)))) o[k] = `[image removed: ${v.length} chars]`;
    else o[k] = stripImages(v, depth + 1); }
  return o;
}

function parseIngest(body, dev) {
  if (isBox(body)) return parseBox(body, dev);
  const house = body.house || dev.house;
  if (house !== dev.house) throw new Error(`device ${dev.id} belongs to house "${dev.house}", body says "${house}"`);
  const at = isTime(body.at || body.time || body.timestamp) ? new Date(body.at || body.time || body.timestamp) : new Date();
  if (at - Date.now() > 5 * 60e3) throw new Error('"at" is more than 5 min in the future — check the box clock (NTP)');
  let items = [];
  if (Array.isArray(body.counts)) items = body.counts;
  else if (body.people && typeof body.people === 'object' && !Array.isArray(body.people)) items = Object.entries(body.people).map(([room, n]) => ({ room, n }));
  else if ('n' in body || 'count' in body) items = [body];
  const rooms = roomsOf(house), counts = [];
  for (const it of items) {
    const n = +(it.n ?? it.count ?? it.people);
    const room = it.room || cameraRoom(house, it.camera ?? it.camera_id);
    if (!room) throw new Error('each count needs "room" or a known "camera"');
    if (rooms && !rooms.includes(room)) throw new Error(`room "${room}" is not in house ${house} (${rooms.join(', ')})`);
    if (!Number.isFinite(n) || n < 0 || n > 500) throw new Error(`count for ${room} must be a number 0–500`);
    counts.push({ room, n: Math.round(n), camera: it.camera ?? it.camera_id ?? null, at: isTime(it.at) ? new Date(it.at) : at });
  }
  const cams = (Array.isArray(body.cameras) ? body.cameras : []).filter(c => c && c.id != null).map(c => ({ id: +c.id, online: c.online !== false, fps: c.fps ?? null, conf: c.conf ?? null, room: c.room || cameraRoom(house, c.id) }));
  if (!counts.length && !cams.length) throw new Error('no counts found (expected "counts", "people" or "n")');
  return { house, at, counts, cams, camCounts: [] };
}

const clockWarned = {};   // one log line per device per 10 min
function warnClock(id, msg) { if (Date.now() - (clockWarned[id] || 0) > 6e5) { clockWarned[id] = Date.now(); console.warn(`clock ${id}: ${msg}`); } }
async function ingest(req, res, u) {
  const key = keyOf(req, u); if (!key) return err(res, 401, 'missing key: send "Authorization: Bearer <device key>" or "X-Api-Key"');
  const { rows: [dev] } = await db.query('SELECT id, house FROM devices WHERE key_sha256=$1 AND NOT disabled', [sha(key)]);
  if (!dev) return err(res, 401, 'unknown or disabled device key');
  let text, body; try { text = await readBody(req); body = JSON.parse(text || '{}'); } catch (e) { return err(res, e.code === 413 ? 413 : 400, e.code === 413 ? `body too large (${MAX_BODY / 1048576} MB max)` : 'body is not JSON'); }
  const batch = Array.isArray(body) ? body : [body], results = [];
  if (batch.length > 500) return err(res, 413, 'at most 500 messages per request');
  const clean = batch.map(b => stripImages(b));   // before anything is stored: a body that cannot be read is refused as a whole
  for (const b of clean) {
    const { rows: [raw] } = await db.query('INSERT INTO ingest_raw (device_id, house, body) VALUES ($1,$2,$3) RETURNING id', [dev.id, b && typeof b.house === 'string' && b.house || dev.house, JSON.stringify(b)]);
    try {
      const p = parseIngest(b || {}, dev), c = await db.connect();
      try {
        await c.query('BEGIN');
        for (const x of p.counts) await c.query('INSERT INTO people_counts (house, room, n, camera_id, measured_at, device_id, raw_id) VALUES ($1,$2,$3,$4,$5,$6,$7)', [p.house, x.room, x.n, x.camera, x.at, dev.id, raw.id]);
        for (const x of p.camCounts) await c.query('INSERT INTO camera_counts (house, camera_id, n, measured_at, device_id, raw_id) VALUES ($1,$2,$3,$4,$5,$6)', [p.house, x.camera, x.n, x.at, dev.id, raw.id]);
        for (const k of p.cams) await c.query(`INSERT INTO camera_status (house, camera_id, room, online, fps, conf, reported_at, device_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (house, camera_id) DO UPDATE SET room=EXCLUDED.room, online=EXCLUDED.online, fps=EXCLUDED.fps, conf=EXCLUDED.conf, reported_at=EXCLUDED.reported_at, device_id=EXCLUDED.device_id`, [p.house, k.id, k.room, k.online, k.fps, k.conf, p.at, dev.id]);
        await c.query('UPDATE ingest_raw SET parsed=true WHERE id=$1', [raw.id]);
        await c.query('COMMIT');
      } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
      if (p.warning) warnClock(dev.id, p.warning);
      results.push(Object.assign({ id: raw.id, ok: true, counts: p.counts.length + p.camCounts.length, cameras: p.cams.length }, p.warning ? { warning: p.warning } : {}));
    } catch (e) {
      await db.query('UPDATE ingest_raw SET error=$2 WHERE id=$1', [raw.id, String(e.message).slice(0, 500)]);
      results.push({ id: raw.id, ok: false, error: e.message });
    }
  }
  await db.query('UPDATE devices SET last_seen=now() WHERE id=$1', [dev.id]);
  const allOk = results.every(r => r.ok);
  // 202 even when a message cannot be read yet: it is stored (ingest_raw) and can be re-read later; the box should not retry it
  return send(res, allOk ? 200 : 202, Array.isArray(body) ? { ok: allOk, results } : Object.assign({ ok: allOk }, results[0]));
}

/* ---------- reads (check-in system, Digital Twin, reports) ---------- */
function needHouse(u, res) { const h = u.searchParams.get('house'); if (!h) { err(res, 400, 'missing ?house=<id>', { houses: Object.keys(HOUSES) }); return null; } if (!houseOk(h) || (Object.keys(HOUSES).length && !HOUSES[h])) { err(res, 404, `unknown house "${h}"`, { houses: Object.keys(HOUSES) }); return null; } return h; }

async function occupancy(h) {
  const { rows } = await db.query('SELECT room, n, camera_id, measured_at FROM people_now WHERE house=$1', [h]);
  const rooms = (roomsOf(h) || rows.map(r => r.room)).map(room => { const r = rows.find(x => x.room === room);
    return r ? { room, n: r.n, at: r.measured_at.toISOString(), stale: (Date.now() - r.measured_at) / 1000 > STALE_S } : { room, n: null, at: null, stale: true }; });
  const fresh = rooms.filter(r => !r.stale && r.n != null);
  // per camera (V1 box): last message within EMPTY_AFTER_S → its count; older → 0 (the box sends nothing while nobody is seen)
  const { rows: cr } = await db.query('SELECT DISTINCT ON (camera_id) camera_id, n, measured_at FROM camera_counts WHERE house=$1 AND measured_at > now() - interval \'1 day\' ORDER BY camera_id, measured_at DESC, id DESC', [h]);
  const cams = (HOUSES[h] ? HOUSES[h].cameras : cr.map(r => ({ id: r.camera_id }))).map(c => { const r = cr.find(x => x.camera_id === c.id), age = r ? (Date.now() - r.measured_at) / 1000 : null;
    return { id: c.id, room: c.room || null, n: r && age <= EMPTY_AFTER_S ? r.n : 0, lastSeenAt: r ? r.measured_at.toISOString() : null, inferredEmpty: !r || age > EMPTY_AFTER_S }; });
  const camTotal = cams.length && cr.length ? Math.max(...cams.map(c => c.n)) : null;   // both cameras see most of the house: the larger count, never the sum
  return { house: h, at: new Date().toISOString(), total: fresh.length ? fresh.reduce((s, r) => s + r.n, 0) : (camTotal ?? 0), rooms, cameras: cams,
    estimate: camTotal == null ? null : { total: camTotal, method: 'max of cameras (each sees most of the house; per-room split needs positions)' }, staleAfterS: STALE_S, emptyAfterS: EMPTY_AFTER_S };
}
/* [bucket length, shift] in seconds: a day starts at midnight in the house's time zone (Thailand), not at 00:00 UTC = 07:00 */
const bucketOf = (h, bucket) => bucket === '10min' ? [600, 0] : bucket === 'day' ? [86400, ((HOUSES[h] && HOUSES[h].timezone) || 'Asia/Bangkok') === 'Asia/Bangkok' ? 25200 : 0] : [3600, 0];
/* whole house from the camera counts: per bucket the larger camera, never the sum (both see most of the house) */
async function houseHistory(h, from, to, bucket) {
  const { rows } = await db.query(`SELECT t, max(avg) AS avg, max(max) AS max FROM (
      SELECT to_timestamp(floor((extract(epoch FROM measured_at)+$5)/$4)*$4-$5) AS t, round(avg(n)::numeric,1)::float AS avg, max(n) AS max
      FROM camera_counts WHERE house=$1 AND measured_at >= $2 AND measured_at < $3 GROUP BY 1, camera_id) c GROUP BY t ORDER BY t`, [h, from, to, ...bucketOf(h, bucket)]);
  return rows.map(r => ({ t: r.t.toISOString(), avg: r.avg, max: r.max }));
}
async function history(h, room, from, to, bucket) {
  const { rows } = await db.query(`SELECT to_timestamp(floor((extract(epoch FROM measured_at)+$6)/$5)*$5-$6) AS t, round(avg(n)::numeric,1)::float AS avg, max(n) AS max, count(*)::int AS samples
     FROM people_counts WHERE house=$1 AND room=$2 AND measured_at >= $3 AND measured_at < $4 GROUP BY 1 ORDER BY 1`, [h, room, from, to, ...bucketOf(h, bucket)]);
  return rows.map(r => ({ t: r.t.toISOString(), avg: r.avg, max: r.max, samples: r.samples }));
}
async function cameras(h) {
  /* online = a message within STALE_S. Silent longer → online:null (unknown): the V1 box sends only while it sees people,
     so silence can mean an empty room or a dead camera — ask the box owner for a heartbeat to tell them apart. */
  const { rows } = await db.query('SELECT camera_id, room, online, fps, conf, reported_at FROM camera_status WHERE house=$1', [h]);
  const want = HOUSES[h] ? HOUSES[h].cameras : rows.map(r => ({ id: r.camera_id, room: r.room }));
  return want.map(c => { const r = rows.find(x => x.camera_id === c.id); const seen = r ? Math.round((Date.now() - r.reported_at) / 1000) : null;
    return { id: c.id, room: c.room, online: !r ? null : seen <= STALE_S ? r.online : null, seen, fps: r ? r.fps : null, conf: r ? r.conf : null }; });
}
const tzDay = (h) => { const tz = (HOUSES[h] && HOUSES[h].timezone) || 'Asia/Bangkok'; const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); const off = tz === 'Asia/Bangkok' ? '+07:00' : 'Z'; return new Date(p + 'T00:00:00' + off); };

/* query values: missing → default, unreadable → 400 with the reason (never a 500 or a silent default) */
function range(u, h) {
  const get = (k, def) => { const v = u.searchParams.get(k); if (!v) return def; const d = new Date(v); if (isNaN(d) || d.getUTCFullYear() < 2000 || d.getUTCFullYear() > 2100) throw bad(`"${k}" is not a time, e.g. 2026-12-23T00:00:00+07:00 (in a URL write + as %2B)`); return d; };
  const to = get('to', new Date()), from = get('from', tzDay(h)), bucket = u.searchParams.get('bucket') || 'hour';
  if (from >= to) throw bad('"from" must be before "to"');
  if (to - from > 93 * 864e5) throw bad('at most 93 days per request');
  if (!['10min', 'hour', 'day'].includes(bucket)) throw bad('bucket must be one of 10min, hour, day');
  return { from, to, bucket };
}
const sameKey = (a, b) => crypto.timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));

/* ---------- router ---------- */
async function route(req, res) {
  let u; try { u = new URL('http://x' + req.url); } catch (e) { throw bad('bad URL'); }
  const p = u.pathname.replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS') return send(res, 204);
  if (p === '/api/health') { try { await db.query('SELECT 1'); return send(res, 200, { ok: true, db: true, api: API_VERSION, houses: Object.keys(HOUSES) }); } catch (e) { return send(res, 503, { ok: false, db: false, error: 'database unreachable' }); } }
  if (p === '/api/v1/ingest') { if (req.method !== 'POST') return err(res, 405, 'POST only'); return ingest(req, res, u); }
  if (req.method !== 'GET') return err(res, 405, 'GET only');
  if (READ_KEY && !sameKey(keyOf(req, u), READ_KEY)) return err(res, 401, 'read key required (Authorization: Bearer <READ_API_KEY>)');
  return reads(p, u, res);
}
/* outside channel: two read paths (GET, always with its key, only in a header: a URL ends up in logs) and, when switched on,
   ingest (POST, device key as on the inside port). The two kinds of key do not work for each other. */
const PARTNER_PATHS = ['/api/v1/occupancy', '/api/v1/occupancy/history'];
async function routePartner(req, res) {
  let u; try { u = new URL('http://x' + req.url); } catch (e) { throw bad('bad URL'); }
  if (u.pathname === '/api/v1/ingest' && PARTNER_INGEST) { if (req.method !== 'POST') return err(res, 405, 'POST only'); return ingest(req, res, u); }
  if (!PARTNER_PATHS.includes(u.pathname)) return err(res, 404, 'no such endpoint');
  if (!PARTNER_KEY) return err(res, 503, 'this channel is closed');
  if (req.method !== 'GET') return err(res, 405, 'GET only');
  if (!sameKey(keyOf(req, null), PARTNER_KEY)) return err(res, 401, 'key required (Authorization: Bearer <key>)');
  return reads(u.pathname, u, res);
}
async function reads(p, u, res) {
  if (p === '/api/houses') return send(res, 200, Object.values(HOUSES).map(H => ({ id: H.id, site: H.site, name: H.name, rooms: H.rooms.map(r => r.id), capacity: H.capacity })));
  const h = needHouse(u, res); if (!h) return;
  if (p === '/api/v1/occupancy') return send(res, 200, await occupancy(h));
  if (p === '/api/v1/occupancy/history' || p === '/api/history') {
    const camParam = u.searchParams.get('camera');
    if (camParam && p === '/api/v1/occupancy/history') {
      const ids = HOUSES[h] ? HOUSES[h].cameras.map(c => c.id) : null, cam = /^\d{1,6}$/.test(camParam) ? +camParam : NaN;
      if (isNaN(cam) || (ids && !ids.includes(cam))) throw bad('camera must be one of ' + (ids || ['a number']).join(', '));
      const { from, to, bucket } = range(u, h);
      const { rows } = await db.query(`SELECT to_timestamp(floor((extract(epoch FROM measured_at)+$6)/$5)*$5-$6) AS t, round(avg(n)::numeric,1)::float AS avg, max(n) AS max, count(*)::int AS samples
        FROM camera_counts WHERE house=$1 AND camera_id=$2 AND measured_at >= $3 AND measured_at < $4 GROUP BY 1 ORDER BY 1`, [h, cam, from, to, ...bucketOf(h, bucket)]);
      return send(res, 200, { house: h, camera: cam, bucket, note: 'only times with people (the box sends nothing while the room is empty)', rows: rows.map(r => ({ t: r.t.toISOString(), avg: r.avg, max: r.max, samples: r.samples })) });
    }
    const room = u.searchParams.get('room'), kind = u.searchParams.get('kind') || 'people';
    if (!room && !camParam && p === '/api/v1/occupancy/history') {
      const { from, to, bucket } = range(u, h);
      return send(res, 200, { house: h, bucket, note: 'whole house, only times with people (the box sends nothing while the house is empty)', rows: await houseHistory(h, from, to, bucket) });
    }
    if (room === 'HOUSE' && p === '/api/history' && kind === 'people') {
      // whole house from the camera counts: per hour the larger camera, hours with no message = 0 (the box sends only while it sees people)
      const tz = (HOUSES[h] && HOUSES[h].timezone) || 'Asia/Bangkok', hourOf = t => +new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hour12: false }).format(t) % 24;
      const { rows } = await db.query(`SELECT to_timestamp(floor(extract(epoch FROM measured_at)/3600)*3600) AS t, camera_id, avg(n)::float AS avg, max(n) AS max
        FROM camera_counts WHERE house=$1 AND measured_at >= $2 GROUP BY 1, 2`, [h, tzDay(h)]);
      const byH = {}; rows.forEach(r => { const k = hourOf(r.t), o = byH[k] || (byH[k] = { avg: 0, max: 0 }); o.avg = Math.max(o.avg, r.avg); o.max = Math.max(o.max, r.max); });
      const now = hourOf(new Date()), out = []; for (let x = 0; x <= now; x++) out.push({ h: x, avg: byH[x] ? +byH[x].avg.toFixed(1) : 0, max: byH[x] ? byH[x].max : 0 });
      return send(res, 200, out);
    }
    if (!room || (roomsOf(h) && !roomsOf(h).includes(room))) return err(res, 400, 'room must be one of ' + (roomsOf(h) || []).join(', ') + (p === '/api/history' ? ', HOUSE' : ''));
    if (p === '/api/history') { // API v1 shape used by the Digital Twin: today, one row per hour {h, avg, max}
      if (kind !== 'people') return err(res, 501, 'kind=climate is not stored on this server yet');
      const rows = await history(h, room, tzDay(h), new Date(), 'hour'), tz = (HOUSES[h] && HOUSES[h].timezone) || 'Asia/Bangkok';
      return send(res, 200, rows.map(r => ({ h: +new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hour12: false }).format(new Date(r.t)) % 24, avg: r.avg, max: r.max })));
    }
    const { from, to, bucket } = range(u, h);
    return send(res, 200, { house: h, room, bucket, rows: await history(h, room, from, to, bucket) });
  }
  if (p === '/api/v1/cameras' || p === '/api/cameras') return send(res, 200, await cameras(h));
  return err(res, 404, 'no such endpoint — see docs/SERVER_IV.md');
}

async function migrate() { await db.query(fs.readFileSync(path.resolve(__dirname, '../../db/init.sql'), 'utf8')); }
async function cleanup() { try { await db.query(`DELETE FROM ingest_raw WHERE received_at < now() - ($1 || ' days')::interval AND parsed`, [String(RETAIN_RAW_DAYS)]); } catch (e) { console.warn('cleanup', e.message); } }

if (require.main === module) {
  (async () => {
    for (let i = 0; ; i++) { try { await migrate(); break; } catch (e) { if (i >= 20) throw e; console.log('waiting for database…', e.message); await new Promise(r => setTimeout(r, 2000)); } }
    setInterval(cleanup, 6 * 3600e3); setInterval(() => { HOUSES = loadHouses(); }, 60e3);
    const serve = handler => http.createServer((req, res) => handler(req, res).catch(e => { if (e.status === 400) return res.headersSent || err(res, 400, e.message); console.error(e); if (!res.headersSent) err(res, 500, 'server error'); }));
    if (PARTNER_KEY_BAD) console.warn(`PARTNER_API_KEY is ${PARTNER_KEY_BAD} → outside channel stays closed`);
    serve(routePartner).listen(PARTNER_PORT, () => console.log(`outside channel on :${PARTNER_PORT} · ${PARTNER_KEY ? 'open (people counts only, key required)' : 'closed'} · ingest ${PARTNER_INGEST ? 'open (device key required)' : 'closed'}`));
    serve(route).listen(PORT, () =>
      console.log(`Village Twin API v${API_VERSION} on :${PORT} · houses: ${Object.keys(HOUSES).join(', ') || '(none)'}${READ_KEY ? ' · read key on' : ''}`));
  })().catch(e => { console.error(e); process.exit(1); });
}
module.exports = { parseIngest, route, routePartner, migrate, db };
