FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json tsconfig.json ./
RUN npm install

COPY src ./src
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3100
ENV MCP_TRANSPORT=http

COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY README.md SKILL.md LICENSE ./
COPY skills ./skills

EXPOSE 3100
CMD ["node", "dist/index.js", "--http"]
