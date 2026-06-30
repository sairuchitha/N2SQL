import re
from providers.base import LLMProvider

SQL_SYSTEM = """You are an expert SQL generator. Given a database schema and a natural language query,
generate a single, correct SQL SELECT statement.

Rules:
- Output ONLY the SQL query, no explanation, no markdown fences
- Use table and column names exactly as they appear in the schema
- Prefer explicit JOINs over implicit joins
- Always alias aggregation columns (e.g. COUNT(*) AS count)
- Never use DROP, DELETE, INSERT, UPDATE, ALTER, CREATE, TRUNCATE"""

HISTORY_SYSTEM = """You are an expert SQL generator with conversation memory. The user is refining
a previous query. Use the prior SQL and result context to correctly interpret follow-up questions.

Rules:
- Output ONLY the SQL query, no explanation, no markdown fences
- Maintain filters from prior queries unless explicitly changed
- Use table and column names exactly as they appear in the schema
- Never use DROP, DELETE, INSERT, UPDATE, ALTER, CREATE, TRUNCATE"""


def _schema_summary(schema: dict) -> str:
    lines = []
    for table, cols in schema.items():
        col_str = ", ".join(f"{c['name']} ({c['type']})" for c in cols)
        lines.append(f"  {table}: {col_str}")
    return "\n".join(lines)


def _clean_sql(raw: str) -> str:
    sql = re.sub(r"```sql\s*", "", raw, flags=re.IGNORECASE)
    sql = re.sub(r"```", "", sql)
    return sql.strip()


async def generate_sql(
    query: str,
    schema: dict,
    provider: LLMProvider,
    clarification: str | None = None,
    history: list[dict] | None = None,
) -> str:
    schema_text = _schema_summary(schema)

    if history:
        system = HISTORY_SYSTEM
        history_text = "\n".join(
            f"Q: {h['query']}\nSQL: {h['sql']}" for h in history[-3:]
        )
        user_prompt = f"""Database schema:
{schema_text}

Conversation history:
{history_text}

New query: "{query}"
{f'Clarification: {clarification}' if clarification else ''}

Generate SQL:"""
    else:
        system = SQL_SYSTEM
        user_prompt = f"""Database schema:
{schema_text}

Query: "{query}"
{f'Clarification: {clarification}' if clarification else ''}

Generate SQL:"""

    raw = await provider.complete(system, user_prompt)
    return _clean_sql(raw)
