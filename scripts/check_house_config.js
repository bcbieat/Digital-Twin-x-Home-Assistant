#!/usr/bin/env node
/* Checks a house config file (config/houses/<id>.js) before it is committed.
   Usage: node scripts/check_house_config.js config/houses/a3-4.js [more files…]
   Exit code 1 when something is wrong. No network, no dependencies. */
'use strict';
const fs = require('fs'), vm = require('vm');
const KINDS = ['light', 'ac', 'outlet', 'tv', 'cctv', 'sensor', 'other'];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
let failed = false;

for (const file of process.argv.slice(2).length ? process.argv.slice(2) : ['config/houses/a3-4.js']) {
  const errs = [], warn = [];
  const src = fs.readFileSync(file, 'utf8');
  if (/Bearer\s|eyJ[A-Za-z0-9_-]{20,}|:8123|["'](access_token|token|password|api_key)["']\s*:/i.test(src)) errs.push('looks like a secret or a Home Assistant URL — keep those on the server');
  const box = { window: {} };
  try { vm.runInNewContext(src, box, { timeout: 1000 }); } catch (e) { errs.push('does not run: ' + e.message); }
  const H = box.window.IV_HOUSE;
  if (!H) errs.push('window.IV_HOUSE is not set');
  else {
    const need = (c, m) => { if (!c) errs.push(m); };
    need(H.schema === 1, 'schema must be 1');
    need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(H.id || ''), 'id must be lower-case letters/digits with dashes, e.g. "a3-4"');
    need(file.replace(/\\/g, '/').endsWith('/' + H.id + '.js'), `file name must be ${H.id}.js`);
    need(H.name && H.name.en && H.name.th, 'name.en and name.th are required');
    need(H.model && /\.glb$/.test(H.model.glb || ''), 'model.glb must point to a .glb file');
    const rooms = (H.rooms || []).map(r => r.id);
    need(rooms.length > 0, 'rooms[] is empty');
    (H.rooms || []).forEach(r => need(Array.isArray(r.bounds) && r.bounds.length === 3 && r.bounds[0] < r.bounds[1], `room ${r.id}: bounds must be [xMin, xMax, height]`));
    need(Number.isInteger(H.capacity) && H.capacity > 0, 'capacity must be a whole number > 0');
    need(H.tariff && H.tariff.bahtPerKwh > 0, 'tariff.bahtPerKwh must be > 0');
    if (H.tariff && !H.tariff.confirmed) warn.push('tariff not confirmed yet (demo rate)');
    const brk = (H.breakers || []).map(b => b.key);
    const keys = new Set(), panels = new Set();
    (H.devices || []).forEach(d => {
      need(!keys.has(d.key), `device key repeated: ${d.key}`); keys.add(d.key);
      need(KINDS.includes(d.kind), `${d.key}: kind must be one of ${KINDS.join(', ')}`);
      need(rooms.includes(d.room) && rooms.includes(d.space), `${d.key}: room/space must be one of ${rooms.join(', ')}`);
      need(brk.includes(d.circuit), `${d.key}: circuit "${d.circuit}" is not a breaker key`);
      need(d.label && d.detail && d.detail.th && d.detail.en, `${d.key}: label, detail.th and detail.en are required`);
      panels.add(d.panel);
    });
    need(keys.size > 0, 'devices[] is empty');
    const noEntity = (H.devices || []).filter(d => !d.entity).length;
    if (noEntity) warn.push(`${noEntity} device(s) without a Home Assistant entity id yet`);
    (H.pins || []).forEach(p => need(keys.has(p.key) || /breaker$/.test(p.key), `pin ${p.key}: not a device key`));
    (H.cameras || []).forEach(c => {
      need(rooms.includes(c.room), `camera ${c.id}: room ${c.room} unknown`);
      need(Array.isArray(c.pos) && c.pos.length === 3, `camera ${c.id}: pos must be [x, y, z] (web coords)`);
    });
    const a = H.autoOff || {};
    need(HHMM.test(a.acOffAt || '') && HHMM.test(a.lightsOffAt || ''), 'autoOff.acOffAt / lightsOffAt must be "HH:MM"');
    Object.entries(a.rooms || {}).forEach(([r, v]) => {
      need(rooms.includes(r), `autoOff.rooms.${r}: unknown room`);
      (v.lights || []).concat(v.ac ? [v.ac] : []).forEach(k => need(keys.has(k), `autoOff.rooms.${r}: unknown device ${k}`));
    });
    (a.sharedLights || []).forEach(k => need(keys.has(k), `autoOff.sharedLights: unknown device ${k}`));
    const occ = H.occupancy || { mode: 'room' };
    need(['room', 'house'].includes(occ.mode), 'occupancy.mode must be "room" or "house"');
    if (occ.mode === 'house') {
      need(a.house && Array.isArray(a.house.lights) && Array.isArray(a.house.acs), 'occupancy.mode "house" needs autoOff.house {lights:[], acs:[]}');
      ((a.house && a.house.lights) || []).concat((a.house && a.house.acs) || []).forEach(k => need(keys.has(k), `autoOff.house: unknown device ${k}`));
    }
    const c = H.climate || {};
    need(Array.isArray(c.comfort) && c.comfort[0] < c.comfort[1] && c.hot > c.comfort[1], 'climate: comfort [low, high] and hot > high');
  }
  console.log(`${errs.length ? '✗' : '✓'} ${file}${H ? ` · ${H.id} · ${(H.devices || []).length} devices · ${(H.rooms || []).length} rooms · ${(H.cameras || []).length} cameras` : ''}`);
  errs.forEach(e => console.log('  error: ' + e));
  warn.forEach(w => console.log('  note:  ' + w));
  if (errs.length) failed = true;
}
process.exit(failed ? 1 : 0);
