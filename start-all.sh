#!/usr/bin/env bash
# HARNESS: starts every AWS Strands (TypeScript) + Angular server on its harness ports (QA-RULES §4: never 3000/8000).
#   8251 Strands agent server (backend/main.ts: the Strands TypeScript agent from the React quickstart, since the
#        Angular quickstart gives none, FINDINGS.md #1; doc: 8000). AG-UI endpoints at / (quickstart agent)
#        and /subagents (Sub-agents page), GET /ping for health.
#   8250 Copilot Runtime (frontend/server.ts; doc: 8200), /threads (Intelligence), /voice and /auth mounts
#   4250 ng serve (doc: 4200)
#   4251 ng serve for frontend-headless/ (Headless UI page only: its verbatim code fails to compile with
#        today's packages, FINDINGS.md #14, so it runs apart and the other pages still build)
# Keys: backend/.env (OPENAI_API_KEY), frontend/.env.intelligence (CPK_INTELLIGENCE_API_KEY); see .env.example.
cd "$(dirname "$0")"
mkdir -p logs

# CHANGED: the doc runs `npx tsx main.ts` after `export OPENAI_API_KEY=...`; here the key comes from backend/.env.
(cd backend && npx tsx --env-file=.env main.ts > ../logs/backend-8251.log 2>&1) &
echo "waiting for the agent server on :8251 ..."
for _ in $(seq 1 90); do
  curl -sf http://localhost:8251/ping > /dev/null 2>&1 && break
  sleep 2
done

(cd frontend && npx tsx server.ts > ../logs/runtime-8250.log 2>&1) &
(cd frontend && npm start > ../logs/angular-4250.log 2>&1) &
(cd frontend-headless && npm start > ../logs/angular-headless-4251.log 2>&1) &  # HARNESS: isolated Headless UI app
wait
