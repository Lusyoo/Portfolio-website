# System Architecture, Tech Stack & Hybrid RAG Design

## How This Portfolio's RAG Pipeline Works
This website runs a zero-database, build-time hybrid RAG pipeline designed for speed, inspectability, and $0 infrastructure overhead:
1. Authoring: Portfolio facts live in structured JSON (`content/portfolio.json`) and Markdown knowledge docs (`content/knowledge/*.md`).
2. Build-time Indexing (`scripts/build-rag-index.ts`): Documents are split into semantic chunks with domain tags (`recruiter`, `engineer`, `client`, `curious`) and section anchors. The indexer computes IDF weights, normalized term-frequency maps, and 128-dimensional hashed character-trigram + token semantic vectors, writing everything to `src/data/rag-index.json`.
3. Runtime Retrieval (`src/lib/rag.ts`): `/api/chat` runs hybrid scoring—combining 55% IDF-weighted lexical overlap with 45% cosine vector similarity—in under 12 milliseconds.
4. Multi-Slime Handoff: If the top retrieved chunks strongly belong to a different slime's specialty domain than the active speaker, the engine automatically triggers a specialist handoff mid-conversation (for example, Hex the Blue Engineer slime jumping in when you ask Pip about RAG internals).
5. Pluggable AI Provider: The response generator is cleanly isolated so Gemini or OpenAI can be connected via `.env.local` without changing retrieval or UI code, while a smart local persona synthesizer works offline out of the box.

## Engineering Philosophy & Trade-offs
- Strict TypeScript across frontend and backend boundaries.
- Prefer boring, reliable storage (PostgreSQL + pgvector with row-level security) over sprawling microservice setups.
- Measure AI quality with golden-set retrieval evaluations and protect public endpoints with rate limits and token budgets.
- For interactive graphics (like FlowCanvas and the Slime avatars), use 2D Canvas with spring physics and spatial culling to sustain 60fps.
