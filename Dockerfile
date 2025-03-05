FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/package.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/next.config.ts ./next.config.ts
RUN npm install --production
RUN npm install -g pm2
ENV NODE_ENV=production
ENV PORT=3000
CMD ["pm2-runtime", "start", "node_modules/next/dist/bin/next", "--", "start"]
