import {
  registerParticipant,
  authenticate,
  getUserById,
  createSession,
  clearSession,
  getSessionUserId,
  requireOrganizer,
  requireParticipant,
} from '../features/auth.js';

const publicUser = (u) => ({ id: u.id, role: u.role, name: u.name, email: u.email });

export function registerAuthRoutes(app) {
  const db = app.db;

  app.post('/auth/register', async (request, reply) => {
    const { name, email, password } = request.body ?? {};
    try {
      const user = registerParticipant(db, { name, email, password });
      createSession(reply, user.id);
      return reply.code(201).send(publicUser(user));
    } catch {
      return reply.code(400).send({ error: 'invalid_request' });
    }
  });

  app.post('/auth/login', async (request, reply) => {
    const { email, password } = request.body ?? {};
    const user = authenticate(db, email, password);
    if (!user) return reply.code(401).send({ error: 'unauthorized' });
    createSession(reply, user.id);
    return reply.send(publicUser(user));
  });

  app.post('/auth/logout', async (_request, reply) => {
    clearSession(reply);
    return reply.send({ ok: true });
  });

  app.get('/auth/me', async (request, reply) => {
    const userId = getSessionUserId(request);
    if (!userId) return reply.send(null);
    const user = getUserById(db, userId);
    return reply.send(user ? publicUser(user) : null);
  });

  // Guardas de papel — exercitadas pelo contrato (F4-C8/C9) e usadas pela área do organizador (F6).
  app.get('/auth/check/organizer', async (request, reply) => {
    const user = requireOrganizer(request, reply);
    if (!user) return;
    return reply.send({ ok: true, role: user.role });
  });

  app.get('/auth/check/participant', async (request, reply) => {
    const user = requireParticipant(request, reply);
    if (!user) return;
    return reply.send({ ok: true, role: user.role });
  });
}
