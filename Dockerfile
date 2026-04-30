# --- Build Stage ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# If there's a build step (e.g. TypeScript), run it here
# RUN npm run build

# --- Production Stage ---
FROM node:20-alpine

LABEL maintainer="BioLoop Team"
LABEL version="1.0.0"

ENV NODE_ENV=production
WORKDIR /app

# Create non-root user for security
RUN addgroup -S bioloop && adduser -S bioloop -G bioloop

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app ./

# Change ownership
RUN chown -R bioloop:bioloop /app

USER bioloop

EXPOSE 1414

HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --quiet --tries=1 --spider http://localhost:1414/health || exit 1

CMD ["npm", "start"]
