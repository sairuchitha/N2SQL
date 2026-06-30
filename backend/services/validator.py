import json
import re
from providers.base import LLMProvider

VALIDATOR_SYSTEM = """You are a data quality validator. Given a natural language query, the SQL that was run,
and a sample of the results, determine if the results semantically make sense.

Respond ONLY with valid JSON in this exact shape:
{
  "valid": true | false,
  "confidence": 0.0-1.0,
  "issues": ["list of specific problems found, empty if none"],
  "explanation": "one sentence summary"
}

Check for:
- Negative values where only positives make sense (revenue, counts, ages)
- Empty results when data is likely to exist
- Suspiciously round numbers that may indicate wrong aggregation
- Column mismatch between what was asked and what was returned
- Date/range logic errors"""


async def validate_result(
    query: str,
    sql: str,
    columns: list[str],
    rows: list[list],
    provider: LLMProvider,
) -> dict:
    sample = rows[:5]
    sample_text = "\n".join(str(r) for r in sample)
    row_count = len(rows)

    user_prompt = f"""User asked: "{query}"

SQL executed:
{sql}

Result columns: {columns}
Row count: {row_count}
Sample rows (up to 5):
{sample_text}

Validate this result and respond with JSON."""

    raw = await provider.complete(VALIDATOR_SYSTEM, user_prompt)

    match = re.search(r"\{.*\}", raw, re.DOTALL)
    if not match:
        return {"valid": True, "confidence": 0.5, "issues": [], "explanation": "Could not validate"}
    try:
        return json.loads(match.group())
    except json.JSONDecodeError:
        return {"valid": True, "confidence": 0.5, "issues": [], "explanation": "Could not validate"}
