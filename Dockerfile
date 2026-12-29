FROM node:22-slim

WORKDIR /app

# Instala as dependências de produção (better-sqlite3 usa binário pré-compilado p/ glibc).
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copia o restante do código (inclui testes, que usam apenas node:test built-in).
COPY . .

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "src/index.js"]
