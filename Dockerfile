# Multi-stage Dockerfile for Austen Supervisão
# 1. Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Ensure full dependency installation during build stage
ENV NODE_ENV=development

# Copy package manifests and install deterministically
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source (protected by .dockerignore)
COPY . .

# Build Vite frontend and bundled Express server
RUN npm run build

# Prune development dependencies before copying to runtime image
RUN npm prune --omit=dev

# 2. Production runtime stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy production artifacts and dependencies with non-root ownership
COPY --from=builder --chown=node:node /app/package.json ./
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist

USER node

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "dist/server.cjs"]
