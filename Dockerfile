# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS builder
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm fetch --frozen-lockfile
COPY . .
RUN pnpm install --offline --frozen-lockfile

ARG NEXT_PUBLIC_URL=https://bayesian-labs.com
ARG NEXT_PUBLIC_SAAS_NAME="Bayesian Labs"
ARG NEXT_PUBLIC_THEME=bayesian
ARG NEXT_PUBLIC_THEME_TYPE=dark
ARG NEXT_PUBLIC_IMAGE_STORAGE=cloudflare_r2
ARG NEXT_PUBLIC_R2_PUBLIC_URL=""
ARG NEXT_PUBLIC_GOOGLE_ANALYTICS_MEASUREMENT_ID=""
ARG GOOGLE_ANALYTICS_MEASUREMENT_ID=""
ENV NEXT_PUBLIC_URL=$NEXT_PUBLIC_URL \
    NEXT_PUBLIC_SAAS_NAME=$NEXT_PUBLIC_SAAS_NAME \
    NEXT_PUBLIC_THEME=$NEXT_PUBLIC_THEME \
    NEXT_PUBLIC_THEME_TYPE=$NEXT_PUBLIC_THEME_TYPE \
    NEXT_PUBLIC_IMAGE_STORAGE=$NEXT_PUBLIC_IMAGE_STORAGE \
    NEXT_PUBLIC_R2_PUBLIC_URL=$NEXT_PUBLIC_R2_PUBLIC_URL \
    NEXT_PUBLIC_GOOGLE_ANALYTICS_MEASUREMENT_ID=$NEXT_PUBLIC_GOOGLE_ANALYTICS_MEASUREMENT_ID \
    GOOGLE_ANALYTICS_MEASUREMENT_ID=$GOOGLE_ANALYTICS_MEASUREMENT_ID

# Prisma initializes while Next.js loads route modules during the build.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build \
    NEXT_OUTPUT_STANDALONE=1 \
    pnpm --filter web build

FROM base AS runner
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3020
COPY --from=builder --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=builder --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=node:node /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3020
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/api/healthcheck').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "apps/web/server.js"]
