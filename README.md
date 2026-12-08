# Fintech AI Assistant UI

[Español](README.es.md) · [One-hour follow-along](docs/tutorial/follow-along.md)

A small React and TypeScript lab for Java developers. Follow a question about a synthetic bank transaction from a controlled form to a Spring controller, then render its answer and evidence in a Spanish-language chat.

## Run locally

Use Node.js 24 LTS and npm 11. Start the backend and its model using the [Fintech AI Assistant setup guide](https://github.com/rocaramon/fintech-ai-assistant). Spring Boot should listen on port 8080. From this directory run:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite (normally http://localhost:5173). Choose DEMO-001 and V3.2, select a suggested question, edit it and press Enter. Shift+Enter adds a line. Try asking about TX002 and then asking which merchant it was.

## Architecture

```mermaid
flowchart LR
  A[React form] -->|typed request| B[Fetch API]
  B -->|POST /api/version/assistant| C[Vite development proxy]
  C -->|port 8080| D[Spring Boot and Spring AI]
  D -->|Answer JSON via proxy| B
  B -->|state update| E[React message history]
```

The browser sends accountId, conversationId and question. Spring returns answer, transactionIds and requiresHumanReview. The version segment is one of v1, v2, v3, v3.1, v3.2 or v5. V1 uses tool calling. V2 adds memory. V3, V3.1 and V3.2 illustrate different policy retrieval strategies. V5 adds observability. Account balances, policy retrieval and model calls belong to the backend.

## Code map

| File | Responsibility |
|---|---|
| src/types/assistant.ts | REST contracts, version literals and message union |
| src/main.tsx, src/App.tsx | Browser entry point, session identity, form and history |
| src/components/Welcome.tsx, Icon.tsx | Clickable examples and visual vocabulary |
| src/services/assistant.ts | HTTP, cancellation and JSON validation |
| src/styles.css | Responsive dark layout |
| src/App.test.tsx | Vitest and React Testing Library interaction tests using jsdom |
| vite.config.ts | React plugin, API proxy and test environment |

## Verify and build

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

Tests replace fetch locally. The running application always calls the API. A production host must serve dist/ and forward /api to Spring Boot. The Vite development server supplies that routing locally.

## Scope

Two fictional MXN accounts support read-only questions. History lives in component state and resets on reload, account or version change, or a new chat. V1 receives the session ID but its controller does not use conversational memory. Aborting a request detaches the client; backend inference can continue. Authentication, persistent chat storage and production deployment are outside this lab.
