#!/bin/bash
set -e

echo "Starting N2SQL..."

# Backend
cd backend
if [ ! -d ".venv" ]; then
  python3 -m venv .venv
  source .venv/bin/activate
  pip install -r requirements.txt
else
  source .venv/bin/activate
fi

uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
echo "Backend running (PID $BACKEND_PID) at http://localhost:8000"

# Frontend
cd ../frontend
npm run dev &
FRONTEND_PID=$!
echo "Frontend running (PID $FRONTEND_PID) at http://localhost:3000"

echo ""
echo "N2SQL ready at http://localhost:3000"
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
