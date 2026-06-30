# N2SQL — Natural Language Analytics Platform

Query any PostgreSQL or MySQL database in plain English, raw SQL, or both. Every result ships with a confidence score, automatic chart detection, and a semantic validator that catches wrong answers before you see them.

---

## What makes this different

Most NLP-to-SQL tools generate SQL and return results — silently wrong results. N2SQL adds two layers that don't exist in any current production tool:

**Pre-SQL ambiguity detection**
Before generating SQL, the system scores your query 0–1 against the live schema. If the score crosses the threshold, it surfaces the top interpretations and asks you to pick — instead of guessing.

**Post-execution semantic validation**
After the query runs, a second LLM pass checks whether the results make sense: negative revenue, empty results when data should exist, wrong aggregation columns. Every result gets a confidence badge (high / medium / low) with a plain-English explanation.

These two layers directly address what the 2026 enterprise NLP-to-SQL literature identifies as the hardest unsolved problem: *wrong answers that look right.*

---

## Features

| Feature | Description |
|---|---|
| **AI Query** | Ask questions in plain English — SQL is generated, executed, and validated automatically |
| **SQL Editor** | Raw SQL mode with syntax highlighting, `⌘ Enter` to run, Tab to indent, execution time display |
| **Schema Explorer** | Live sidebar showing all tables and columns fetched from your database on connect |
| **Table Preview** | Click any table in the sidebar to see the top 5 rows instantly |
| **Auto Charts** | Results automatically rendered as bar, line, area, or pie charts based on data shape |
| **Ambiguity Resolver** | Detects vague queries and shows clickable interpretations before generating SQL |
| **Confidence Signal** | Every AI result has a 0–100% trust score with issues listed |
| **Multi-turn context** | Follow-up questions maintain prior filters and context across a session |
| **Database picker** | Switch between named databases from the header — pre-loaded with 4 Docker datasets |
| **Multi-model** | Defaults to local Ollama (free, private) — switch to Claude, GPT-4o, or Gemini with your own key |
| **CSV export** | Download any result as CSV from both AI and SQL modes |

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 · TypeScript · Tailwind CSS · Recharts |
| Backend | FastAPI · Python 3.12 · SQLAlchemy |
| Default LLM | Ollama (local, open-source — no API key, no data leaves your machine) |
| Optional LLMs | Claude (Anthropic) · GPT-4o (OpenAI) · Gemini (Google) |
| Databases | PostgreSQL · MySQL |
| Sample data | Docker — 4 real-world datasets pre-seeded |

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

Builds a custom PostgreSQL image and seeds 4 real-world databases on first run (~2 min). Subsequent starts are instant.

| Database | Connection string | Dataset |
|---|---|---|
| `analytics` | `postgresql://n2sql:n2sql123@localhost:5432/analytics` | E-commerce — customers, orders, products, order items |
| `pagila` | `postgresql://n2sql:n2sql123@localhost:5432/pagila` | DVD rental store — 1,000 films, rental history, payments |
| `northwind` | `postgresql://n2sql:n2sql123@localhost:5432/northwind` | Classic business — 830 orders, employees, suppliers |
| `chinook` | `postgresql://n2sql:n2sql123@localhost:5432/chinook` | Music store — 3,503 tracks, artists, albums, invoices |

### 2. Pull an Ollama model

```bash
ollama pull llama3.1:8b
```

Any model works. For better SQL accuracy: `ollama pull sqlcoder` or `ollama pull mistral`.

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

### Database picker
Click the database name in the top-left. A dropdown shows all registered databases — the 4 Docker datasets are pre-loaded on first launch. Use **Add database** to connect your own (name + connection string). Selection persists in localStorage.

### Schema explorer
The left sidebar fetches and displays all tables and columns the moment you select a database. Click any **table name** to preview its top 5 rows in the main panel. Click the arrow to expand columns with types and primary key indicators.

### AI Query mode
Type a question in plain English and press **Enter**.

The system runs three passes:
1. **Ambiguity check** — scores your query against the schema. If ambiguous, shows interpretations to click.
2. **SQL generation** — produces a single SELECT statement using your session history for context.
3. **Validation** — semantic check on the result. Issues and confidence shown above the data.

Previous queries in a session are kept as context — follow-ups like *"break that down by region"* or *"same for 2023"* work correctly.

### SQL Editor mode
Click the **SQL Editor** tab. Write raw SQL with full control:
- `⌘ Enter` (or `Ctrl+Enter`) to run
- `Tab` inserts 2 spaces
- Execution time shown in ms
- Enforces SELECT only — writes are blocked at the backend

### Visualizations
Both AI Query and SQL Editor results automatically detect the best chart type:

| Data shape | Chart |
|---|---|
| Date/time column + numeric | Line chart (≤25 rows) or Area chart |
| Category + 1 numeric, ≤8 rows | Donut / Pie chart |
| Category + numeric | Bar chart (grouped if multiple numerics) |
| Everything else | Table only |

Toggle between **Chart** and **Table** views at any time. Export as CSV with one click.

### Model selector
Click the model button in the top-right. Ollama is selected by default — no key needed. To use a cloud model:
1. Paste your API key in the password field next to the provider
2. Click **Use**
3. Pick a specific model from the dropdown

API keys are stored only in your browser (localStorage) and sent only to the provider's own API.

---

## Architecture

```
frontend/
  app/
    page.tsx                    # Main layout — mode tabs, state orchestration
    components/
      Sidebar.tsx               # Schema explorer + query history
      DatabaseSelector.tsx      # Named DB picker (localStorage)
      ModelSelector.tsx         # Provider switcher + API key inputs
      EmptyState.tsx            # Example queries per database
      AmbiguityResolver.tsx     # Pre-SQL clarification UI
      ConfidenceSignal.tsx      # Post-execution trust badge + progress bar
      ResultsTable.tsx          # SQL block + Chart/Table toggle + CSV
      ChartView.tsx             # Recharts — bar / line / area / pie
      SqlEditor.tsx             # Raw SQL editor with results + chart
    lib/
      api.ts                    # Backend API calls
      types.ts                  # Shared TypeScript types
      databases.ts              # localStorage database registry
      chartUtils.ts             # Chart type detection + data transform

backend/
  main.py                       # FastAPI — /schema /ambiguity /query /run-sql /preview
  providers/
    base.py                     # LLMProvider abstract class
    ollama.py                   # Ollama (local, default: llama3.1:8b)
    anthropic.py                # Claude
    openai_provider.py          # GPT-4o
    gemini.py                   # Gemini
  services/
    ambiguity.py                # Pre-SQL ambiguity scoring (0–1)
    nl2sql.py                   # SQL generation (single + multi-turn)
    validator.py                # Post-execution semantic validation
  db/
    connector.py                # Schema extraction + safe query execution

db/
  Dockerfile                    # Custom postgres:16 with all datasets baked in
  init/
    00_create_databases.sh      # Creates pagila, northwind, chinook databases
    01_analytics.sql            # E-commerce seed data
    02_load_datasets.sh         # Loads Pagila, Northwind, Chinook from /datasets
```

---

## API reference

### `POST /schema`
Returns all tables and columns for a connection string.

### `POST /ambiguity`
Scores a natural language query for ambiguity against the schema (0–1).

### `POST /query`
Full AI pipeline: generates SQL → executes → validates. Supports clarification hints and session history.

### `POST /run-sql`
Executes raw SQL directly. SELECT only.

### `POST /preview`
Returns the first 5 rows of a named table.

---

## Stopping everything

```bash
# Stop databases (keeps data)
docker compose down

# Stop databases and delete all data
docker compose down -v

# Kill backend
kill $(lsof -ti:8000)

# Kill frontend
kill $(lsof -ti:3000)
```
