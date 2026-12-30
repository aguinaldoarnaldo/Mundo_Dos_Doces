# ==============================================================================
# MIMO GOURMET — Dockerfile (Produção)
# ==============================================================================
FROM node:22-alpine AS base
WORKDIR /app

# Instala dependências necessárias para Prisma/OpenSSL em Alpine
RUN apk add --no-cache openssl libc6-compat

FROM base AS deps
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/next.config.ts ./next.config.ts

RUN mkdir -p /app/uploads

EXPOSE 3000

# Aplica migrações pendentes antes de arrancar o servidor
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]
