#!/bin/bash
set -e

echo "Creating extra databases: pagila, northwind, chinook..."

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE DATABASE pagila;
    CREATE DATABASE northwind;
    CREATE DATABASE chinook;
    -- Pagila references the 'postgres' role; alias it to our user
    DO \$\$ BEGIN
      IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'postgres') THEN
        CREATE ROLE postgres SUPERUSER LOGIN;
      END IF;
    END \$\$;
EOSQL

echo "Databases created."
