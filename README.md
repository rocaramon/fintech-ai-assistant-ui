# Fintech AI Assistant UI

**English** | [Español](README.es.md)

**Building a conversational banking frontend with React and TypeScript**

![React 19](https://img.shields.io/badge/React-19-0891b2) ![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-2563eb) ![Vite 7](https://img.shields.io/badge/Vite-7-7c3aed) ![Vitest 4](https://img.shields.io/badge/Vitest-4-16a34a) ![Spring Boot API](https://img.shields.io/badge/Backend-Spring%20Boot-16a34a)

The [Fintech AI Assistant](https://github.com/rocaramon/fintech-ai-assistant) builds an AI-powered banking REST API with Java and Spring AI. This companion project turns that API into a working conversational frontend.

This is a hands-on, 60-minute frontend lab for Java developers. Instead of starting with an exhaustive React course, follow a single banking question from a user interaction to a typed HTTP request, then back to the screen. Learn the small set of concepts that unlock most of the application.

## A conversation with the bank

Start with DEMO-001 and V3.2 (tool-based RAG). Choose a suggested question, edit it and press Enter.

| Try asking | Expected behavior |
|---|---|
| What was my latest purchase at HEB? | Displays the answer and the corresponding transaction ID, TX001 ($225 MXN). |
| What was my latest purchase at Costco? | Displays the latest Costco purchase ($2,100.50 MXN). |
| And the previous one? | Reuses the conversation ID so the backend can resolve the follow-up ($2,122.43 MXN). |
| What happened to purchase TX002? | Shows the declined Amazon purchase ($980.90 MXN, E001). |
| How much does it cost to send a SPEI? | Consults the bank's synthetic policy ($5 MXN per completed outgoing transfer). |

These are illustrative expected answers from synthetic data, not guaranteed model outputs. The actual interface is in Spanish and calls the real backend; there are no simulated AI replies in the running frontend.

The chat also exposes cited transaction IDs, a human-review flag when returned by the API, loading and error states, account selection and a new-conversation action.

## Architecture

![Illustrated banking frontend architecture](docs/diagrams/architecture-overview-en.svg)

*Illustrative interface and expected answer based on synthetic data, not an execution screenshot. The live UI is in Spanish.*

React owns presentation, form state and the visible message history. TypeScript defines data contracts. Vite provides the local development server, API proxy and production build. Java owns transaction search, policy retrieval and model orchestration. No business or financial processing is duplicated in the frontend.

The six selectable implementations are actual REST endpoints:

| Implementation | POST |
|---|---|
| V1 · Tool Calling | `/api/v1/assistant` |
| V2 · Conversational Memory | `/api/v2/assistant` |
| V3 · Manual RAG | `/api/v3/assistant` |
| V3.1 · Advisor RAG | `/api/v3.1/assistant` |
| V3.2 · Tool-based RAG (default) | `/api/v3.2/assistant` |
| V5 · Observability | `/api/v5/assistant` |

V4 and V4.1 in the backend are evaluation milestones, not HTTP endpoints.

## Learning path · Follow along

Open the [60-minute guide](docs/tutorial/follow-along.md) for the complete sequence of exercises. The following seven units are a map of what matters most, not separate courses.

### Stage 1 · Understand the frontend

#### Unit 01 · TypeScript & data contracts · 8 min
*Describe what crosses the frontend-backend boundary.*

```ts
export interface AssistantRequest {
  accountId: Account
  conversationId: string
  question: string
}
export type Account = 'DEMO-001' | 'DEMO-002'
```

Think of the interface as the structural contract of a Java DTO or record. TypeScript checks it before execution, but interfaces disappear from the emitted JavaScript. The union type limits allowed account values at type-check time.

**Try it:** temporarily initialize the version to `'v4'` and run `npm run typecheck`. Why is it rejected?

[Data contracts](src/types/assistant.ts)

#### Unit 02 · Components & JSX · 7 min
*Build a screen using functions.*

```tsx
function Balance({ amount }: { amount: number }) {
  return <h1>Balance: {amount}</h1>
}
```

This small illustrative component shows how JSX mixes markup with expressions. In the actual application, `Welcome` generates suggested-question buttons with `map`, conceptually similar to transforming a collection with Java Streams.

**Try it:** change the HEB card title and observe Vite updating the page.

[Entry point](src/main.tsx) · [Welcome component](src/components/Welcome.tsx)

#### Unit 03 · Props & state · 9 min
*Update the screen without manipulating the DOM.*

```tsx
const [draft, setDraft] = useState('')
```

`useState` returns the current value and its setter. Calling `setDraft(question)` schedules a new render; assigning to a regular variable does not. React reconciles the output and updates the DOM where needed.

Props are inputs provided by a parent. In this project, `Chat` passes an `onChoose` callback to `Welcome`, allowing the child to request a draft update without owning the parent's state. Angular developers can relate this to inputs and outputs.

**Try it:** change the default account to DEMO-002. Observe both the selector and the account card reflecting the same state. Start a new conversation and inspect how the changed `key` resets the chat.

[App and Chat](src/App.tsx) · [Welcome](src/components/Welcome.tsx)

#### Unit 04 · Events & controlled forms · 8 min
*Connect user input to the application.*

```tsx
<textarea value={draft} onChange={e => setDraft(e.target.value)} />
```

This simplified excerpt illustrates a controlled input: state supplies the value, and events update it. The form invokes `send` on submission rather than navigating away.

**Try it:** select the HEB suggestion, edit the question and submit it.

[Form and event handlers](src/App.tsx)

### Stage 2 · Integrate, validate and diagnose

#### Unit 05 · REST integration · 10 min
*Send the question and render its answer.*

```ts
const response = await fetch(`/api/${version}/assistant`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(request),
  signal,
})
```

The request contains `accountId`, `conversationId` and `question`. The response contains `answer`, `transactionIds` and `requiresHumanReview`. The service checks HTTP status and validates the actual JSON shape because a TypeScript interface alone cannot validate network data.

**Try it:** inspect the request and response in the browser's Network tab. Send a second question and compare the conversation ID.

[HTTP service](src/services/assistant.ts) · [Vite proxy](vite.config.ts)

#### Unit 06 · Conditional rendering & failure handling · 10 min
*Handle more than the happy path.*

```tsx
{loading && <p role="status">Consultando tus movimientos…</p>}
```

The JSX reflects the current state. The chat adds messages using a new array, not by mutating the existing state. A ref guards against duplicate submissions; an effect cleanup aborts the pending request when the old chat unmounts. The abort check prevents a late response from appearing in the new conversation.

**Try it:** switch the browser to offline mode and send a question. Restore connectivity and retry. Change accounts or start a new conversation while a request is pending.

[Chat state and cleanup](src/App.tsx) · [Response validation](src/services/assistant.ts)

#### Unit 07 · Automated frontend testing · 8 min
*Verify behavior without calling a model.*

Vitest and React Testing Library render the application in jsdom, simulate user interactions and substitute `fetch`. Tests cover defaults, suggestions, REST payloads, conversation continuity, HTTP/network/contract errors and isolation of late replies across chat, account and version changes.

**Try it:** change only the mocked transaction ID from TX002 to TX099 and observe the assertion fail. Restore the fixture and run the suite.

[Interaction tests](src/App.test.tsx)

## Java developer's mental model

| Familiar Java / Angular concept | Frontend counterpart |
|---|---|
| DTO / record | TypeScript interface (compile-time structural contract) |
| Method argument / Angular input | React prop |
| Angular output | Callback prop |
| State update and change detection | `useState` setter and React rendering |
| Java Stream `map` | JavaScript array `map` |
| HTTP client | Fetch API |
| `pom.xml` and Maven dependencies | `package.json` and npm |
| Java compiler | TypeScript compiler for type checking |
| Maven packaging + local development server | Vite build and dev server |
| JUnit | Vitest, with React Testing Library for UI interactions |

These are conceptual bridges, not exact equivalents. In particular, Vite does not manage dependencies; npm does. The build runs the TypeScript checker before Vite bundles the app.

## Repository structure

```text
fintech-ai-assistant-ui/
├── README.md / README.es.md
├── package.json / package-lock.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── docs/
│   ├── diagrams/     architecture-overview-en.svg / architecture-overview-es.svg
│   └── tutorial/     follow-along.md / follow-along.es.md
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── App.test.tsx
    ├── components/       Welcome.tsx, Icon.tsx
    ├── types/            assistant.ts
    ├── services/         assistant.ts
    └── styles.css
```

## Quick start

Install Git, Node.js 24 LTS (the project requires Node.js 22.12 or newer) and npm. Start Spring Boot and the selected model using the [backend setup guide](https://github.com/rocaramon/fintech-ai-assistant). The backend listens on port 8080.

```bash
git clone https://github.com/rocaramon/fintech-ai-assistant-ui.git
cd fintech-ai-assistant-ui
npm ci
npm run dev
```

Open the address printed by Vite, normally http://localhost:5173. Use Enter to submit and Shift+Enter for a newline.

The development proxy forwards `/api` to `http://localhost:8080`, avoiding the need to change the backend's CORS configuration for this local setup.

## Verify and build

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

The production build generates static files in `dist/`. A production host must serve these assets and provide routing for `/api` to Spring Boot (or configure the application for an appropriate API origin). Vite's development proxy is not a production deployment solution.

## Scope and limitations

- Read-only demo with two fictional MXN accounts, not a production banking application.
- Message history is local component state and resets on reload, account/version change or a new chat. The backend owns conversational memory; V1 does not use it.
- Aborting an HTTP request stops client-side waiting; backend inference may continue.
- Automated frontend tests mock HTTP responses and do not evaluate LLM correctness.
- Authentication, persistent history and production deployment are deliberately outside the lab.

[Follow along](docs/tutorial/follow-along.md) · [Backend project](https://github.com/rocaramon/fintech-ai-assistant) · [Frontend tests](src/App.test.tsx)

## Related projects

| Project | Responsibility |
|---|---|
| [Fintech AI Assistant](https://github.com/rocaramon/fintech-ai-assistant) | Java + Spring AI backend: tool calling, memory, RAG, evaluation and observability. |
| [Fintech AI Assistant UI](https://github.com/rocaramon/fintech-ai-assistant-ui) | React + TypeScript frontend: components, state, REST integration and testing. A 60-minute lab. |

## References

- [React documentation](https://react.dev/learn)
- [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Vite guide](https://vite.dev/guide/)
- [Vitest guide](https://vitest.dev/guide/)
