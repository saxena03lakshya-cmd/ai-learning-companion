# AI Learning Companion — Teach, Don't Tell

An interactive AI-powered Socratic tutor that guides learners to understand **Binary Search** through progressive hints and targeted questions rather than revealing answers prematurely.

## Purpose & Concept Scope
- Grounded strictly in the **Binary Search Concept Card**.
- **Practice Problem:** Locate target `31` in sorted array `[3, 8, 12, 17, 23, 31, 38, 42, 56]` (0-indexed).
- **Expected Trace:** `mid` sequence `4, 6, 5`, `low`/`high` updates, final index `5`, and `3` middle elements inspected.

## Technology Stack
- **Frontend & Serverless Proxy:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Generative AI:** Google Gemini API (`@google/genai`, `gemini-2.5-flash`) with Structured JSON Outputs
- **Validation & Testing:** Zod, Vitest

## AI Integration, Prompt Structure & Interaction Flow
- **Server-Side Proxy (`/api/tutor`):** `GEMINI_API_KEY` is stored strictly in server environment variables and never exposed to the browser.
- **Deterministic State Machine (`src/lib/tutorEngine.ts`):** Application state enforces all limits rather than relying on the LLM:
  - **Max 3 turns** per run (every submission, including empty, off-topic, and injection attempts, consumes a turn).
  - **Max 2 progressive hints** (or **1 hint** if a neutral clarifying question is used in Turn 1).
  - **Max 1 neutral clarifying question** (Turn 1 only, zero clues; does not lower `Demonstrated Understanding`).
  - **Prompt-Injection Defense:** Learner text is delimited inside `<learner_input>` tags and pre-screened for override/role-change patterns; injection attempts receive a redirect and never trigger `Show Solution`.
  - **Labelled Fallback (`src/lib/fallback.ts`):** If the AI provider is unavailable or rate-limited, a clearly labelled `[Fallback Mode]` deterministic evaluator handles the turn.
- **Understanding Labels:**
  - `Demonstrated Understanding` — Correct before any hint.
  - `Developing` — Correct after 1 or 2 hints.
  - `Getting Started` — Required the worked solution (Turn 3 auto-reveal or `Show Solution`).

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
3. Run tests and dev server:
   ```bash
   npm test
   npm run dev
   ```

## Known Limitations
- Scoped exclusively to the Binary Search Concept Card as required by the challenge.
- Session state is held in client memory per run (no database or student PII stored).

---

## Project Description (≤150 words)
AI Learning Companion is a Socratic Binary Search tutor built with Next.js, TypeScript, and the Gemini API (`gemini-2.5-flash`). Instead of revealing answers immediately, it pairs a deterministic application state machine with structured AI evaluation grounded in the Binary Search Concept Card. The backend strictly enforces the 3-turn limit, 2-hint cap, Turn-1-only neutral clarification rule, and prompt-injection defenses while keeping the API key server-side. Learners see the practice array and target throughout the run, receive misconception-targeted progressive hints, can request the worked solution at any time, and finish with an evidence-based understanding label (`Demonstrated Understanding`, `Developing`, or `Getting Started`) and a personalized next step.
