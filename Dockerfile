FROM node:20-alpine
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.13.1 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install

COPY . .
RUN pnpm exec prisma generate

CMD ["pnpm", "run", "dev"]
