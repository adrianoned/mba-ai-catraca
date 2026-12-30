import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import formbody from '@fastify/formbody';
import { createDb } from './db.js';
import { DB_PATH } from './config.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerStorefrontRoutes } from './routes/storefront.js';
import { registerOrganizerRoutes } from './routes/organizer.js';
import { registerPartnerRoutes } from './routes/partner.js';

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

  // As features (F1..F7) registram suas rotas aqui, nas waves.
  registerAuthRoutes(app); // F4
  registerStorefrontRoutes(app); // F5
  registerOrganizerRoutes(app); // F6
  registerPartnerRoutes(app); // F7

  return app;
}
