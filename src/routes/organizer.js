import {
  createEvent,
  getEvent,
  getEventsByOrganizer,
  updateEvent,
  publishEvent,
  cancelEvent,
} from '../features/events.js';
import { availableSeats } from '../features/tickets.js';
import { checkIn, panel } from '../features/organizer.js';
import { getSessionUserId, getUserById } from '../features/auth.js';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const page = (title, body) =>
  `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)}</title></head><body>${body}</body></html>`;

const pad = (n) => String(n).padStart(2, '0');

// `datetime-local` (local, sem fuso) → ISO. Lança erro amigável se inválido.
function toIsoFromLocal(raw) {
  const t = Date.parse(String(raw ?? '').trim());
  if (Number.isNaN(t)) throw new Error('startsAt deve ser uma data futura');
  return new Date(t).toISOString();
}

// ISO → `datetime-local` (no fuso local) para preencher o formulário.
function toLocalInput(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function registerOrganizerRoutes(app) {
  const db = app.db;

  // Resolve o organizador da sessão (F4); senão, redireciona para /login.
  const currentOrganizer = (req, reply) => {
    const userId = getSessionUserId(req);
    const user = userId ? getUserById(db, userId) : null;
    if (!user || user.role !== 'organizer') {
      reply.redirect('/login');
      return null;
    }
    return user;
  };

  // Carrega o evento da URL e valida a propriedade (R13): evento alheio → 404.
  const loadOwnEvent = (req, reply, user) => {
    const event = getEvent(db, req.params.id);
    if (!event || event.organizer_id !== user.id) {
      reply.code(404).type('text/html').send(page('Não encontrado', '<h1>Evento não encontrado</h1>'));
      return null;
    }
    return event;
  };

  const createFormHtml = (error, values = {}) => `
    <h2>Criar evento</h2>
    ${error ? `<p><strong>${esc(error)}</strong></p>` : ''}
    <form method="post" action="/organizador/eventos">
      <label>Nome <input name="name" value="${esc(values.name)}" required></label><br>
      <label>Início <input name="startsAt" type="datetime-local" value="${esc(values.startsAt)}" required></label><br>
      <label>Local <input name="location" value="${esc(values.location)}" required></label><br>
      <label>Lotação <input name="capacity" type="number" min="1" value="${esc(values.capacity)}" required></label><br>
      <label>Preço (R$) <input name="price" type="number" step="0.01" min="0.01" value="${esc(values.price)}" required></label><br>
      <button>Criar</button>
    </form>`;

  const dashboardPage = (user, { error = null, values = {} } = {}) => {
    const events = getEventsByOrganizer(db, user.id);
    const items = events.map(
      (e) => `<li><a href="/organizador/eventos/${e.id}">${esc(e.name)}</a> — ${esc(e.status)}</li>`
    );
    return page(
      'Organizador',
      `<h1>Área do organizador</h1>
      <p>Olá, ${esc(user.name)}</p>
      <h2>Meus eventos</h2>
      <ul>${items.join('') || '<li>Nenhum evento ainda</li>'}</ul>
      ${createFormHtml(error, values)}
      <p><a href="/">Vitrine</a></p>`
    );
  };

  const editFormHtml = (event) => `
    <h2>Editar</h2>
    <form method="post" action="/organizador/eventos/${event.id}">
      <label>Nome <input name="name" value="${esc(event.name)}" required></label><br>
      <label>Início <input name="startsAt" type="datetime-local" value="${toLocalInput(event.starts_at)}" required></label><br>
      <label>Local <input name="location" value="${esc(event.location)}" required></label><br>
      <label>Lotação <input name="capacity" type="number" min="1" value="${event.capacity}" required></label><br>
      <label>Preço (R$) <input name="price" type="number" step="0.01" min="0.01" value="${(event.price_cents / 100).toFixed(2)}" required></label><br>
      <button>Salvar</button>
    </form>`;

  const panelHtml = (event) => {
    const p = panel(db, event.id);
    const seats = availableSeats(db, event.id);
    return `<h2>Painel</h2>
      <ul>
        <li>Confirmados: ${p.confirmed}</li>
        <li>Pendentes: ${p.pending}</li>
        <li>Check-ins: ${p.checked_in}</li>
        <li>Vagas disponíveis: ${seats}</li>
        <li>Receita: R$ ${(p.revenue_cents / 100).toFixed(2)}</li>
        <li>Estornados: ${p.refunded}</li>
      </ul>`;
  };

  const managePage = (event, { error = null, checkinMessage = null } = {}) => {
    const parts = [];
    parts.push(`<h1>${esc(event.name)}</h1>`);
    parts.push(`<p>Status: ${esc(event.status)}</p>`);
    parts.push(`<p><a href="/organizador">Voltar</a></p>`);
    if (error) parts.push(`<p><strong>${esc(error)}</strong></p>`);

    if (event.status === 'cancelled') {
      parts.push('<p><strong>Evento cancelado</strong></p>');
    } else {
      parts.push(editFormHtml(event));
      if (event.status === 'draft') {
        parts.push(`<form method="post" action="/organizador/eventos/${event.id}/publicar"><button>Publicar</button></form>`);
      } else if (event.status === 'published') {
        parts.push(`<form method="post" action="/organizador/eventos/${event.id}/cancelar"><button>Cancelar evento</button></form>`);
      }
    }

    parts.push('<h2>Check-in</h2>');
    if (checkinMessage) parts.push(`<p><strong>${esc(checkinMessage)}</strong></p>`);
    parts.push(
      `<form method="post" action="/organizador/eventos/${event.id}/checkin"><input name="code" placeholder="Código do ingresso" required><button>Check-in</button></form>`
    );

    parts.push(panelHtml(event));
    return page(`Gestão — ${event.name}`, parts.join(''));
  };

  // Dashboard
  app.get('/organizador', async (req, reply) => {
    const user = currentOrganizer(req, reply);
    if (!user) return;
    return reply.type('text/html').send(dashboardPage(user));
  });

  // Criar evento (R04)
  app.post('/organizador/eventos', async (req, reply) => {
    const user = currentOrganizer(req, reply);
    if (!user) return;

    const body = req.body ?? {};
    const values = {
      name: body.name ?? '',
      startsAt: body.startsAt ?? '',
      location: body.location ?? '',
      capacity: body.capacity ?? '',
      price: body.price ?? '',
    };

    try {
      const event = createEvent(db, {
        organizerId: user.id,
        name: body.name,
        startsAt: toIsoFromLocal(body.startsAt),
        location: body.location,
        capacity: parseInt(body.capacity, 10),
        priceCents: Math.round(Number(body.price) * 100),
      });
      return reply.redirect(`/organizador/eventos/${event.id}`);
    } catch (err) {
      return reply.type('text/html').send(dashboardPage(user, { error: err.message, values }));
    }
  });

  // Página de gestão
  app.get('/organizador/eventos/:id', async (req, reply) => {
    const user = currentOrganizer(req, reply);
    if (!user) return;
    const event = loadOwnEvent(req, reply, user);
    if (!event) return;
    return reply.type('text/html').send(managePage(event));
  });

  // Editar
  app.post('/organizador/eventos/:id', async (req, reply) => {
    const user = currentOrganizer(req, reply);
    if (!user) return;
    const event = loadOwnEvent(req, reply, user);
    if (!event) return;

    const body = req.body ?? {};
    try {
      updateEvent(db, event.id, {
        name: body.name,
        startsAt: toIsoFromLocal(body.startsAt),
        location: body.location,
        capacity: parseInt(body.capacity, 10),
        priceCents: Math.round(Number(body.price) * 100),
      });
      return reply.redirect(`/organizador/eventos/${event.id}`);
    } catch (err) {
      return reply.type('text/html').send(managePage(getEvent(db, event.id), { error: err.message }));
    }
  });

  // Publicar
  app.post('/organizador/eventos/:id/publicar', async (req, reply) => {
    const user = currentOrganizer(req, reply);
    if (!user) return;
    const event = loadOwnEvent(req, reply, user);
    if (!event) return;

    try {
      publishEvent(db, event.id);
    } catch (err) {
      return reply.type('text/html').send(managePage(getEvent(db, event.id), { error: err.message }));
    }
    return reply.redirect(`/organizador/eventos/${event.id}`);
  });

  // Cancelar
  app.post('/organizador/eventos/:id/cancelar', async (req, reply) => {
    const user = currentOrganizer(req, reply);
    if (!user) return;
    const event = loadOwnEvent(req, reply, user);
    if (!event) return;

    try {
      cancelEvent(db, event.id);
    } catch (err) {
      return reply.type('text/html').send(managePage(getEvent(db, event.id), { error: err.message }));
    }
    return reply.redirect(`/organizador/eventos/${event.id}`);
  });

  // Check-in
  app.post('/organizador/eventos/:id/checkin', async (req, reply) => {
    const user = currentOrganizer(req, reply);
    if (!user) return;
    const event = loadOwnEvent(req, reply, user);
    if (!event) return;

    const message = checkIn(db, event, (req.body ?? {}).code ?? '');
    return reply.type('text/html').send(managePage(getEvent(db, event.id), { checkinMessage: message }));
  });
}
