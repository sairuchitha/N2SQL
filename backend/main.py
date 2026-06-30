from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any

from providers import OllamaProvider, AnthropicProvider, OpenAIProvider, GeminiProvider
from providers.base import LLMProvider
from db.connector import extract_schema, run_query
from services.ambiguity import check_ambiguity
from services.nl2sql import generate_sql
from services.validator import validate_result

app = FastAPI(title="N2SQL API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response models ─────────────────────────────────────────────────

class ProviderConfig(BaseModel):
    type: str = "ollama"          # ollama | anthropic | openai | gemini
    api_key: str | None = None
    model: str | None = None


class SchemaRequest(BaseModel):
    connection_string: str


class QueryRequest(BaseModel):
    query: str
    connection_string: str
    provider: ProviderConfig
    clarification: str | None = None
    history: list[dict] | None = None


class AmbiguityRequest(BaseModel):
    query: str
    connection_string: str
    provider: ProviderConfig


class RunSqlRequest(BaseModel):
    sql: str
    connection_string: str


class PreviewRequest(BaseModel):
    table: str
    connection_string: str


# ── Provider factory ──────────────────────────────────────────────────────────

def build_provider(cfg: ProviderConfig) -> LLMProvider:
    match cfg.type:
        case "anthropic":
            if not cfg.api_key:
                raise HTTPException(400, "Anthropic API key required")
            return AnthropicProvider(cfg.api_key, cfg.model or "claude-sonnet-4-6")
        case "openai":
            if not cfg.api_key:
                raise HTTPException(400, "OpenAI API key required")
            return OpenAIProvider(cfg.api_key, cfg.model or "gpt-4o")
        case "gemini":
            if not cfg.api_key:
                raise HTTPException(400, "Gemini API key required")
            return GeminiProvider(cfg.api_key, cfg.model or "gemini-1.5-pro")
        case _:
            return OllamaProvider(cfg.model or "llama3.1:8b")


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/schema")
async def get_schema(req: SchemaRequest):
    try:
        schema = extract_schema(req.connection_string)
        return {"schema": schema}
    except Exception as e:
        raise HTTPException(400, f"Could not connect to database: {e}")


@app.post("/ambiguity")
async def ambiguity_check(req: AmbiguityRequest):
    try:
        schema = extract_schema(req.connection_string)
        provider = build_provider(req.provider)
        result = await check_ambiguity(req.query, schema, provider)
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/query")
async def run_nl_query(req: QueryRequest):
    try:
        schema = extract_schema(req.connection_string)
        provider = build_provider(req.provider)

        sql = await generate_sql(
            req.query, schema, provider,
            clarification=req.clarification,
            history=req.history,
        )

        columns, rows = run_query(req.connection_string, sql)

        validation = await validate_result(req.query, sql, columns, rows, provider)

        return {
            "sql": sql,
            "columns": columns,
            "rows": rows,
            "row_count": len(rows),
            "validation": validation,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/run-sql")
async def run_sql(req: RunSqlRequest):
    """Execute raw SQL directly — no NL generation, no validation."""
    try:
        columns, rows = run_query(req.connection_string, req.sql)
        return {"columns": columns, "rows": rows, "row_count": len(rows)}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/preview")
async def preview_table(req: PreviewRequest):
    """Return the first 5 rows of a table."""
    try:
        # Quote identifier to handle mixed-case table names (e.g. Chinook)
        safe_table = req.table.replace('"', '')
        sql = f'SELECT * FROM "{safe_table}" LIMIT 5'
        columns, rows = run_query(req.connection_string, sql)
        return {"columns": columns, "rows": rows, "table": req.table}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))
