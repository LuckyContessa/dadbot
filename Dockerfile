FROM denoland/deno:latest as base
RUN apt-get update \
    && apt-get install -y make sqlite3 python3

WORKDIR /app
COPY common/deno.jsonc common/

# Bot
FROM base as bot
WORKDIR /app/bot
COPY bot/deno.jsonc bot/deno.lock bot/package.json ./
RUN deno ci --prod --skip-types

COPY bot .
COPY common ../common
CMD ["deno", "task", "start"]

# Dashboard
FROM base as build
WORKDIR /app/dashboard
COPY dashboard/package.json dashboard/deno.lock ./
RUN deno ci --prod --skip-types

COPY dashboard .
COPY common ../common
RUN deno task build

FROM caddy as dashboard
COPY --from=build /app/dashboard/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
