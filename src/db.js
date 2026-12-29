import Database from 'better-sqlite3';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { SEED } from './config.js';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  role          TEXT NOT NULL,                -- 'organizer' | 'participant'
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt          TEXT NOT NULL,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id           TEXT PRIMARY KEY,
  organizer_id TEXT NOT NULL REFERENCES users(id),
  name         TEXT NOT NULL,
  starts_at    TEXT NOT NULL,
  location     TEXT NOT NULL,
  capacity     INTEGER NOT NULL CHECK (capacity >= 1),
  price_cents  INTEGER NOT NULL CHECK (price_cents > 0),
  status       TEXT NOT NULL DEFAULT 'draft',   -- 'draft' | 'published' | 'cancelled'
  cancelled_at TEXT,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tickets (
  id                  TEXT PRIMARY KEY,
  event_id            TEXT NOT NULL REFERENCES events(id),
  buyer_id            TEXT REFERENCES users(id),  -- null para compras da API de parceiros
  buyer_email         TEXT,
  code                TEXT NOT NULL UNIQUE,
  status              TEXT NOT NULL DEFAULT 'pending', -- pending|confirmed|declined|cancelled|refunded
  checked_in          INTEGER NOT NULL DEFAULT 0,
  price_cents         INTEGER NOT NULL,           -- snapshot do preço vigente na compra (R03)
  card_last4          TEXT NOT NULL,
  gateway_decision    TEXT NOT NULL,              -- 'approve' | 'decline'
  gateway_responds_at TEXT,                       -- instante em que o gateway "responde"
  created_at          TEXT NOT NULL,
  settled_at          TEXT
);

CREATE INDEX IF NOT EXISTS idx_tickets_event  ON tickets(event_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_events_status   ON events(status);
`;

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function createDb(filename = ':memory:') {
  const db = new Database(filename);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.exec(SCHEMA);
  seed(db);
  return db;
}

// Seed idempotente: cria 2 organizadores e 1 participante; pode rodar de novo sem erro.
export function seed(db) {
  const find = db.prepare('SELECT 1 FROM users WHERE email = ?');
  const insert = db.prepare(
    'INSERT INTO users (id, role, name, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const now = new Date().toISOString();

  const accounts = [
    ...SEED.organizers.map((o) => ({ ...o, role: 'organizer' })),
    { ...SEED.participant, role: 'participant' },
  ];

  const run = db.transaction(() => {
    for (const a of accounts) {
      if (find.get(a.email)) continue;
      if (typeof a.password !== 'string' || a.password.length === 0) {
        throw new Error(
          `Seed: senha não definida para ${a.email}. Defina as variáveis SEED_*_PASSWORD no ambiente ` +
            '(o docker-compose.yml já faz isso; veja o README).'
        );
      }
      const { salt, hash } = hashPassword(a.password);
      insert.run(randomUUID(), a.role, a.name, a.email, hash, salt, now);
    }
  });
  run();
}
