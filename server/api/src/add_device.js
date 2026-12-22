/* Register a V1 box and print its key ONCE (only a SHA-256 is stored).
   node src/add_device.js <device-id> <house> [note]      e.g.  node src/add_device.js v1-a3-4 a3-4 "camera box A3-4"
   In docker:  docker compose exec api node src/add_device.js v1-a3-4 a3-4
   --disable <device-id>   stop a box (lost/leaked key) · --list   show boxes */
'use strict';
const crypto = require('crypto'), { Pool } = require('pg');
const db = new Pool({ connectionString: process.env.DATABASE_URL });
(async () => {
  const [a, b, c] = process.argv.slice(2);
  await db.query(require('fs').readFileSync(require('path').resolve(__dirname, '../../db/init.sql'), 'utf8'));
  if (a === '--list') { const { rows } = await db.query('SELECT id, house, note, created_at, last_seen, disabled FROM devices ORDER BY id'); console.table(rows); }
  else if (a === '--disable') { const r = await db.query('UPDATE devices SET disabled=true WHERE id=$1', [b]); console.log(r.rowCount ? `disabled ${b}` : `no device ${b}`); }
  else if (a && b && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(b)) {
    const key = 'ivk_' + crypto.randomBytes(24).toString('base64url');
    await db.query(`INSERT INTO devices (id, house, note, key_sha256) VALUES ($1,$2,$3,$4)
      ON CONFLICT (id) DO UPDATE SET house=EXCLUDED.house, note=EXCLUDED.note, key_sha256=EXCLUDED.key_sha256, disabled=false`, [a, b, c || null, crypto.createHash('sha256').update(key).digest('hex')]);
    console.log(`device ${a} · house ${b}\nkey (shown once — give it to the box owner, keep it out of git):\n${key}`);
  } else { console.log('usage: node src/add_device.js <device-id> <house> [note] | --list | --disable <device-id>'); process.exitCode = 1; }
  await db.end();
})().catch(e => { console.error(e.message); process.exit(1); });
