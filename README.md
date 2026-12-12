# AgentSphere – Simple Frontend + Backend CRUD Prototype

## Run locally
1. Install Node.js 18 or newer.
2. Extract the ZIP and open the `AgentSphere_Prototype` folder in VS Code.
3. In the VS Code terminal run:
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:3000

## Included modules
Dashboard, Tenants, AI Agents, Prompts, Tool Registry, Knowledge Base, Executions, Approvals, Usage & Limits, Billing.

## CRUD/API
- GET and POST `/api/[module]`
- GET, PUT and DELETE `/api/[module]/[id]`
- GET `/api/dashboard`

The frontend calls the Next.js API routes using `fetch`. Records can be added, listed, searched, edited and deleted.

## Important limitations
This is a simple functional prototype, similar in scope to a basic CRUD demo. It uses in-memory sample data, so changes reset when the development server restarts. It does not implement the full 15-assessment handbook: no PostgreSQL, Express server, FastAPI, Redis, real model provider, embeddings/vector retrieval, secure authentication/RBAC, production tenant isolation, Docker, CI/CD, deployment or complete automated test suite. Agent execution and billing are demonstration records only. Use synthetic data and do not enter real secrets.
