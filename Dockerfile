# Build stage
FROM node:24.18.0-alpine@sha256:a0b9bf06e4e6193cf7a0f58816cc935ff8c2a908f81e6f1a95432d679c54fbfd AS builder

WORKDIR /app

# Update Alpine packages to get latest security fixes
RUN apk upgrade --no-cache

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Accept build arguments
ARG VITE_API_URL
ARG VITE_AUTH_URL
ARG VITE_FILES_API_URL
ARG VITE_MESSAGING_API_URL

# Build for production
RUN npm run build

# Production stage
FROM nginx:1.31.10-alpine@sha256:7fc0fb4af7bf006aeb31aea88069976060f8f0a0a86b667126742cc17f4e31ae

# Security update - CACHE_BUST is set by CI to force a fresh apk upgrade
ARG CACHE_BUST
# Update Alpine packages including libpng security fixes (CVE-2025-65018, CVE-2025-64720)
RUN apk upgrade --no-cache

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# USER nginx must write the cache, log and pid paths
RUN chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD ["wget", "--no-verbose", "--tries=1", "--spider", "http://127.0.0.1:8080/"]

USER nginx

CMD ["nginx", "-g", "daemon off;"]
