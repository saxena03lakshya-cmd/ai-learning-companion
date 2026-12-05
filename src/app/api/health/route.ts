import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

/** Lightweight health-check endpoint for deployment probes (never exposes secrets). */
export async function GET(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  const url = new URL(request.url);

  if (url.searchParams.get('probe') === '1' && apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: 'Say OK',
        config: { thinkingConfig: { thinkingBudget: 0 } },
      });
      return NextResponse.json({
        ok: true,
        status: 'healthy',
        aiConfigured: true,
        probe: 'ok',
        sample: (res.text || '').slice(0, 20),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return NextResponse.json({
        ok: true,
        status: 'healthy',
        aiConfigured: true,
        probe: 'error',
        probeError: msg.replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED]').slice(0, 300),
      });
    }
  }

  return NextResponse.json({
    ok: true,
    status: 'healthy',
    aiConfigured: Boolean(apiKey),
  });
}
