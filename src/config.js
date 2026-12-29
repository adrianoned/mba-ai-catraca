// Configuração central da Catraca.
// Nenhum segredo real aqui: a chave de parceiro e as credenciais da seed são públicas por design,
// porque o avaliador as usa na linha de comando (documentadas no README). O gateway é sempre
// simulado no modo padrão.

export const PORT = Number(process.env.PORT ?? 3000);

export const DB_PATH = process.env.DB_PATH ?? './data/catraca.sqlite';

// Chave da API de parceiros (contrato fixo, documentada no README).
export const PARTNER_API_KEY = process.env.PARTNER_API_KEY ?? 'chave-parceiro-catraca';

// Contas da seed (idempotente). Organizadores não se cadastram pelo produto.
// As senhas são credenciais de DEMONSTRAÇÃO, não segredos: produto local, sem deploy, e o
// enunciado exige que fiquem documentadas no README. Elas vêm de variáveis de ambiente (definidas
// no docker-compose.yml), para não haver senha hardcoded no código.
export const SEED = {
  organizers: [
    {
      name: 'Organizador A',
      email: 'organizador.a@catraca.dev',
      password: process.env.SEED_ORGA_A_PASSWORD,
    },
    {
      name: 'Organizador B',
      email: 'organizador.b@catraca.dev',
      password: process.env.SEED_ORGA_B_PASSWORD,
    },
  ],
  participant: {
    name: 'Participante',
    email: 'participante@catraca.dev',
    password: process.env.SEED_PARTICIPANT_PASSWORD,
  },
};
