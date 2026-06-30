from sqlalchemy import create_engine, text, inspect
from sqlalchemy.exc import SQLAlchemyError
from typing import Any


def get_engine(connection_string: str):
    return create_engine(connection_string, pool_pre_ping=True)


def extract_schema(connection_string: str) -> dict[str, list[dict]]:
    """Return {table_name: [{name, type, nullable, primary_key}]} for all user tables."""
    engine = get_engine(connection_string)
    inspector = inspect(engine)
    schema: dict[str, list[dict]] = {}
    for table in inspector.get_table_names():
        cols = []
        for col in inspector.get_columns(table):
            cols.append({
                "name": col["name"],
                "type": str(col["type"]),
                "nullable": col.get("nullable", True),
                "primary_key": col["name"] in [
                    pk for pk in inspector.get_pk_constraint(table).get("constrained_columns", [])
                ],
            })
        schema[table] = cols
    engine.dispose()
    return schema


def run_query(connection_string: str, sql: str) -> tuple[list[str], list[list[Any]]]:
    """Execute sql and return (columns, rows). Raises on error."""
    engine = get_engine(connection_string)
    try:
        with engine.connect() as conn:
            result = conn.execute(text(sql))
            columns = list(result.keys())
            rows = [list(r) for r in result.fetchall()]
            return columns, rows
    finally:
        engine.dispose()
