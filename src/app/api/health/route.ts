import { NextResponse } from 'next/server';

/** Lightweight health-check endpoint for deployment probes (never exposes secrets). */
export async function GET() {
  return NextResponse.json({
    ok: true,
    status: 'healthy',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
}
