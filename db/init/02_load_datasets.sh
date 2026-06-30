#!/bin/bash
set -e

echo "Loading Pagila (DVD rental)..."
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname=pagila \
  -f /datasets/pagila-schema.sql
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname=pagila \
  -f /datasets/pagila-data.sql
echo "Pagila loaded."

echo "Loading Northwind (business/orders)..."
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname=northwind \
  -f /datasets/northwind.sql
echo "Northwind loaded."

echo "Loading Chinook (music store)..."
# Chinook SQL includes DROP/CREATE DATABASE and \connect — strip them before loading
grep -vE '^\s*(DROP DATABASE|CREATE DATABASE|\\\\connect)' /datasets/chinook.sql | \
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname=chinook
echo "Chinook loaded."

echo "All datasets ready."
