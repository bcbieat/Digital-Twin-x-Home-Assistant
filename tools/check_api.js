#!/usr/bin/env node
/* Checks a Village Twin API (the mock or the real server) against docs/api/v1/*.schema.json.
   node tools/check_api.js <baseUrl> [house] [--write]
     node tools/check_api.js http://localhost:8787 a3-4
   Server with a read key: put it in the environment as READ_API_KEY (not on the command line).
   Read-only by default. --write also sends switch.turn_on / turn_off to the first light and checks the state
   follows — only use --write when switching that light is OK (on the real house it really switches).
   Node 18+ (global fetch), no install. Exit code 1 if anything fails. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..'), SCHEMA_DIR = path.join(ROOT, 'docs', 'api', 'v1');
const args = process.argv.slice(2), WRITE = args.includes('--write'), pos = args.filter(a => !a.startsWith('--'));
const BASE = (pos[0] || 'http://localhost:8787').replace(/\/$/, ''), HOUSE_ID = pos[1] || 'a3-4';
const schema = n => JSON.parse(fs.readFileSync(path.join(SCHEMA_DIR, n + '.schema.json'), 'utf8'));

/* small JSON-Schema subset: type, required, properties, additionalProperties, items, enum, const, pattern, min/max, minLength, format date-time */
function validate(s, v, at = '$', out = []) {
  const types = [].concat(s.type || []), tOf = x => x === null ? 'null' : Array.isArray(x) ? 'array' : Number.isInteger(x) ? 'integer' : typeof x;
  if (types.length && !types.some(t => t === tOf(v) || (t === 'number' && tOf(v) === 'integer'))) { out.push(`${at}: expected ${types.join('|')}, got ${tOf(v)}`); return out; }
  if (s.const !== undefined && v !== s.const) out.push(`${at}: must be ${JSON.stringify(s.const)}`);
  if (s.enum && !s.enum.includes(v)) out.push(`${at}: must be one of ${s.enum.join(', ')}`);
  if (typeof v === 'string') { if (s.pattern && !new RegExp(s.pattern).test(v)) out.push(`${at}: "${v}" does not match ${s.pattern}`); if (s.minLength && v.length < s.minLength) out.push(`${at}: too short`); if (s.format === 'date-time' && isNaN(Date.parse(v))) out.push(`${at}: not a date-time`); }
  if (typeof v === 'number') { if (s.minimum !== undefined && v < s.minimum) out.push(`${at}: ${v} < ${s.minimum}`); if (s.maximum !== undefined && v > s.maximum) out.push(`${at}: ${v} > ${s.maximum}`); }
  if (Array.isArray(v) && s.items) v.forEach((x, i) => validate(s.items, x, `${at}[${i}]`, out));
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    (s.required || []).forEach(k => { if (!(k in v)) out.push(`${at}: missing "${k}"`); });
    Object.entries(v).forEach(([k, x]) => { const ps = s.properties && s.properties[k]; if (ps) validate(ps, x, `${at}.${k}`, out); else if (s.additionalProperties && typeof s.additionalProperties === 'object') validate(s.additionalProperties, x, `${at}.${k}`, out); });
  }
  return out;
}

let fails = 0, warns = 0;
const ok = m => console.log('  ✓ ' + m), bad = m => { fails++; console.log('  ✗ ' + m); }, note = m => { warns++; console.log('  ! ' + m); };
const KEY = process.env.READ_API_KEY || '';
async function get(p, opt) { const o = Object.assign({}, opt); if (KEY) o.headers = Object.assign({ Authorization: 'Bearer ' + KEY }, o.headers); const r = await fetch(BASE + p, o); let body = null; try { body = await r.json(); } catch (e) {} return { status: r.status, body, ver: r.headers.get('x-iv-api') }; }
function check(name, res, sch, extra) {
  if (res.status !== 200) return bad(`${name}: HTTP ${res.status} ${res.body && res.body.error ? '· ' + res.body.error : ''}`);
  const errs = validate(schema(sch), res.body);
  if (errs.length) { bad(`${name}: ${errs.length} schema error(s)`); errs.slice(0, 5).forEach(e => console.log('      ' + e)); }
  else ok(`${name} · ${Array.isArray(res.body) ? res.body.length + ' rows' : 'ok'}`);
  if (extra && !errs.length) extra(res.body);
}

(async () => {
  let H = null; try { const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'config', 'houses', HOUSE_ID + '.js'), 'utf8'), box); H = box.window.IV_HOUSE; } catch (e) {}
  console.log(`Village Twin API v1 check · ${BASE} · house ${HOUSE_ID}${H ? '' : ' (no config/houses/' + HOUSE_ID + '.js here — fewer checks)'}`);
  const q = p => p + (p.includes('?') ? '&' : '?') + 'house=' + encodeURIComponent(HOUSE_ID);
  try { await fetch(BASE + '/api/houses'); } catch (e) { console.log(`  ✗ cannot reach ${BASE}: ${e.message}`); process.exit(1); }

  console.log('house id');
  const h = await get('/api/houses'); if (h.status === 200) check('GET /api/houses', h, 'houses', b => b.some(x => x.id === HOUSE_ID) ? ok(`lists ${HOUSE_ID}`) : bad(`${HOUSE_ID} not listed`)); else note('GET /api/houses not available (optional)');
  const m = await get('/api/ha/states'); m.status === 400 && m.body && m.body.error ? ok('no ?house= → 400 with {error}') : bad(`no ?house= should be 400 {error}, got ${m.status}`);
  const u = await get('/api/ha/states?house=zz-not-a-house'); u.status === 404 && u.body && u.body.error ? ok('unknown house → 404 with {error}') : bad(`unknown house should be 404 {error}, got ${u.status}`);

  console.log('readings');
  const st = await get(q('/api/ha/states'));
  if (st.ver !== '1') note(`header X-IV-API: 1 missing (got ${st.ver})`);
  check('GET /api/ha/states', st, 'states', b => {
    const ids = new Set(b.map(e => e.entity_id));
    if (H) { const want = H.devices.filter(d => d.entity).map(d => d.entity).concat(H.cameras.filter(c => c.entity).map(c => c.entity)); const miss = want.filter(x => !ids.has(x));
      if (!want.length) note('config has no entity ids yet — cannot check that every device is present'); else miss.length ? bad(`missing entities from config: ${miss.join(', ')}`) : ok(`all ${want.length} config entities present`); }
    const old = b.filter(e => Date.now() - Date.parse(e.last_updated) > 15 * 60e3).length; if (old) note(`${old} entities not updated for 15+ min`);
  });
  check('GET /api/edge/status', await get(q('/api/edge/status')), 'edge_status', b => { if (b.house !== HOUSE_ID) bad(`edge status is for house "${b.house}"`); const age = (Date.now() - Date.parse(b.sentAt)) / 1000; age > 90 ? note(`Edge last message ${Math.round(age)} s ago (dashboard shows it offline after 90 s)`) : ok(`Edge message ${Math.round(age)} s old`); });
  const rooms = H ? H.rooms.map(r => r.id).filter(r => H.cameras.some(c => c.room === r)) : ['A3'];
  for (const r of rooms) { check(`GET /api/history room=${r} climate`, await get(q(`/api/history?room=${r}&kind=climate`)), 'history_climate'); check(`GET /api/history room=${r} people`, await get(q(`/api/history?room=${r}&kind=people`)), 'history_people'); }
  check('GET /api/bookings/today', await get(q('/api/bookings/today')), 'bookings');
  check('GET /api/cameras', await get(q('/api/cameras')), 'cameras', b => { if (H) { const want = H.cameras.map(c => c.id).sort().join(','), got = b.map(c => c.id).sort().join(','); want === got ? ok(`camera ids ${got} match config`) : bad(`camera ids ${got} ≠ config ${want}`); } });

  console.log('commands');
  const wrong = await get(q('/api/ha/service'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ house: 'zz-other', domain: 'switch', service: 'turn_on', data: { entity_id: 'switch.x' } }) });
  wrong.status >= 400 && wrong.status < 500 ? ok(`body.house of another house → refused (${wrong.status})`) : bad(`body.house of another house must be refused, got ${wrong.status}`);
  if (!WRITE) note('commands not sent (read-only). Add --write to switch the first light on and off');
  else {
    const states = (await get(q('/api/ha/states'))).body || [], light = states.find(e => /^switch\.light_|^light\./.test(e.entity_id));
    if (!light) bad('no light entity found to test');
    else {
      const was = light.state, send = async on => { const body = { house: HOUSE_ID, domain: light.entity_id.split('.')[0], service: on ? 'turn_on' : 'turn_off', data: { entity_id: light.entity_id } };
        const errs = validate(schema('service_request'), body); if (errs.length) bad('request does not match schema: ' + errs[0]); return get(q('/api/ha/service'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); };
      check(`POST /api/ha/service ${light.entity_id} on`, await send(true), 'service_response');
      await new Promise(r => setTimeout(r, 1500));
      const now = ((await get(q('/api/ha/states'))).body || []).find(e => e.entity_id === light.entity_id);
      now && now.state === 'on' ? ok('state follows the command (on)') : bad(`state did not follow: ${now && now.state}`);
      await send(was === 'on'); ok(`restored to "${was}"`);
    }
  }
  console.log(fails ? `\n✗ ${fails} problem(s), ${warns} note(s)` : `\n✓ all checks passed · ${warns} note(s)`);
  process.exit(fails ? 1 : 0);
})();
