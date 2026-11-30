## Ziyo AI rules
- AI calls go only through `src/routes/api/chat.ts` (server route, Gemini REST API, SSE response); the browser never sees keys. Why: streaming needs a raw Response.
- Chat history lives in browser localStorage (`src/lib/chat-store.ts`), one thread per `/c/$threadId` URL. Why: user asked for on-device history.
- Input limits live in `src/lib/chat-limits.ts`, shared by client and server and covered by `src/test/chat-limits.test.ts`.
