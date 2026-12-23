#!/usr/bin/env node
/* Village Twin · mock backend (API v1) — for trying the dashboard against an API before the real Edge/Server exist.
   Node 18+, no install.   node tools/mock_server.js [port]          (default 8787)
   Then open  http://localhost:8787/app/room_3d_preview_v2.html?source=api
   - Serves the site (repo root) and every endpoint in docs/API_V1.md, one simulated house per config/houses/<id>.js
   - Commands from the dashboard change the simulated devices; the meter, room temperature and people follow
   - Faults for testing:  POST /api/mock/fault?house=a3-4  {"fault":"edge-offline"|"meter-offline:A3"|"sensor-offline:A4"|
                          "camera-offline:2"|"ac-fail:acA4"|"api-down"|"clear"}     GET /api/mock/fault?house=a3-4 lists them
   NOT a real backend: no auth, no Home Assistant, values are made up. Never expose it to the internet. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), url = require('url');
const ROOT = path.resolve(__dirname, '..'), PORT = +process.argv[2] || 8787, API_VERSION = 1;

/* ---------- houses from config/houses/*.js ---------- */
function loadHouses() {
  const dir = path.join(ROOT, 'config', 'houses'), out = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(dir, f), 'utf8'), box);
    if (box.window.IV_HOUSE) out[box.window.IV_HOUSE.id] = box.window.IV_HOUSE;
  }
  return out;
}
const HOUSES = loadHouses();

/* ---------- entity ids: config entity if set, else the same placeholders as app/village_data_source.example.js ---------- */
const lc = s => String(s).toLowerCase();
function entityMap(H) {
  const meterRooms = [...new Set(H.breakers.filter(b => /^main/.test(b.key)).map(b => b.room))];
  const E = { meter: {}, lights: {}, ac: {}, roomTemp: {}, roomHum: {}, roomBattery: {}, roomLqi: {}, people: {} };
  meterRooms.forEach(r => {
    const p = 'sensor.meter_' + lc(r) + '_';
    E.meter[r] = { voltage: p + 'voltage', current: p + 'current', power: p + 'power', pf: p + 'power_factor', acPower: p + 'clamp2_power', energy: p + 'energy', acEnergy: p + 'clamp2_energy' };
    const q = 'sensor.room_' + lc(r) + '_';
    Object.assign(E.roomTemp, { [r]: q + 'temperature' }); E.roomHum[r] = q + 'humidity'; E.roomBattery[r] = q + 'battery'; E.roomLqi[r] = q + 'linkquality';
  });
  H.devices.forEach(d => {
    if (d.kind === 'light') E.lights[d.key] = d.entity || 'switch.light_' + (d.space === 'TRANSITION' ? 'transition' : lc(d.room));
    if (d.kind === 'ac') E.ac[d.key] = d.entity || 'climate.ac_' + lc(d.room);
  });
  H.cameras.forEach(c => { E.people[c.room] = c.entity || `sensor.camera${c.id}_${lc(c.room)}_person_count`; });
  Object.assign(E, { weather: 'weather.home', piCpuTemp: 'sensor.processor_temperature', piCpuLoad: 'sensor.processor_use', piMemory: 'sensor.memory_use', piMemoryFree: 'sensor.memory_free', piDisk: 'sensor.disk_use', piDiskFree: 'sensor.disk_free', piLastBoot: 'sensor.last_boot', backupLast: 'sensor.backup_last_successful_automatic_backup' });
  return { E, meterRooms };
}

/* ---------- time in the house's time zone ---------- */
function minOfDay(tz) { const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':'); return (+p[0] % 24) * 60 + +p[1]; }
const outdoor = m => +(27 + 4 * Math.sin(Math.PI * Math.max(0, Math.min(1, (m - 360) / 780)))).toFixed(1);
const BOOKINGS = [{ title: 'Workshop · IoT for smart farming', host: 'Innovative Village', start: '09:00', end: '12:00', seats: 7 },
  { title: 'Digital Twin project meeting', host: 'Innovative Village', start: '13:00', end: '15:00', seats: 5 },
  { title: 'Co-working · day members', host: 'Cafe kiosk', start: '15:30', end: '17:00', seats: 3 }];
const toMin = s => +s.slice(0, 2) * 60 + +s.slice(3, 5);

/* ---------- one simulated house ---------- */
function makeSim(H) {
  const { E, meterRooms } = entityMap(H), st = {}, t0 = Date.now();
  const sim = { H, E, meterRooms, st, faults: new Set(), dev: {}, ac: {}, temp: {}, hum: {}, people: {}, kwh: {}, acKwh: {}, histP: {}, boot: t0 - 6.4 * 864e5 };
  const set = (id, state, attributes = {}) => { st[id] = { entity_id: id, state: String(state), attributes, last_updated: new Date().toISOString() }; };
  sim.set = set;
  H.devices.forEach(d => { if (d.kind === 'light') sim.dev[d.key] = false; if (d.kind === 'ac') { sim.dev[d.key] = false; sim.ac[d.key] = { set: 25, mode: 'cool', since: 0 }; } });
  meterRooms.forEach(r => { sim.temp[r] = outdoor(minOfDay(H.timezone)) - 1; sim.hum[r] = 58; sim.kwh[r] = 1520 + Math.random() * 40; sim.acKwh[r] = 610; });
  H.cameras.forEach(c => { sim.people[c.room] = 0; sim.histP[c.room] = {}; });
  sim.tick = dt => {
    const m = minOfDay(H.timezone), b = BOOKINGS.find(x => m >= toMin(x.start) && m < toMin(x.end));
    // people follow the bookings, ±1 now and then
    H.cameras.forEach((c, i) => {
      const target = b ? Math.max(0, Math.round(b.seats * (i ? 0.35 : 0.6))) : 0;
      let n = sim.people[c.room]; if (Math.random() < 0.15) n += Math.sign(target - n) || (Math.random() < 0.5 ? -1 : 1) * (target ? 1 : 0); n = Math.max(0, n);
      sim.people[c.room] = n; const h = Math.floor(m / 60), hp = sim.histP[c.room][h] || (sim.histP[c.room][h] = { s: 0, c: 0, mx: 0 }); hp.s += n; hp.c++; hp.mx = Math.max(hp.mx, n);
    });
    meterRooms.forEach(r => {
      const ack = H.devices.find(d => d.kind === 'ac' && d.room === r), a = ack && sim.ac[ack.key], on = ack && sim.dev[ack.key];
      const out = outdoor(m), goal = on && !sim.faults.has('ac-fail:' + ack.key) ? a.set + 0.4 : out - 1.2 + 0.3 * sim.people[r];
      sim.temp[r] += (goal - sim.temp[r]) * Math.min(1, dt / 600); sim.hum[r] += ((on ? 52 : 64) - sim.hum[r]) * Math.min(1, dt / 900);
      const comp = on && !sim.faults.has('ac-fail:' + ack.key) && Date.now() - a.since > 20000 && sim.temp[r] > a.set - 0.3;
      const acW = !on || sim.faults.has('ac-fail:' + ack.key) ? 0 : Date.now() - a.since < 20000 ? 45 : comp ? 1180 + Math.random() * 30 : 45;
      const lightW = H.devices.filter(d => d.kind === 'light' && d.room === r && sim.dev[d.key]).length * H.power.lightW;
      const W = acW + lightW + 70 + Math.random() * 15, V = 228 + Math.random() * 3 - 1.5, PF = 0.95;
      sim.kwh[r] += W * dt / 3.6e6; sim.acKwh[r] += acW * dt / 3.6e6;
      const M = E.meter[r];
      if (sim.faults.has('meter-offline:' + r)) Object.values(M).forEach(id => set(id, 'unavailable'));
      else { set(M.voltage, V.toFixed(1), { unit_of_measurement: 'V' }); set(M.current, (W / (V * PF)).toFixed(2), { unit_of_measurement: 'A' }); set(M.power, W.toFixed(0), { unit_of_measurement: 'W' });
        set(M.pf, PF, {}); set(M.acPower, acW.toFixed(0), { unit_of_measurement: 'W' }); set(M.energy, sim.kwh[r].toFixed(2), { unit_of_measurement: 'kWh' }); set(M.acEnergy, sim.acKwh[r].toFixed(2), { unit_of_measurement: 'kWh' }); }
      if (sim.faults.has('sensor-offline:' + r)) [E.roomTemp[r], E.roomHum[r], E.roomBattery[r], E.roomLqi[r]].forEach(id => set(id, 'unavailable'));
      else { set(E.roomTemp[r], sim.temp[r].toFixed(1), { unit_of_measurement: '°C' }); set(E.roomHum[r], sim.hum[r].toFixed(0), { unit_of_measurement: '%' }); set(E.roomBattery[r], 86, { unit_of_measurement: '%' }); set(E.roomLqi[r], 140 + Math.round(Math.random() * 20), {}); }
    });
    Object.entries(E.lights).forEach(([k, id]) => set(id, sim.dev[k] ? 'on' : 'off'));
    Object.entries(E.ac).forEach(([k, id]) => set(id, sim.dev[k] ? sim.ac[k].mode : 'off', { temperature: sim.ac[k].set, current_temperature: +sim.temp[H.devices.find(d => d.key === k).room].toFixed(1), hvac_modes: ['off', 'cool', 'fan_only', 'dry'] }));
    H.cameras.forEach(c => set(E.people[c.room], sim.faults.has('camera-offline:' + c.id) ? 'unavailable' : sim.people[c.room], { unit_of_measurement: 'people' }));
    set(E.weather, 'sunny', { temperature: outdoor(m), humidity: 62 });
    set(E.piCpuTemp, (48 + Math.random() * 3).toFixed(1)); set(E.piCpuLoad, (8 + Math.random() * 6).toFixed(0)); set(E.piMemory, 1430 + Math.round(Math.random() * 40)); set(E.piMemoryFree, 2570);
    set(E.piDisk, 9.8); set(E.piDiskFree, 19.4); set(E.piLastBoot, new Date(sim.boot).toISOString()); set(E.backupLast, new Date(Date.now() - 9 * 3600e3).toISOString());
  };
  sim.service = body => {
    const id = body && body.data && body.data.entity_id, k = Object.keys(E.lights).find(x => E.lights[x] === id) || Object.keys(E.ac).find(x => E.ac[x] === id);
    if (!k) return { ok: false, status: 404, error: `unknown entity_id "${id}" for house ${H.id}` };
    const s = `${body.domain}.${body.service}`;
    if (s === 'switch.turn_on' || s === 'switch.turn_off') sim.dev[k] = s.endsWith('on');
    else if (s === 'climate.turn_off') sim.dev[k] = false;
    else if (s === 'climate.set_hvac_mode') { const mode = body.data.hvac_mode || 'cool'; sim.dev[k] = mode !== 'off'; if (sim.dev[k]) { sim.ac[k].mode = mode; sim.ac[k].since = Date.now(); } }
    else if (s === 'climate.set_temperature') sim.ac[k].set = +body.data.temperature || sim.ac[k].set;
    else return { ok: false, status: 400, error: `service ${s} not supported by the mock` };
    sim.tick(0); return { ok: true, entity_id: id, state: st[id].state };
  };
  sim.tick(0);
  return sim;
}
const SIMS = {}; Object.values(HOUSES).forEach(H => SIMS[H.id] = makeSim(H));
let last = Date.now(); setInterval(() => { const n = Date.now(), dt = (n - last) / 1000; last = n; Object.values(SIMS).forEach(s => s.tick(dt)); }, 5000);

/* ---------- API ---------- */
function edgeStatus(sim) {
  const H = sim.H, m = minOfDay(H.timezone), stale = sim.faults.has('edge-offline'), at = new Date(Date.now() - (stale ? 300e3 : 2e3)).toISOString();
  const people = {}, climate = {}, meter = {};
  H.cameras.forEach(c => people[c.room] = { n: sim.people[c.room], source: 'camera' + c.id, at });
  sim.meterRooms.forEach(r => { climate[r] = { t: +sim.temp[r].toFixed(1), hum: Math.round(sim.hum[r]), bat: 86, lqi: 150, at }; const M = sim.st[sim.E.meter[r].power]; meter[r] = { W: M && +M.state || null, at }; });
  return { schema: API_VERSION, house: H.id, site: H.site, edge: 'edge-' + H.id, sentAt: at, minute: m,
    heartbeat: { uptimeS: Math.round((Date.now() - sim.boot) / 1000), cpuTempC: 49.6, cpuPct: 10, ramGB: 1.42, diskGB: 9.8, queue: stale ? 37 : 0 }, people, climate, meter };
}
function history(sim, room, kind) {
  const m = minOfDay(sim.H.timezone);
  if (kind === 'people') { const h = sim.histP[room] || {}, out = []; for (let x = 0; x <= Math.floor(m / 60); x++) { const v = h[x]; out.push(v ? { h: x, avg: +(v.s / v.c).toFixed(1), max: v.mx } : { h: x, avg: 0, max: 0 }); } return out; }
  const out = []; for (let x = 0; x <= m; x += 10) { const o = outdoor(x); out.push({ m: x, t: +(o - 1.2 + (x >= 540 && x < 1020 ? -2.6 : 0)).toFixed(1), hum: Math.round(x >= 540 && x < 1020 ? 54 : 63) }); } return out;
}
function cameras(sim) { return sim.H.cameras.map(c => { const off = sim.faults.has('camera-offline:' + c.id); return { id: c.id, room: c.room, online: !off, seen: off ? 240 : 1, fps: off ? 0 : 12, conf: off ? 0 : 0.91 }; }); }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ktx2': 'image/ktx2', '.md': 'text/plain; charset=utf-8' };
function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'X-IV-API': String(API_VERSION) });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req) { return new Promise(r => { let b = ''; req.on('data', c => { b += c; if (b.length > 1e5) req.destroy(); }); req.on('end', () => { try { r(JSON.parse(b || '{}')); } catch (e) { r(null); } }); }); }

http.createServer(async (req, res) => {
  const u = url.parse(req.url, true), p = u.pathname;
  if (req.method === 'OPTIONS') return send(res, 204, '');
  if (p.startsWith('/api/')) {
    if (p === '/api/houses') return send(res, 200, Object.values(HOUSES).map(H => ({ id: H.id, site: H.site, name: H.name, rooms: H.rooms.map(r => r.id), capacity: H.capacity })));
    const house = u.query.house, sim = SIMS[house];
    if (!house) return send(res, 400, { error: 'missing ?house=<id>', houses: Object.keys(SIMS) });
    if (!sim) return send(res, 404, { error: `unknown house "${house}"`, houses: Object.keys(SIMS) });
    if (sim.faults.has('api-down') && p !== '/api/mock/fault') return send(res, 503, { error: 'mock: server down (fault api-down)' });
    if (p === '/api/ha/states' && req.method === 'GET') return send(res, 200, Object.values(sim.st));
    if (p === '/api/ha/service' && req.method === 'POST') {
      const body = await readBody(req);
      if (!body || !body.domain || !body.service || !body.data) return send(res, 400, { error: 'body must be {house, domain, service, data:{entity_id,…}}' });
      if (body.house && body.house !== house) return send(res, 409, { error: `body.house "${body.house}" does not match ?house=${house}` });
      const r = sim.service(body); return send(res, r.ok ? 200 : r.status, r.ok ? r : { error: r.error });
    }
    if (p === '/api/edge/status') return send(res, 200, edgeStatus(sim));
    if (p === '/api/history') { const room = u.query.room, kind = u.query.kind || 'climate'; if (!sim.H.rooms.some(r => r.id === room)) return send(res, 400, { error: 'room must be one of ' + sim.H.rooms.map(r => r.id).join(', ') }); if (!['climate', 'people'].includes(kind)) return send(res, 400, { error: 'kind must be climate or people' }); return send(res, 200, history(sim, room, kind)); }
    if (p === '/api/bookings/today') return send(res, 200, BOOKINGS);
    if (p === '/api/cameras') return send(res, 200, cameras(sim));
    if (p === '/api/v1/occupancy') {   // same shape as server/api: whole house = the larger camera count
      const cs = sim.H.cameras.map(c => ({ id: c.id, room: c.room, n: sim.people[c.room], lastSeenAt: new Date().toISOString(), inferredEmpty: false })), total = Math.max(0, ...cs.map(c => c.n));
      return send(res, 200, { house, at: new Date().toISOString(), total, rooms: sim.H.rooms.map(r => ({ room: r.id, n: null, at: null, stale: true })), cameras: cs, estimate: { total, method: 'max of cameras' } });
    }
    if (p === '/api/mock/fault') {
      if (req.method === 'POST') { const b = await readBody(req) || {}; if (b.fault === 'clear') sim.faults.clear(); else if (typeof b.fault === 'string') sim.faults.add(b.fault); sim.tick(0); }
      return send(res, 200, { house, faults: [...sim.faults] });
    }
    return send(res, 404, { error: 'no such endpoint — see docs/API_V1.md' });
  }
  // static files from the repo root (read-only, no directory listing)
  let f = path.normalize(path.join(ROOT, decodeURIComponent(p === '/' ? '/app/room_3d_preview_v2.html' : p)));
  if (!f.startsWith(ROOT) || /[\\/]\.(git|claude)|[\\/]assets[\\/]home assistant/i.test(f)) return send(res, 403, 'forbidden', 'text/plain');
  fs.readFile(f, (err, data) => err ? send(res, 404, 'not found', 'text/plain') : send(res, 200, data, MIME[path.extname(f).toLowerCase()] || 'application/octet-stream'));
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Village Twin mock API v${API_VERSION} · houses: ${Object.keys(SIMS).join(', ')}`);
  console.log(`  dashboard: http://localhost:${PORT}/app/room_3d_preview_v2.html?source=api`);
  console.log(`  signage:   http://localhost:${PORT}/app/signage.html?source=api`);
  console.log(`  check API: node tools/check_api.js http://localhost:${PORT} a3-4`);
});
