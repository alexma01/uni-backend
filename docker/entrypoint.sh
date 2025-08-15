#!/bin/sh
set -e

echo "⏳ Waiting for DB..."
until nc -z -v -w30 $DB_HOST 5432
do
  sleep 1
done

pnpm exec prisma migrate deploy
pnpm exec prisma db seed

pnpm run start:prod
