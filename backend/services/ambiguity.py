import json
import re
from providers.base import LLMProvider

AMBIGUITY_SYSTEM = """You are a SQL assistant pre-processor. Your job is to detect whether a natural language
query is ambiguous given a database schema — meaning it could map to multiple valid SQL interpretations.

Respond ONLY with valid JSON in this exact shape:
{
  "ambiguous": true | false,
  "score": 0.0-1.0,
  "interpretations": [
    {"label": "short description", "hint": "which columns/tables this maps to"}
  ],
  "clarifying_question": "question to ask the user if ambiguous, else null"
}

Rules:
- score 0.0 = completely clear, 1.0 = highly ambiguous
- If score < 0.35, set ambiguous=false and return empty interpretations
- Return at most 3 interpretations
- Be concise"""


def _schema_summary(schema: dict) -> str:
    lines = []
    for table, cols in schema.items():
        col_str = ", ".join(f"{c['name']} ({c['type']})" for c in cols)
        lines.append(f"  {table}: {col_str}")
    return "\n".join(lines)


async def check_ambiguity(
    query: str,
    schema: dict,
    provider: LLMProvider,
) -> dict:
    schema_text = _schema_summary(schema)
    user_prompt = f"""Database schema:
{schema_text}

User query: "{query}"

Analyze ambiguity and respond with JSON."""

    raw = await provider.complete(AMBIGUITY_SYSTEM, user_prompt)

    # Extract JSON even if model wraps it in markdown
    match = re.search(r"\{.*\}", raw, re.DOTALL)
    if not match:
        return {"ambiguous": False, "score": 0.0, "interpretations": [], "clarifying_question": None}
    try:
        return json.loads(match.group())
    except json.JSONDecodeError:
        return {"ambiguous": False, "score": 0.0, "interpretations": [], "clarifying_question": None}
