FROM node:24-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY prisma/schema.prisma ./prisma/
RUN ./node_modules/.bin/prisma generate

FROM deps AS migrate
COPY prisma/migrations ./prisma/migrations
COPY prisma/prisma.config.ts ./prisma/
USER node
CMD ["./node_modules/.bin/prisma","migrate","deploy","--config","prisma/prisma.config.ts"]

FROM deps AS build
COPY . .
ARG SITE_URL
ENV NEXT_PUBLIC_APP_URL=$SITE_URL
RUN test -n "$SITE_URL" && AUTH_SECRET="$(openssl rand -hex 32)" DATABASE_URL=postgresql://build@127.0.0.1:1/build npm run build

FROM base AS web
ENV NODE_ENV=production PORT=8080 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 8080
CMD ["node","server.js"]
