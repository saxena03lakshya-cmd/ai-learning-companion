# AI Learning Companion — Teach, Don't Tell

An interactive AI-powered Socratic tutor that guides learners to understand **Binary Search** through progressive hints, neutral clarifications, and targeted questions rather than revealing answers prematurely.

## Purpose & Concept Scope
- Grounded strictly in the **Binary Search Concept Card**.
- **Practice Problem:** Locate target `31` in sorted array `[3, 8, 12, 17, 23, 31, 38, 42, 56]` (0-indexed).
- **Expected Trace:** `mid` sequence `4, 6, 5`, `low`/`high` updates (`low = 5`, `high = 5`), final index `5`, and `3` middle elements inspected.

## Technology Stack
- **Frontend & Serverless Proxy:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Generative AI:** Google Gemini API (`@google/genai`, `gemini-3.5-flash-lite`) with Structured JSON Outputs
- **Validation & Testing:** Zod, Vitest (5 test suites covering 5,000+ state, fuzz, logical, and API cases)

## Key Features & Architecture
- **Server-Side Proxy (`/api/tutor`):** `GEMINI_API_KEY` is stored strictly in server environment variables and never exposed to the browser, with a 12-second timeout guard.
- **Deterministic State Machine (`src/lib/tutorEngine.ts`):** Application state enforces all limits rather than relying on the LLM:
  - **Max 3 turns** per run (every submission, including empty, off-topic, and injection attempts, consumes a turn).
  - **Max 2 progressive hints** (or **1 hint** if a neutral clarifying question is used in Turn 1).
  - **Max 1 neutral clarifying question** (Turn 1 only, zero clues; does not lower `Demonstrated Understanding`).
  - **Prompt-Injection Defense:** Learner text is delimited inside `<learner_input>` tags (with XML escaping) and pre-screened for override/role-change patterns; injection attempts receive a redirect and never trigger `Show Solution`.
  - **Labelled Fallback (`src/lib/fallback.ts`):** If the AI provider is unavailable or rate-limited, a clearly labelled `[Fallback Mode]` deterministic evaluator handles the turn.
- **Multi-View Learning Workspace (`src/components/`):**
  - **Tutor:** Always-visible practice problem, 3D interactive array keycap deck, Concept Card modal, and Socratic chat.
  - **Visualizer:** Step-by-step `low`/`mid`/`high` trace visualizer with auto-play and Concept Card Section F test cases (keeping the active practice problem unspoiled).
  - **Pseudocode:** Line-by-line interactive pseudocode breakdown and complexity overview.
  - **Dashboard:** Ephemeral in-memory session analytics (zero PII stored).
  - **Flow & FAQ:** Visual 3-turn state-machine overview and interactive FAQ accordion, with Light/Dark theme support.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   # Add your GEMINI_API_KEY in .env.local
   ```
3. Run tests, lint, build, and dev server:
   ```bash
   npm test
   npm run lint
   npm run build
   npm run dev
   ```

## Deploying on Render (Free Tier)
- Includes `render.yaml`, `.npmrc`, `GET /api/health`, and `next start -H 0.0.0.0`.
- Connect your public GitHub repo in Render (`New +` → `Web Service` or `Blueprint`), set **Build Command** `npm install && npm run build`, **Start Command** `npm run start`, **Health Check Path** `/api/health`, and add `GEMINI_API_KEY` under **Environment Variables**.

## Known Limitations
- Scoped exclusively to the Binary Search Concept Card as required by the challenge.
- Session state and dashboard analytics are held in client memory per run (no database or student PII stored).

---

## Project Description (≤150 words)
AI Learning Companion is a Socratic Binary Search tutor built with Next.js, TypeScript, and the Gemini API (`gemini-3.5-flash-lite`). Instead of revealing answers immediately, it pairs a deterministic application state machine with structured AI evaluation grounded in the Binary Search Concept Card. The backend strictly enforces the 3-turn limit, 2-hint cap, Turn-1-only neutral clarification rule, and prompt-injection defenses while keeping the API key server-side. Learners see the practice array and target throughout the run, explore an interactive Visualizer, Pseudocode breakdown, Flow & FAQ, and ephemeral Dashboard, receive misconception-targeted hints, can request the worked solution at any time, and finish with an evidence-based understanding label (`Demonstrated Understanding`, `Developing`, or `Getting Started`) and a personalized next step.
