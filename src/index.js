import { buildApp } from './app.js';
import { PORT } from './config.js';
import { startGatewayPoller } from './features/gateway.js';

const app = buildApp();
startGatewayPoller(app.db); // F3 — liquidação assíncrona do gateway simulado

app.listen({ port: PORT, host: '0.0.0.0' }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
