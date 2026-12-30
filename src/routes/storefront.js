import { listPublishedEvents, getEvent } from '../features/events.js';
import { createTicket, listTicketsByBuyer, availableSeats } from '../features/tickets.js';
import {
  registerParticipant,
  authenticate,
  createSession,
  clearSession,
  getSessionUserId,
  getUserById,
} from '../features/auth.js';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const page = (title, body) =>
  `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)}</title></head><body>${body}</body></html>`;

export function registerStorefrontRoutes(app) {
  const db = app.db;

  const currentUser = (req) => {
    const id = getSessionUserId(req);
    return id ? getUserById(db, id) : null;
  };

  const authBar = (user) =>
    user
      ? `<p>Olá, ${esc(user.name)} · <a href="/meus-ingressos">Meus ingressos</a> · ` +
        `<form method="post" action="/logout" style="display:inline"><button>Sair</button></form></p>`
      : `<p><a href="/login">Entrar</a> · <a href="/registrar">Criar conta</a></p>`;

  // Vitrine (pública)
  app.get('/', async (req, reply) => {
    const user = currentUser(req);
    const events = listPublishedEvents(db);
    const items = events.map((e) => {
      const seats = availableSeats(db, e.id);
      const price = (e.price_cents / 100).toFixed(2);
      let buy = '';
      if (seats > 0 && user?.role === 'participant') {
        buy = `<form method="post" action="/eventos/${e.id}/comprar">` +
          `<input name="cardNumber" placeholder="Cartão (16 dígitos)" required><button>Comprar</button></form>`;
      } else if (seats <= 0) {
        buy = '<strong>Ingressos esgotados</strong>';
      } else {
        buy = '<em>Entre para comprar</em>';
      }
      return `<li>${esc(e.name)} — ${esc(e.location)} — R$ ${price} — ${seats} vaga(s) ${buy}</li>`;
    });
    return reply
      .type('text/html')
      .send(page('Catraca', `<h1>Catraca</h1>${authBar(user)}<ul>${items.join('') || '<li>Nenhum evento publicado</li>'}</ul>`));
  });

  // Registro
  app.get('/registrar', async (_req, reply) => {
    return reply.type('text/html').send(
      page('Criar conta', `
      <h1>Criar conta</h1>
      <form method="post" action="/registrar">
        <input name="name" placeholder="Nome" required>
        <input name="email" type="email" placeholder="E-mail" required>
        <input name="password" type="password" placeholder="Senha" required>
        <button>Criar</button>
      </form>
      <a href="/">Voltar</a>`)
    );
  });

  app.post('/registrar', async (req, reply) => {
    try {
      const user = registerParticipant(db, { name: req.body.name, email: req.body.email, password: req.body.password });
      createSession(reply, user.id);
      return reply.redirect('/');
    } catch {
      return reply
        .type('text/html')
        .send(page('Criar conta', '<h1>Não foi possível criar</h1><p>E-mail já cadastrado ou dados inválidos.</p><a href="/registrar">Tentar de novo</a>'));
    }
  });

  // Login
  app.get('/login', async (_req, reply) => {
    return reply.type('text/html').send(
      page('Entrar', `
      <h1>Entrar</h1>
      <form method="post" action="/login">
        <input name="email" type="email" placeholder="E-mail" required>
        <input name="password" type="password" placeholder="Senha" required>
        <button>Entrar</button>
      </form>
      <a href="/">Voltar</a>`)
    );
  });

  app.post('/login', async (req, reply) => {
    const user = authenticate(db, req.body.email, req.body.password);
    if (!user) {
      return reply
        .type('text/html')
        .send(page('Entrar', '<h1>Entrar</h1><p>Credenciais inválidas.</p><a href="/login">Tentar de novo</a>'));
    }
    createSession(reply, user.id);
    return reply.redirect('/');
  });

  // Logout
  app.post('/logout', async (_req, reply) => {
    clearSession(reply);
    return reply.redirect('/');
  });

  // Comprar (participante)
  app.post('/eventos/:id/comprar', async (req, reply) => {
    const user = currentUser(req);
    if (!user || user.role !== 'participant') {
      return reply.redirect('/login');
    }
    try {
      createTicket(db, { eventId: req.params.id, buyerId: user.id, cardNumber: req.body.cardNumber });
      return reply.redirect('/meus-ingressos');
    } catch (err) {
      if (err.code === 'SOLD_OUT') {
        return reply.type('text/html').send(page('Ingressos esgotados', '<h1>Ingressos esgotados</h1><a href="/">Voltar</a>'));
      }
      return reply
        .type('text/html')
        .send(page('Compra recusada', `<h1>Compra recusada</h1><p>${esc(err.message)}</p><a href="/">Voltar</a>`));
    }
  });

  // Meus ingressos (participante)
  app.get('/meus-ingressos', async (req, reply) => {
    const user = currentUser(req);
    if (!user || user.role !== 'participant') {
      return reply.redirect('/login');
    }
    const tickets = listTicketsByBuyer(db, user.id);
    const items = tickets.map((t) => {
      const event = getEvent(db, t.event_id);
      return `<li>${esc(event?.name ?? '?')} — status: ${esc(t.status)} — código: <strong>${esc(t.code)}</strong></li>`;
    });
    return reply
      .type('text/html')
      .send(page('Meus ingressos', `<h1>Meus ingressos</h1><ul>${items.join('') || '<li>Nenhum ingresso</li>'}</ul><a href="/">Vitrine</a>`));
  });
}
