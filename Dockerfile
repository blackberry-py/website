# syntax=docker/dockerfile:1

# ---- Build stage: Astro renders every page to static files in /app/dist ----
FROM node:22-alpine AS build
WORKDIR /app

# PUBLIC_* values are baked into the HTML at build time (the site is static),
# so they're build args, not runtime env vars. Changing one means rebuilding.
ARG PUBLIC_APPLY_ENDPOINT=""
ARG PUBLIC_CONTACT_ENDPOINT=""
ARG PUBLIC_SPONSOR_ENDPOINT=""
ARG PUBLIC_FUND_CHECKOUT_URL=""
# Production GTM container. Override with --build-arg PUBLIC_GTM_ID= to build without it.
ARG PUBLIC_GTM_ID="GTM-K63G7BCF"
ARG PUBLIC_GA_MEASUREMENT_ID=""
ENV PUBLIC_APPLY_ENDPOINT=$PUBLIC_APPLY_ENDPOINT \
    PUBLIC_CONTACT_ENDPOINT=$PUBLIC_CONTACT_ENDPOINT \
    PUBLIC_SPONSOR_ENDPOINT=$PUBLIC_SPONSOR_ENDPOINT \
    PUBLIC_FUND_CHECKOUT_URL=$PUBLIC_FUND_CHECKOUT_URL \
    PUBLIC_GTM_ID=$PUBLIC_GTM_ID \
    PUBLIC_GA_MEASUREMENT_ID=$PUBLIC_GA_MEASUREMENT_ID \
    ASTRO_TELEMETRY_DISABLED=1

# Install deps first so this layer is cached until package*.json changes.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# ---- Runtime stage: unprivileged nginx serving the static files ----
# Runs as a non-root user and listens on 8080. Traefik terminates TLS in front.
FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
