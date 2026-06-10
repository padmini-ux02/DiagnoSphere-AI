# Stage 1: Build dependencies and assets
FROM node:18-alpine AS builder

WORKDIR /app

# Copy dependency configurations
COPY package.json ./
RUN npm install

# Copy source code and build production server
COPY . .
RUN npm run build

# Stage 2: Serve Next.js in production runner
FROM node:18-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Copy built assets
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/tailwind.config.js ./
COPY --from=builder /app/postcss.config.js ./

EXPOSE 3000

CMD ["npm", "run", "start"]
