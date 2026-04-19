import { NextRequest, NextResponse } from 'next/server';
import { runTutorTurn, type TutorTurnInput } from '@/lib/gemini';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get('x-user-gemini-key') || undefined;
    const body = (await req.json()) as TutorTurnInput;
    const result = await runTutorTurn(body, apiKey);
    return NextResponse.json(result);
  } catch (e) {
    console.error('[/api/tutor] error', e);
    return NextResponse.json(
      {
        reply: "I'm temporarily having trouble — let's keep going. Tell me, in your own words, what you think is happening here.",
        signal: { probe: 'fallback', deltas: [], rationale: 'API error fallback.' },
        source: 'mock',
        error: (e as Error).message
      },
      { status: 200 }
    );
  }
}
