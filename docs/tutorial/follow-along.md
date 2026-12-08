# Follow one question through the UI in 60 minutes

[Español](follow-along.es.md) · [Set up the lab](../../README.md)

Start Vite, open the browser's Network tab and choose DEMO-001. Trace a question about an HEB purchase. Try one change at a time and undo each exercise before moving on.

### 1. TypeScript and data contracts · 8 min

Open src/types/assistant.ts. Compare AssistantRequest and Answer with the Java records. An interface describes the shape of an object. Inspect Version and the role discriminator in Message. In src/App.tsx temporarily change the initial useState<Version> value to 'v4'. Run npm run typecheck. The compiler identifies the invalid literal before any HTTP request is made.

### 2. Components and JSX · 7 min

Follow createRoot in src/main.tsx to App and then Welcome in src/components/Welcome.tsx. A function returns JSX from its inputs. Find suggestions.map and the key React uses to identify each card across renders. Change the title of the HEB card. Vite displays the new label while the question inserted by clicking the card stays the same.

### 3. Props and state · 9 min

In src/App.tsx follow onChoose from Welcome to setDraft. The parent passes a callback as a prop. React renders Chat again when state changes. Read setMessages(previous => [...previous, ...]) as building a fresh list from the preceding list. Change the initial account to DEMO-002. Reload and check that the selector and account card agree. Start a new chat and trace how its key resets local state.

### 4. Events and forms · 8 min

In Chat connect the textarea value to onChange and the form's onSubmit. Click the HEB suggestion and append “este mes”. Sending uses the edited draft. Change maxLength to 30 and paste a longer question. The browser limits the input. Follow Enter to requestSubmit and preventDefault to see how submission stays on the page.

### 5. Calling a REST API · 10 min

In src/services/assistant.ts inspect JSON.stringify, await fetch and response.json(). Compare the URL with the proxy in vite.config.ts. Send the HEB question using V3.2 and inspect the POST and the three response fields in Network. Edit the HEB suggestion question in Welcome and send it again. Compare the question field. The second turn retains conversationId. Switching versions creates another ID. Follow the active guard to see what happens to a second submission while the first is in flight.

### 6. Conditional rendering and errors · 10 min

In src/App.tsx trace loading, error and requiresHumanReview into the JSX. After the page loads, enable offline mode in browser developer tools and submit a question. The error appears and the composer restores your draft. Edit the error prefix in the catch block and trigger the failure again. Check the new wording, reconnect and retry. Read the useEffect cleanup alongside signal.aborted to see why an old reply cannot enter a new chat.

### 7. Basic automated tests · 8 min

In src/App.test.tsx trace render → fireEvent → findByText. The test substitutes fetch and captures its arguments to verify the JSON without running a model. Run npm test. Change TX002 to TX099 only in the test response and rerun. The transaction assertion fails even though the response text still matches. Restore the value, run the suite and finish with npm run build.
