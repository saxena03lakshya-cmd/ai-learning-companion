import { NextResponse } from 'next/server';

/** Lightweight health-check endpoint for Render deployment probes. */
export async function GET() {
  return NextResponse.json({ ok: true, status: 'healthy' });
}
