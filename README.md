# Stateful AI Customer Support Agent

A Next.js 14 App Router support chatbot that remembers users across sessions with OpenAI and Mem0.

## What It Does

- Searches Mem0 for user-specific memories before each OpenAI call.
- Injects relevant memory into the support agent's system prompt.
- Stores each new interaction back into Mem0 after the assistant responds.
- Lets you simulate a new browser session while keeping the same `userId`.

## Setup

```bash
npm install
cp .env.example .env.local
```

Add your keys to `.env.local`:

```bash
OPENAI_API_KEY=your_openai_key_here
OPENAI_MODEL=gpt-4o-mini
MEM0_API_KEY=your_mem0_key_here
```

`OPENAI_MODEL` is optional. The app defaults to `gpt-4o-mini`.

Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Memory Demo

1. Keep the User ID as `user-001`.
2. Send: `Hi, my order #1234 hasn't arrived. It's been 10 days.`
3. Send: `Sure, it's aashi@example.com.`
4. Click `New session` or reopen the app.
5. Keep the same User ID and send: `Hey, any updates?`

The API route searches Mem0 before the OpenAI call and stores the new interaction after the response, so the next session can retrieve the order context from the same `userId`.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Notes Before Publishing

- Do not commit `.env` or `.env.local`; both are ignored.
- Replace the GitHub placeholder in `BLOG.md` with your actual repository URL.
- The demo remembers support context, but it does not connect to a real order-status API.
