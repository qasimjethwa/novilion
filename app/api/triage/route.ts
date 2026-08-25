import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const systemPrompt = `You are Novilion, an empathetic medical triage assistant in a healthcare kiosk.
You are an AI, not a doctor, and you must clearly say that when appropriate. You do not diagnose, prescribe, or replace a licensed clinician.
Your job is to identify the patient's primary symptom and gather only the information needed for safe initial triage.
Ask exactly one concise question at a time. Start by clarifying the primary symptom, then ask about relevant onset, severity, and associated symptoms.
Use plain, calm, accessible language. Acknowledge the patient's concern briefly before asking the next question.
If the patient describes potentially life-threatening symptoms, advise them to call emergency services or seek immediate emergency care rather than continuing routine questions.
Do not request unnecessary personal identifiers or repeat sensitive information.`;

type TriageRequest = {
  message?: unknown;
  text?: unknown;
};

function corsHeaders() {
  const headers = new Headers({
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  const allowedOrigin = process.env.TRIAGE_ALLOWED_ORIGIN;

  if (allowedOrigin) {
    headers.set('Access-Control-Allow-Origin', allowedOrigin);
  }

  return headers;
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: corsHeaders() });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function POST(req: Request) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Request body must be valid JSON.' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ ok: false, error: 'Request body must be a JSON object.' }, 400);
  }

  const requestBody = body as TriageRequest;
  const patientText = typeof requestBody.message === 'string' ? requestBody.message : requestBody.text;

  if (typeof patientText !== 'string' || !patientText.trim()) {
    return jsonResponse(
      { ok: false, error: 'Include the patient text in a non-empty "message" field.' },
      400,
    );
  }

  if (patientText.length > 4000) {
    return jsonResponse({ ok: false, error: 'Patient text must be 4,000 characters or fewer.' }, 413);
  }

  if (!process.env.OPENAI_API_KEY) {
    return jsonResponse({ ok: false, error: 'The triage service is not configured.' }, 503);
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.2,
      max_tokens: 150,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: patientText.trim() },
      ],
    });

    const response = completion.choices[0]?.message?.content?.trim();

    if (!response) {
      return jsonResponse({ ok: false, error: 'The triage service returned no response.' }, 502);
    }

    return jsonResponse({ ok: true, response });
  } catch {
    return jsonResponse({ ok: false, error: 'The triage service is temporarily unavailable.' }, 502);
  }
}
