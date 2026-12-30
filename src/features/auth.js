import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';

// F4 — Contas & Acesso: senhas, contas de participante, sessão e guards (R13).
// A chave de sessão é aleatória por processo (ou vem de SESSION_SECRET): não há segredo hardcoded.

const SESSION_SECRET = process.env.SESSION_SECRET ?? randomBytes(32).toString('hex');
const COOKIE_NAME = 'catraca_session';

// --- Senhas ---

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, hash) {
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

// --- Contas ---

export function registerParticipant(db, { name, email, password }) {
  if (typeof name !== 'string' || !name.trim()) throw new Error('name é obrigatório');
  if (typeof email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('email inválido');
  if (typeof password !== 'string' || password.length === 0) throw new Error('senha é obrigatória');

  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
    throw new Error('email já cadastrado');
  }

  const { salt, hash } = hashPassword(password);
  const id = randomUUID();
  db.prepare(
    'INSERT INTO users (id, role, name, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, 'participant', name.trim(), email.trim(), hash, salt, new Date().toISOString());

  return getUserById(db, id);
}

export function authenticate(db, email, password) {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return null;
  if (!verifyPassword(password, user.salt, user.password_hash)) return null;
  return user;
}

export function getUserById(db, id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) ?? null;
}

// --- Sessão (cookie assinado por HMAC) ---

function sign(userId) {
  return createHmac('sha256', SESSION_SECRET).update(userId).digest('hex');
}

export function createSession(reply, userId) {
  reply.setCookie(COOKIE_NAME, `${userId}.${sign(userId)}`, { path: '/', httpOnly: true, sameSite: 'lax' });
}

export function clearSession(reply) {
  reply.clearCookie(COOKIE_NAME, { path: '/' });
}

export function getSessionUserId(request) {
  const raw = request.cookies?.[COOKIE_NAME];
  if (!raw) return null;
  const dot = raw.indexOf('.');
  if (dot < 0) return null;
  const userId = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = sign(userId);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}

// --- Guards (enviam resposta e retornam null em caso de falha) ---

function userFromSession(request, reply) {
  const userId = getSessionUserId(request);
  if (!userId) {
    reply.code(401).send({ error: 'unauthorized' });
    return null;
  }
  const user = getUserById(request.server.db, userId);
  if (!user) {
    reply.code(401).send({ error: 'unauthorized' });
    return null;
  }
  return user;
}

export function requireUser(request, reply) {
  return userFromSession(request, reply);
}

export function requireOrganizer(request, reply) {
  const user = userFromSession(request, reply);
  if (!user) return null;
  if (user.role !== 'organizer') {
    reply.code(403).send({ error: 'forbidden' });
    return null;
  }
  return user;
}

export function requireParticipant(request, reply) {
  const user = userFromSession(request, reply);
  if (!user) return null;
  if (user.role !== 'participant') {
    reply.code(403).send({ error: 'forbidden' });
    return null;
  }
  return user;
}
