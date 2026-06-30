FROM postgres:16-alpine

RUN apk add --no-cache curl

# Download real-world datasets at build time
RUN mkdir /datasets

# Pagila — DVD rental store (PostgreSQL's official sample DB)
RUN curl -fsSL "https://raw.githubusercontent.com/devrimgunduz/pagila/master/pagila-schema.sql" \
      -o /datasets/pagila-schema.sql && \
    curl -fsSL "https://raw.githubusercontent.com/devrimgunduz/pagila/master/pagila-data.sql" \
      -o /datasets/pagila-data.sql

# Northwind — classic Microsoft business dataset (customers, orders, suppliers, employees)
RUN curl -fsSL "https://raw.githubusercontent.com/pthom/northwind_psql/master/northwind.sql" \
      -o /datasets/northwind.sql

# Chinook — digital music store (artists, albums, tracks, invoices, playlists)
RUN curl -fsSL "https://raw.githubusercontent.com/lerocha/chinook-database/master/ChinookDatabase/DataSources/Chinook_PostgreSql.sql" \
      -o /datasets/chinook.sql

COPY init/ /docker-entrypoint-initdb.d/
