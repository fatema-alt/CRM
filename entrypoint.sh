#!/bin/sh
set -e

echo "Waiting for database to be ready..."
sleep 2

echo "Pushing Prisma schema to database..."
npx prisma db push --accept-data-loss

echo "Seeding initial data if needed..."
node prisma/seed.js || true

echo "Starting Next.js Server..."
exec node server.js
