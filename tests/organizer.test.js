import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { buildApp } from '../src/app.js';
import { createDb } from '../src/db.js';
import { createEvent, getEvent, publishEvent, cancelEvent } from '../src/features/events.js';
import { availableSeats } from '../src/features/tickets.js';
import { checkIn, panel, getTicketByCode } from '../src/features/organizer.js';
import { SEED } from '../src/config.js';

const pad = (n) => String(n).padStart(2, '0');
const future = () => new Date(Date.now() + 86400000).toISOString();
const futureLocal = () => {
  const d = new Date(Date.now() + 86400000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const pastLocal = () => {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const form = (obj) => ({
  payload: new URLSearchParams(obj).toString(),
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
});

function sessionCookie(res) {
  const c = res.cookies?.find((c) => c.name === 'catraca_session');
  return c ? `${c.name}=${c.value}` : undefined;
}

function organizerId(db, index = 0) {
  return db.prepare("SELECT id FROM users WHERE role = 'organizer' ORDER BY email").all()[index].id;
}

async function loginOrganizer(app, index = 0) {
  const org = SEED.organizers[index];
  const res = await app.inject({
    method: 'POST',
    url: '/login',
    ...form({ email: org.email, password: org.password }),
  });
  return sessionCookie(res);
}

async function loginParticipant(app) {
  const res = await app.inject({
    method: 'POST',
    url: '/login',
    ...form({ email: SEED.participant.email, password: SEED.participant.password }),
  });
  return sessionCookie(res);
}

// Fixture: insere ingresso em estado arbitrário (para testar check-in/painel, não a criação).
function seedTicket(db, { eventId, code, status = 'pending', checkedIn = 0, priceCents = 1000 }) {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO tickets (id, event_id, code, status, checked_in, price_cents, card_last4, gateway_decision, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, eventId, code, status, checkedIn, priceCents, '0001', 'approve', new Date().toISOString());
  return id;
}

test('F6-C1: GET /organizador lista os próprios eventos e exibe o formulário de criação', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const cookie = await loginOrganizer(app, 0);
  const orgA = organizerId(db, 0);
  const orgB = organizerId(db, 1);
  createEvent(db, { organizerId: orgA, name: 'Evento do A', startsAt: future(), location: 'Bar A', capacity: 10, priceCents: 1000 });
  createEvent(db, { organizerId: orgB, name: 'Evento do B', startsAt: future(), location: 'Bar B', capacity: 10, priceCents: 1000 });

  const res = await app.inject({ method: 'GET', url: '/organizador', headers: { cookie } });
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /Evento do A/);
  assert.doesNotMatch(res.body, /Evento do B/);
  assert.match(res.body, /Criar evento/);
  assert.match(res.body, /name="name"/);
  await app.close();
});

test('F6-C2: POST /organizador/eventos cria evento e redireciona para a página de gestão', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const cookie = await loginOrganizer(app, 0);

  const res = await app.inject({
    method: 'POST',
    url: '/organizador/eventos',
    ...form({ name: 'Show F6', startsAt: futureLocal(), location: 'Teatro', capacity: '50', price: '25.50' }),
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
  });
  assert.equal(res.statusCode, 302);
  const id = res.headers.location.split('/').pop();
  const event = getEvent(db, id);
  assert.ok(event);
  assert.equal(event.name, 'Show F6');
  assert.equal(event.capacity, 50);
  assert.equal(event.price_cents, 2550);
  assert.equal(event.status, 'draft');
  await app.close();
});

test('F6-C3: POST /organizador/eventos rejeita data passada e lotação < 1 sem criar evento', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const cookie = await loginOrganizer(app, 0);
  const before = db.prepare('SELECT COUNT(*) AS c FROM events').get().c;

  const past = await app.inject({
    method: 'POST',
    url: '/organizador/eventos',
    ...form({ name: 'Show Passado', startsAt: pastLocal(), location: 'Bar', capacity: '10', price: '10' }),
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
  });
  assert.equal(past.statusCode, 200);
  assert.match(past.body, /data futura/);

  const badCap = await app.inject({
    method: 'POST',
    url: '/organizador/eventos',
    ...form({ name: 'Show 0', startsAt: futureLocal(), location: 'Bar', capacity: '0', price: '10' }),
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
  });
  assert.equal(badCap.statusCode, 200);
  assert.match(badCap.body, /capacity/);

  assert.equal(db.prepare('SELECT COUNT(*) AS c FROM events').get().c, before);
  await app.close();
});

test('F6-C4: editar, publicar e cancelar refletem no estado do evento (F6→F1)', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const cookie = await loginOrganizer(app, 0);
  const orgA = organizerId(db, 0);
  const ev = createEvent(db, { organizerId: orgA, name: 'Original', startsAt: future(), location: 'Bar', capacity: 20, priceCents: 5000 });

  const pub = await app.inject({ method: 'POST', url: `/organizador/eventos/${ev.id}/publicar`, headers: { cookie } });
  assert.equal(pub.statusCode, 302);
  assert.equal(getEvent(db, ev.id).status, 'published');

  const edit = await app.inject({
    method: 'POST',
    url: `/organizador/eventos/${ev.id}`,
    ...form({ name: 'Editado', startsAt: futureLocal(), location: 'Nova Arena', capacity: '30', price: '60.00' }),
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
  });
  assert.equal(edit.statusCode, 302);
  const updated = getEvent(db, ev.id);
  assert.equal(updated.name, 'Editado');
  assert.equal(updated.location, 'Nova Arena');
  assert.equal(updated.capacity, 30);
  assert.equal(updated.price_cents, 6000);

  const canc = await app.inject({ method: 'POST', url: `/organizador/eventos/${ev.id}/cancelar`, headers: { cookie } });
  assert.equal(canc.statusCode, 302);
  assert.equal(getEvent(db, ev.id).status, 'cancelled');
  await app.close();
});

test('F6-C5: checkIn aplica as mensagens de R10 na ordem definida', () => {
  const db = createDb(':memory:');
  const orgA = organizerId(db, 0);
  const ev = createEvent(db, { organizerId: orgA, name: 'Show', startsAt: future(), location: 'Bar', capacity: 10, priceCents: 1000 });
  const other = createEvent(db, { organizerId: orgA, name: 'Outro', startsAt: future(), location: 'Bar', capacity: 10, priceCents: 1000 });

  // 1. código inexistente
  assert.equal(checkIn(db, ev, 'NAOEXISTE'), 'Ingresso inválido para este evento');
  // 1b. código de outro evento
  seedTicket(db, { eventId: other.id, code: 'ABCDEFGH', status: 'confirmed' });
  assert.equal(checkIn(db, ev, 'ABCDEFGH'), 'Ingresso inválido para este evento');

  // 2. evento cancelado (código válido deste evento) — testado antes do status do ingresso
  seedTicket(db, { eventId: ev.id, code: 'CANCELL1', status: 'confirmed' });
  publishEvent(db, ev.id);
  cancelEvent(db, ev.id);
  assert.equal(checkIn(db, getEvent(db, ev.id), 'CANCELL1'), 'Evento cancelado');

  const pub = createEvent(db, { organizerId: orgA, name: 'Pub', startsAt: future(), location: 'Bar', capacity: 10, priceCents: 1000 });
  publishEvent(db, pub.id);

  // 3. não confirmado (pending)
  seedTicket(db, { eventId: pub.id, code: 'PENDING1', status: 'pending' });
  assert.equal(checkIn(db, pub, 'PENDING1'), 'Ingresso não confirmado');

  // 4. já utilizado (confirmed + checked_in)
  seedTicket(db, { eventId: pub.id, code: 'USED0001', status: 'confirmed', checkedIn: 1 });
  assert.equal(checkIn(db, pub, 'USED0001'), 'Ingresso já utilizado');

  // 5. liberada
  seedTicket(db, { eventId: pub.id, code: 'OK000001', status: 'confirmed' });
  assert.equal(checkIn(db, pub, 'OK000001'), 'Entrada liberada');
  assert.equal(getTicketByCode(db, 'OK000001').checked_in, 1);
  db.close();
});

test('F6-C5b: rota de check-in renderiza a mensagem e marca checked_in', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const cookie = await loginOrganizer(app, 0);
  const orgA = organizerId(db, 0);
  const ev = createEvent(db, { organizerId: orgA, name: 'Show', startsAt: future(), location: 'Bar', capacity: 10, priceCents: 1000 });
  publishEvent(db, ev.id);
  seedTicket(db, { eventId: ev.id, code: 'OK000001', status: 'confirmed' });

  const res = await app.inject({
    method: 'POST',
    url: `/organizador/eventos/${ev.id}/checkin`,
    ...form({ code: 'OK000001' }),
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
  });
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /Entrada liberada/);
  assert.equal(getTicketByCode(db, 'OK000001').checked_in, 1);

  const again = await app.inject({
    method: 'POST',
    url: `/organizador/eventos/${ev.id}/checkin`,
    ...form({ code: 'OK000001' }),
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
  });
  assert.match(again.body, /Ingresso já utilizado/);
  await app.close();
});

test('F6-C6: painel soma os números a partir dos status (F6→F2)', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const cookie = await loginOrganizer(app, 0);
  const orgA = organizerId(db, 0);
  const ev = createEvent(db, { organizerId: orgA, name: 'Show', startsAt: future(), location: 'Bar', capacity: 10, priceCents: 5000 });
  publishEvent(db, ev.id);

  seedTicket(db, { eventId: ev.id, code: 'CONF00001', status: 'confirmed', priceCents: 1000 });
  seedTicket(db, { eventId: ev.id, code: 'CONF00002', status: 'confirmed', checkedIn: 1, priceCents: 2000 });
  seedTicket(db, { eventId: ev.id, code: 'PEND00001', status: 'pending', priceCents: 1500 });
  seedTicket(db, { eventId: ev.id, code: 'REFD00001', status: 'refunded', priceCents: 1000 });
  seedTicket(db, { eventId: ev.id, code: 'DECL00001', status: 'declined', priceCents: 1000 });

  const p = panel(db, ev.id);
  assert.equal(p.confirmed, 2);
  assert.equal(p.pending, 1);
  assert.equal(p.checked_in, 1);
  assert.equal(p.refunded, 1);
  assert.equal(p.revenue_cents, 3000); // snapshot (1000+2000), não 2 × preço atual 5000
  assert.equal(availableSeats(db, ev.id), 7); // 10 − (pending+confirmed = 3)

  const res = await app.inject({ method: 'GET', url: `/organizador/eventos/${ev.id}`, headers: { cookie } });
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /Confirmados: 2/);
  assert.match(res.body, /Pendentes: 1/);
  assert.match(res.body, /Check-ins: 1/);
  assert.match(res.body, /Vagas disponíveis: 7/);
  assert.match(res.body, /Estornados: 1/);
  assert.match(res.body, /Receita: R\$ 30\.00/);
  await app.close();
});

test('F6-C7: página de gestão de evento cancelado não permite editar e mantém o painel', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const cookie = await loginOrganizer(app, 0);
  const orgA = organizerId(db, 0);
  const ev = createEvent(db, { organizerId: orgA, name: 'Cancela', startsAt: future(), location: 'Bar', capacity: 10, priceCents: 1000 });
  publishEvent(db, ev.id);
  cancelEvent(db, ev.id);

  const res = await app.inject({ method: 'GET', url: `/organizador/eventos/${ev.id}`, headers: { cookie } });
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /Evento cancelado/);
  assert.doesNotMatch(res.body, /name="name"/); // sem formulário de edição
  assert.doesNotMatch(res.body, /\/publicar/);
  assert.doesNotMatch(res.body, /\/cancelar/);
  assert.match(res.body, /Painel/);
  await app.close();
});

test('F6-C8: isolamento — segundo organizador, participante e visitante não veem/operam evento alheio', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const orgA = organizerId(db, 0);
  const ev = createEvent(db, { organizerId: orgA, name: 'Privado do A', startsAt: future(), location: 'Bar', capacity: 10, priceCents: 1000 });

  // segundo organizador (B): GET direto → 404, sem dados
  const cookieB = await loginOrganizer(app, 1);
  const bGet = await app.inject({ method: 'GET', url: `/organizador/eventos/${ev.id}`, headers: { cookie: cookieB } });
  assert.equal(bGet.statusCode, 404);
  assert.doesNotMatch(bGet.body, /Privado do A/);

  // B não publica o evento de A
  const bPub = await app.inject({ method: 'POST', url: `/organizador/eventos/${ev.id}/publicar`, headers: { cookie: cookieB } });
  assert.equal(bPub.statusCode, 404);
  assert.equal(getEvent(db, ev.id).status, 'draft');

  // B não vê o evento de A na própria lista
  const bDash = await app.inject({ method: 'GET', url: '/organizador', headers: { cookie: cookieB } });
  assert.doesNotMatch(bDash.body, /Privado do A/);

  // participante → redirect /login
  const cookieP = await loginParticipant(app);
  const pRes = await app.inject({ method: 'GET', url: `/organizador/eventos/${ev.id}`, headers: { cookie: cookieP } });
  assert.equal(pRes.statusCode, 302);
  assert.equal(pRes.headers.location, '/login');

  // visitante → redirect /login
  const vRes = await app.inject({ method: 'GET', url: '/organizador' });
  assert.equal(vRes.statusCode, 302);
  assert.equal(vRes.headers.location, '/login');

  await app.close();
});
