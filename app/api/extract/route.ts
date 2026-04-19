import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const runtime = 'nodejs';

interface ReqBody {
  imageDataUrl?: string;
  topic?: string;
}

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get('x-user-gemini-key') || process.env.GEMINI_API_KEY;
  const body = (await req.json()) as ReqBody;

  if (body.topic && !body.imageDataUrl) {
    return NextResponse.json({
      topic: body.topic,
      summary: `User-provided topic: ${body.topic}.`,
      source: 'topic-only'
    });
  }
  if (!body.imageDataUrl) {
    return NextResponse.json({ error: 'No image or topic supplied.' }, { status: 400 });
  }

  if (!apiKey) {
    return NextResponse.json({
      topic: body.topic || 'Newton’s Second Law (offline demo)',
      summary:
        "Offline demo mode (no Gemini key in Settings). Pretending the page is NCERT Class 11 Physics, Chapter 5 — F = ma, mass vs weight, worked example with a 2 kg trolley.",
      source: 'mock'
    });
  }

  try {
    const m = body.imageDataUrl.match(/^data:(.*?);base64,(.*)$/);
    if (!m) throw new Error('Invalid image data URL');

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { temperature: 0.2, maxOutputTokens: 400 }
    });

    const result = await model.generateContent([
      {
        text: `You are an OCR + concept-extraction assistant. Given a textbook page photo,
return STRICT JSON: {"topic": "short topic name (≤10 words)", "summary": "1-2 sentence summary of what the page is teaching", "subject": "Physics|Math|Biology|Chemistry|Other"}.
No markdown, no commentary. If the page is mostly diagrams, infer from visible labels.`
      },
      { inlineData: { mimeType: m[1], data: m[2] } }
    ]);
    const text = result.response.text().trim().replace(/^```json|```$/g, '').trim();
    const parsed = JSON.parse(text);
    return NextResponse.json({ ...parsed, source: 'gemini' });
  } catch (e) {
    return NextResponse.json({
      topic: body.topic || 'Untitled page',
      summary:
        "Couldn't parse the page automatically — let's still discuss it. Tell me what you remember about what you photographed.",
      source: 'mock',
      warning: (e as Error).message
    });
  }
}
