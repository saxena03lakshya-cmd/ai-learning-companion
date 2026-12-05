import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { evaluateWithFallback } from '@/lib/fallback';
import {
  aiTurnDecisionSchema,
  buildSystemPrompt,
  buildTurnPrompt,
  geminiResponseSchema,
} from '@/lib/prompts';
import {
  applyAiDecision,
  computeAllowedActions,
  getMaxHintsForRun,
  handleDeterministicPreCheck,
  MAX_TURNS,
  RunState,
} from '@/lib/tutorEngine';

// Keep timeout under Vercel Hobby's 10s default so fallback triggers before a 504
export const maxDuration = 25;
const GEMINI_TIMEOUT_MS = 8500;
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash'] as const;

const chatMessageSchema = z.object({
  role: z.enum(['learner', 'tutor']),
  content: z.string(),
  action: z
    .enum([
      'accept_correct',
      'ask_clarification',
      'give_hint',
      'redirect',
      'reveal_solution',
    ])
    .optional(),
  turn: z.number().optional(),
});

const runStateSchema = z
  .object({
    turnCount: z.number().int().min(0).max(MAX_TURNS),
    hintsUsed: z.number().int().min(0).max(2),
    clarificationUsed: z.boolean(),
    status: z.enum(['active', 'completed']),
    outcome: z.enum(['correct', 'revealed_turn3', 'show_solution']).nullable(),
    summary: z
      .object({
        label: z.enum([
          'Demonstrated Understanding',
          'Developing',
          'Getting Started',
        ]),
        explanation: z.string(),
        nextStep: z.string(),
      })
      .nullable(),
    detectedGaps: z.array(z.string()),
    messages: z.array(chatMessageSchema),
    usedFallback: z.boolean(),
  })
  .refine((s) => s.hintsUsed <= getMaxHintsForRun(s.clarificationUsed), {
    message: 'hintsUsed exceeds maximum allowed for this run',
  })
  .refine(
    (s) => s.hintsUsed + (s.clarificationUsed ? 1 : 0) <= s.turnCount,
    { message: 'hints and clarifications cannot exceed turnCount' }
  )
  .refine(
    (s) =>
      s.status === 'active'
        ? s.outcome === null && s.summary === null
        : s.outcome !== null && s.summary !== null,
    { message: 'status inconsistent with outcome/summary' }
  )
  .refine((s) => s.messages.length === s.turnCount * 2, {
    message: 'messages length must match turnCount',
  })
  .refine(
    (s) =>
      s.messages.every((m, idx) =>
        idx % 2 === 0 ? m.role === 'learner' : m.role === 'tutor'
      ),
    { message: 'messages must alternate strictly between learner and tutor' }
  );

const requestSchema = z.object({
  state: runStateSchema,
  message: z.string().max(4000),
  explicitShowSolution: z.boolean().optional().default(false),
});

async function callGeminiWithTimeout(
  apiKey: string,
  typedState: RunState,
  message: string,
  allowedActions: ReturnType<typeof computeAllowedActions>
) {
  const ai = new GoogleGenAI({ apiKey });
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(
      () => reject(new Error('Gemini API request timed out')),
      GEMINI_TIMEOUT_MS
    );
  });

  const apiPromise = (async () => {
    let lastErr: unknown;
    for (const model of GEMINI_MODELS) {
      try {
        return await ai.models.generateContent({
          model,
          contents: buildTurnPrompt(typedState, message, allowedActions),
          config: {
            systemInstruction: buildSystemPrompt(),
            responseMimeType: 'application/json',
            responseSchema: geminiResponseSchema,
            temperature: 0.3,
            ...(model.startsWith('gemini-2.5')
              ? { thinkingConfig: { thinkingBudget: 0 } }
              : {}),
          },
        });
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr;
  })();

  try {
    return await Promise.race([apiPromise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body' },
      { status: 400 }
    );
  }

  try {
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { state, message, explicitShowSolution } = parsed.data;
    const typedState: RunState = state;

    if (typedState.status === 'completed' || typedState.turnCount >= MAX_TURNS) {
      return NextResponse.json(
        { error: 'This run has already ended. Please start a new run.' },
        { status: 400 }
      );
    }

    // 1. Deterministic pre-checks (Show Solution, Empty, Prompt Injection)
    const preCheckResult = handleDeterministicPreCheck(
      typedState,
      message,
      explicitShowSolution
    );
    if (preCheckResult) {
      return NextResponse.json({ state: preCheckResult });
    }

    // 2. Compute allowed actions for this turn
    const nextTurn = typedState.turnCount + 1;
    const allowedActions = computeAllowedActions(nextTurn, typedState);

    // 3. Call Generative AI (with clearly labelled fallback on provider failure)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const fallbackDecision = evaluateWithFallback(typedState, message);
      const nextState = applyAiDecision(typedState, message, fallbackDecision, true);
      return NextResponse.json({ state: nextState });
    }

    try {
      const response = await callGeminiWithTimeout(
        apiKey,
        typedState,
        message,
        allowedActions
      );

      const rawText = response.text;
      if (!rawText) {
        throw new Error('Empty response from Gemini API');
      }

      const jsonParsed = aiTurnDecisionSchema.safeParse(JSON.parse(rawText));
      if (!jsonParsed.success) {
        throw new Error('Invalid JSON structure from Gemini API');
      }

      const nextState = applyAiDecision(typedState, message, jsonParsed.data, false);
      return NextResponse.json({ state: nextState });
    } catch (aiError) {
      console.error('Gemini API error, using labelled fallback:', aiError);
      const fallbackDecision = evaluateWithFallback(typedState, message);
      const nextState = applyAiDecision(typedState, message, fallbackDecision, true);
      return NextResponse.json({ state: nextState });
    }
  } catch (error) {
    console.error('Unexpected /api/tutor error:', error);
    return NextResponse.json(
      { error: 'Failed to process tutoring turn.' },
      { status: 500 }
    );
  }
}
