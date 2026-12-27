# Slime Council — Adaptive RAG Portfolio

An interactive portfolio website hosted by four colorful, jelly-physics personality slimes that reshape the entire website's UI archetype based on who is visiting—backed by a zero-database build-time hybrid RAG engine with automatic specialist handoffs.

## The Four Slimes & UI Archetypes

| Slime | Visitor Mode | UI Archetype | Shareable URL |
| :--- | :--- | :--- | :--- |
| **Pip** (Pink) | Recruiter / HR | Executive Bento Dossier | `?mode=recruiter` |
| **Hex** (Blue/Indigo) | Engineer / Tech Lead | IDE / Terminal Workbench + Live RAG Inspector | `?mode=engineer` |
| **Sol** (Yellow/Amber) | Client / Founder | Studio / Agency Showcase | `?mode=client` |
| **Moss** (Green/Emerald) | Curious / Non-Tech | Cozy RPG Storybook + Slime Playground | `?mode=curious` |

## Quickstart

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

- Switch visitor modes from the top **Slime Council Bar** or via `?mode=recruiter|engineer|client|curious`.
- Click the floating slime companion in the bottom-right corner to chat. Try asking **Pip** a systems question like *"How does the RAG architecture work?"* to watch **Hex** interrupt and take over!

## Customizing Your Content

1. Edit `content/portfolio.json` with your real bio, metrics, projects, experience, services, and hobbies.
2. Edit or add Markdown files in `content/knowledge/*.md` for deeper RAG answers.
3. Run `npm run build-rag` (automatically runs on `npm run dev` and `npm run build`) to regenerate `src/data/rag-index.json`.

## Plugging In an AI Provider Later

By default, `/api/chat` runs on the built-in local hybrid retrieval + persona synthesizer so everything works offline with `$0` API cost. When you're ready to connect Gemini or OpenAI, copy `.env.example` to `.env.local` and wire your provider into `answerWithSlimeRag()` in `src/lib/rag.ts`.
