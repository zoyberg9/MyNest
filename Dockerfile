# ---------- Stage 1: build ----------
FROM node:24-alpine AS build

WORKDIR /app

# bcrypt is a native module — it needs to compile C++ code at install time.
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci

# Prisma needs schema + config present BEFORE generating the client.
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npx prisma generate

COPY . .
RUN npm run build
# `nest build` -> emits compiled JS into ./dist

# ---------- Stage 2: production ----------
FROM node:24-alpine AS production

ENV NODE_ENV=production
ENV PORT=4001

WORKDIR /app

RUN apk add --no-cache python3 make g++

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# npm ci above installs the base @prisma/client package, but WITHOUT the
# generated model code (User, Article, etc.) — that only exists where
# `prisma generate` actually ran, in the build stage. So we overwrite it
# with the already-generated version instead of regenerating here.
COPY --from=build /app/node_modules/@prisma/client ./node_modules/@prisma/client

COPY --from=build /app/dist ./dist

RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 4001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:4001/ || exit 1

CMD ["node", "dist/src/main"]