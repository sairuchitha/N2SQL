# N2SQL — Natural Language Analytics

Query any PostgreSQL or MySQL database in plain English. Ask a question, get SQL + results + a confidence score that tells you whether to trust the answer.

## What makes this different

Most NLP-to-SQL tools generate SQL and return results. They fail silently — the query runs, the chart loads, the number is wrong. N2SQL adds two layers that don't exist in existing tools:

**1. Pre-SQL ambiguity detection**
Before generating any SQL, the system scores how ambiguous your query is against the schema. If the score is above the threshold, it surfaces the top interpretations and asks you to pick one — instead of silently guessing.

**2. Post-execution semantic validation**
After the query runs, a second LLM pass checks whether the results make semantic sense: negative revenue, empty results when data should exist, aggregation column mismatches. Every result ships with a confidence score (high / medium / low) and a plain-English explanation.

Combined, this addresses the #1 enterprise complaint about NLP-to-SQL: *wrong answers that look right.*

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 + TypeScript + Tailwind CSS |
| Backend | FastAPI (Python 3.12) |
| Default LLM | Ollama (local, open-source — no API key needed) |
| Optional LLMs | Claude (Anthropic), GPT-4o (OpenAI), Gemini (Google) |
| Databases | PostgreSQL, MySQL (via SQLAlchemy) |
| Sample data | Docker — 4 real-world databases pre-loaded |

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Ollama](https://ollama.com/) with at least one model pulled
- Python 3.10+
- Node.js 18+

---

## Quick start

### 1. Start the databases

```bash
docker compose up -d
```

This builds a custom PostgreSQL image and seeds 4 real-world databases:

| Database | Connection string | Dataset |
|---|---|---|
| `analytics` | `postgresql://n2sql:n2sql123@localhost:5432/analytics` | E-commerce (customers, orders, products) |
| `pagila` | `postgresql://n2sql:n2sql123@localhost:5432/pagila` | DVD rental store — 1,000 films, rental history |
| `northwind` | `postgresql://n2sql:n2sql123@localhost:5432/northwind` | Classic business — 830 orders, employees, suppliers |
| `chinook` | `postgresql://n2sql:n2sql123@localhost:5432/chinook` | Music store — 3,503 tracks, artists, invoices |

First run pulls the Postgres image and downloads datasets (~2 min). Subsequent starts are instant.

### 2. Pull an Ollama model

```bash
ollama pull llama3.1
```

Any model works. For better SQL generation: `ollama pull sqlcoder` or `ollama pull mistral`.

### 3. Start the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**

---

## Using the app

### Selecting a database
The header has a database picker pre-loaded with all 4 Docker databases. Click to switch — history and context reset automatically so there's no cross-database confusion. Use **Add database** to connect your own.

### Choosing a model
Click the model selector (top-right). Ollama is selected by default — no key needed. To use Claude, GPT-4o, or Gemini:
1. Paste your API key in the password field next to that provider
2. Click **Use**
3. Select the specific model from the dropdown below

API keys are stored only in your browser (localStorage) and never sent to any server other than the provider's own API.

### Querying
Type a question in plain English and press Enter or **Run**.

The system runs two passes before showing results:
1. **Ambiguity check** — if the query maps to multiple schema interpretations, you'll be shown options to pick from
2. **SQL generation** — produces a single SELECT statement
3. **Execution** — runs against your database
4. **Validation** — checks whether the result makes semantic sense

Every result shows the generated SQL, a confidence badge (green / amber / red), and any issues found.

### Multi-turn queries
Previous queries in a session are kept as context. Follow-up questions like *"break that down by region"* or *"same thing but for 2023"* maintain the prior filters.

---

## Architecture

```
frontend/
  app/
    page.tsx                  # Main query interface
    components/
      DatabaseSelector.tsx    # Named database picker (localStorage)
      ModelSelector.tsx       # Provider switcher + API key inputs
      AmbiguityResolver.tsx   # Pre-SQL clarification UI
      ConfidenceSignal.tsx    # Post-execution trust badge
      ResultsTable.tsx        # SQL + results + CSV download
    lib/
      api.ts                  # Backend API calls
      types.ts                # Shared TypeScript types
      databases.ts            # localStorage database registry

backend/
  main.py                     # FastAPI app — /schema /ambiguity /query
  providers/
    base.py                   # LLMProvider abstract class
    ollama.py                 # Ollama (local)
    anthropic.py              # Claude
    openai_provider.py        # GPT-4o
    gemini.py                 # Gemini
  services/
    ambiguity.py              # Pre-SQL ambiguity scoring
    nl2sql.py                 # SQL generation (single + multi-turn)
    validator.py              # Post-execution semantic validation
  db/
    connector.py              # Schema extraction + safe query execution

db/
  Dockerfile                  # Custom postgres:16 image with datasets baked in
  init/
    00_create_databases.sh    # Creates pagila, northwind, chinook DBs
    01_analytics.sql          # E-commerce seed data
    02_load_datasets.sh       # Loads Pagila, Northwind, Chinook from /datasets
```

---

## API reference

### `POST /schema`
Returns all tables and columns for a given connection string.
```json
{ "connection_string": "postgresql://..." }
```

### `POST /ambiguity`
Scores a query against the schema for ambiguity.
```json
{ "query": "...", "connection_string": "...", "provider": { "type": "ollama" } }
```

### `POST /query`
Generates SQL, executes it, validates the result.
```json
{
  "query": "...",
  "connection_string": "...",
  "provider": { "type": "anthropic", "api_key": "sk-ant-...", "model": "claude-sonnet-4-6" },
  "clarification": "optional hint from ambiguity resolution",
  "history": [{ "query": "...", "sql": "..." }]
}
```

---

## Stopping everything

```bash
# Stop databases
docker compose down

# Kill backend
kill $(lsof -ti:8000)

# Kill frontend
kill $(lsof -ti:3000)
```

To also delete the database volume (all data):
```bash
docker compose down -v
```
