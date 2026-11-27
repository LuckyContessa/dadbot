FROM oven/bun:1 as base
RUN apt-get update \
    && apt-get install -y make sqlite3 python3

WORKDIR /app

# Bot
FROM base as bot
WORKDIR /app/bot
COPY bot/bun.lock bot/package.json ./
RUN bun install --frozen-lockfile --production

COPY bot .
COPY common ../common
CMD ["bun", "start"]

# Dashboard
FROM oven/bun:1 as build
WORKDIR /app/dashboard
COPY dashboard/package.json dashboard/bun.lock ./
RUN bun install --frozen-lockfile --production

COPY dashboard .
COPY common ../common
RUN bun run build

FROM caddy as dashboard
COPY --from=build /app/dashboard/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
