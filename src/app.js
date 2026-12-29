import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import formbody from '@fastify/formbody';
import { createDb } from './db.js';
import { DB_PATH } from './config.js';
import { registerAuthRoutes } from './routes/auth.js';

export function buildApp(opts = {}) {
  const db = opts.db ?? createDb(opts.dbPath ?? DB_PATH);

  const app = Fastify({ logger: { level: 'info' } });

  app.decorate('db', db);

  app.addHook('onClose', () => {
    try {
      db.close();
    } catch {
      // banco já fechado (ex.: :memory: compartilhado)
    }
  });

  app.register(cookie);
  app.register(formbody);

  app.get('/healthz', async () => ({ ok: true }));

  app.get('/', async (_req, reply) => {
    return reply
      .type('text/html')
      .send(
        '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Catraca</title></head>' +
          '<body><h1>Catraca</h1><p>MVP em construção.</p></body></html>'
      );
  });

  // As features (F1..F7) registram suas rotas aqui, nas waves.
  registerAuthRoutes(app); // F4

  return app;
}
