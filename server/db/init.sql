-- Village Twin · camera data on the IV server (PostgreSQL 14+)
-- Runs once when the database is created (docker compose mounts it into /docker-entrypoint-initdb.d).
-- The API also runs it at start (every statement is IF NOT EXISTS), so an existing database gets new tables.

-- devices allowed to send data (one row per V1 box). Only a SHA-256 of the key is stored.
CREATE TABLE IF NOT EXISTS devices (
  id            text PRIMARY KEY,                 -- e.g. v1-a3-4
  house         text NOT NULL,                    -- house id, config/houses/<id>.js (a3-4)
  note          text,
  key_sha256    text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_seen     timestamptz,
  disabled      boolean NOT NULL DEFAULT false
);

-- every message as it arrived, kept even when it cannot be read yet (format not agreed) → nothing is lost
CREATE TABLE IF NOT EXISTS ingest_raw (
  id            bigserial PRIMARY KEY,
  received_at   timestamptz NOT NULL DEFAULT now(),
  device_id     text,
  house         text,
  body          jsonb NOT NULL,
  parsed        boolean NOT NULL DEFAULT false,
  error         text
);
CREATE INDEX IF NOT EXISTS ingest_raw_received ON ingest_raw (received_at DESC);

-- people per room over time (what check-in, the twin and reports read)
CREATE TABLE IF NOT EXISTS people_counts (
  id            bigserial PRIMARY KEY,
  house         text NOT NULL,
  room          text NOT NULL,
  n             integer NOT NULL CHECK (n >= 0),
  camera_id     integer,
  measured_at   timestamptz NOT NULL,
  received_at   timestamptz NOT NULL DEFAULT now(),
  device_id     text,
  raw_id        bigint REFERENCES ingest_raw(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS people_counts_lookup ON people_counts (house, room, measured_at DESC);

-- last status of each camera (online, fps, confidence) as reported by the box
CREATE TABLE IF NOT EXISTS camera_status (
  house         text NOT NULL,
  camera_id     integer NOT NULL,
  room          text,
  online        boolean NOT NULL,
  fps           real,
  conf          real,
  reported_at   timestamptz NOT NULL,
  device_id     text,
  PRIMARY KEY (house, camera_id)
);

-- people seen by each camera (the V1 box reports per camera, not per room: each camera sees most of the house)
CREATE TABLE IF NOT EXISTS camera_counts (
  id            bigserial PRIMARY KEY,
  house         text NOT NULL,
  camera_id     integer NOT NULL,
  n             integer NOT NULL CHECK (n >= 0),
  measured_at   timestamptz NOT NULL,
  received_at   timestamptz NOT NULL DEFAULT now(),
  device_id     text,
  raw_id        bigint REFERENCES ingest_raw(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS camera_counts_lookup ON camera_counts (house, camera_id, measured_at DESC);

-- latest count per room, for quick reads
CREATE OR REPLACE VIEW people_now AS
  SELECT DISTINCT ON (house, room) house, room, n, camera_id, measured_at, device_id
  FROM people_counts ORDER BY house, room, measured_at DESC;
