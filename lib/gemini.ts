import { GoogleGenerativeAI } from '@google/generative-ai';
import { SOCRATIC_SYSTEM_PROMPT } from './socraticPrompt';
import type { Concept, Message, TutorSignal } from './types';

export interface TutorTurnInput {
  topic: string;
  detectedSummary?: string;
  messages: Message[];
  concepts: Concept[];
  imageDataUrl?: string;
  systemNote?: string;
  pedagogicalStyle?: string;
}

export interface TutorTurnOutput {
  reply: string;
  signal: TutorSignal;
  source: 'gemini' | 'mock';
}

export function parseSignalEnvelope(raw: string): { reply: string; signal: TutorSignal } {
  const replyMatch = raw.match(/<reply>([\s\S]*?)<\/reply>/i);
  const signalMatch = raw.match(/<signal>([\s\S]*?)<\/signal>/i);
  let reply = (replyMatch?.[1] || raw).trim();
  let signal: TutorSignal = { probe: reply, deltas: [] };
  if (signalMatch?.[1]) {
    try {
      const parsed = JSON.parse(signalMatch[1].trim());
      signal = {
        probe: reply,
        focusConceptId: parsed.focusConceptId,
        newConcepts: parsed.newConcepts || [],
        deltas: Array.isArray(parsed.deltas) ? parsed.deltas : [],
        done: !!parsed.done,
        rationale: parsed.rationale
      };
    } catch {
      // ignore — fall back to empty signal
    }
  }
  // strip stray closing tags
  reply = reply.replace(/<\/?(reply|signal)>/gi, '').trim();
  return { reply, signal };
}

function buildHistoryForGemini(input: TutorTurnInput) {
  const conceptSnapshot = input.concepts
    .slice(0, 24)
    .map((c) => `- ${c.id} ("${c.label}") mastery=${Math.round(c.mastery)} touches=${c.touches}`)
    .join('\n') || '(none yet)';

  const styleNote = input.pedagogicalStyle
    ? `\nTeacher's pedagogical style preference: ${input.pedagogicalStyle}\n`
    : '';

  const sysHeader = `${SOCRATIC_SYSTEM_PROMPT}

CURRENT TOPIC: ${input.topic}
${input.detectedSummary ? `DETECTED FROM PHOTO: ${input.detectedSummary}\n` : ''}
KNOWN CONCEPTS (from prior turns):
${conceptSnapshot}
${styleNote}
${input.systemNote ? `SYSTEM NOTE: ${input.systemNote}\n` : ''}`;

  const turns = input.messages.map((m) => ({
    role: m.role === 'tutor' ? 'model' : 'user',
    parts: [{ text: m.text }]
  }));
  return { sysHeader, turns };
}

export async function runTutorTurn(input: TutorTurnInput, apiKey?: string): Promise<TutorTurnOutput> {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) {
    return mockTurn(input);
  }
  try {
    const genAI = new GoogleGenerativeAI(key);
    const { sysHeader, turns } = buildHistoryForGemini(input);

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: sysHeader,
      generationConfig: { temperature: 0.7, maxOutputTokens: 600 }
    });

    const lastUser = turns.length > 0 ? turns[turns.length - 1] : null;
    const history = lastUser ? turns.slice(0, -1) : turns;

    // For multimodal first turn we attach the image
    const parts: any[] = lastUser ? [{ text: lastUser.parts[0].text }] : [{ text: 'Begin the Socratic dialogue.' }];
    if (input.imageDataUrl && input.messages.filter((m) => m.role === 'student').length <= 1) {
      const m = input.imageDataUrl.match(/^data:(.*?);base64,(.*)$/);
      if (m) {
        parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
      }
    }

    const chat = model.startChat({ history: history as any });
    const result = await chat.sendMessage(parts as any);
    const text = result.response.text();
    const { reply, signal } = parseSignalEnvelope(text);
    return { reply, signal, source: 'gemini' };
  } catch (err) {
    console.warn('[gemini] falling back to mock:', (err as Error).message);
    return mockTurn(input);
  }
}

/* -------------------------- Mock Socratic engine --------------------------
 * A surprisingly capable rule-based fallback so the demo never breaks. It
 * inspects the latest student turn and emits a probing question + mastery
 * deltas keyed off keywords. Designed for the demo storyline (Newton's 2nd
 * Law) but generalises to any topic by rotating through scaffolding probes.
 * -------------------------------------------------------------------------- */

interface ProbePack {
  matchers: RegExp[];
  conceptId: string;
  conceptLabel: string;
  parentId?: string;
  positiveProbe: string;
  negativeProbe: string;
  positiveDelta: number;
  negativeDelta: number;
  reasonHit: string;
  reasonMiss: string;
}

const NEWTON_PACKS: ProbePack[] = [
  {
    matchers: [/force/i, /push/i, /pull/i],
    conceptId: 'force',
    conceptLabel: 'Force',
    positiveProbe: "Good — you used 'force' the way a physicist would. But what role does the *mass* of the object play in deciding how fast it speeds up?",
    negativeProbe: 'Step back: when you push the cart, what physical quantity are you applying to it? Try to name it precisely.',
    positiveDelta: 10,
    negativeDelta: -8,
    reasonHit: 'Used the term "force" appropriately',
    reasonMiss: 'Did not identify force as the applied quantity'
  },
  {
    matchers: [/mass/i, /heavier/i, /heavy/i, /weight/i],
    conceptId: 'mass-acceleration-link',
    conceptLabel: 'Mass ↔ Acceleration',
    parentId: 'force',
    positiveProbe: "Nice — mass matters. Now if I double the mass while keeping force constant, what happens to acceleration? Say it like you're teaching a friend.",
    negativeProbe: "You said 'weight' — but in this push, weight (mg) acts downward, not along your push. Is the resistance really weight, or is it something more fundamental?",
    positiveDelta: 12,
    negativeDelta: -10,
    reasonHit: 'Connected mass to acceleration',
    reasonMiss: 'Conflated mass with weight'
  },
  {
    matchers: [/accelerat/i, /a\s*=\s*f/i, /f\s*=\s*ma/i, /speeds? up/i],
    conceptId: 'newtons-second-law',
    conceptLabel: "Newton's Second Law",
    parentId: 'mass-acceleration-link',
    positiveProbe: "You're reconstructing F = ma yourself. Quick check: a 2 kg trolley pushed with 10 N — what acceleration, and *why* does it not depend on how long you push?",
    negativeProbe: 'How does the *change in motion* relate to the force you apply? Don\'t give me a formula yet — describe it in words.',
    positiveDelta: 18,
    negativeDelta: -6,
    reasonHit: 'Articulated F = ma in own words',
    reasonMiss: 'Not yet connecting acceleration to force/mass'
  },
  {
    matchers: [/friction/i, /resist/i],
    conceptId: 'net-force',
    conceptLabel: 'Net force vs applied force',
    parentId: 'newtons-second-law',
    positiveProbe: 'Sharp catch — friction matters. So when we say F = ma, is F the force you apply, or something else?',
    negativeProbe: 'If a 2 kg trolley has 10 N pushed AND 4 N friction back, which number goes into F = ma?',
    positiveDelta: 14,
    negativeDelta: -8,
    reasonHit: 'Brought up friction / opposing forces',
    reasonMiss: 'Has not separated applied force from net force'
  }
];

const GENERIC_OPENERS = [
  "Before I say anything — in your own words, what do you already think is going on here? Don't worry about being right.",
  "Let's start with your gut: what's the *first* thing this reminds you of? Why?",
  "If you had to teach this to a 10-year-old in two sentences, how would you start?"
];

const GENERIC_PROBES = [
  "You're close. Which word in your last sentence are you least sure about, and why that one?",
  'Hmm — can you give me a concrete example, not a definition? Even a wrong example is useful.',
  "Pretend I disagree with that. What's the strongest counter-question I might ask you?",
  "Good. Now make it *harder*: what would change if we doubled the most important quantity in this problem?"
];

function pickFallback(seed: number) {
  return GENERIC_PROBES[seed % GENERIC_PROBES.length];
}

export function mockTurn(input: TutorTurnInput): TutorTurnOutput {
  const lastStudent = [...input.messages].reverse().find((m) => m.role === 'student');
  const isOpening = !lastStudent;
  const turnIndex = input.messages.length;

  if (isOpening) {
    const opener = GENERIC_OPENERS[turnIndex % GENERIC_OPENERS.length];
    const seedConcept = guessSeedConcept(input.topic, input.detectedSummary);
    return {
      reply: opener,
      signal: {
        probe: opener,
        focusConceptId: seedConcept.id,
        newConcepts: [seedConcept],
        deltas: [],
        rationale: 'Opening probe — measuring prior intuition.'
      },
      source: 'mock'
    };
  }

  const text = lastStudent!.text.toLowerCase();

  if (input.systemNote?.includes('JUST_TELL_ME')) {
    const focus = input.concepts.find((c) => c.mastery < 70) || input.concepts[0];
    return {
      reply:
        "Okay — quick hint, not the full answer: think about what changes if mass doubles while force stays fixed. Now teach that idea back to me in one sentence.",
      signal: {
        probe: 'hint-only',
        focusConceptId: focus?.id,
        deltas: focus
          ? [{ conceptId: focus.id, delta: -15, reason: 'Used "Just Tell Me" — bypassed productive struggle' }]
          : [],
        rationale: 'Just Tell Me used; mastery penalised but minimal hint provided.'
      },
      source: 'mock'
    };
  }

  for (const pack of NEWTON_PACKS) {
    if (pack.matchers.some((rx) => rx.test(text))) {
      const isHit = text.length > 14 && !/i don'?t know|no idea|not sure/i.test(text);
      const probe = isHit ? pack.positiveProbe : pack.negativeProbe;
      return {
        reply: probe,
        signal: {
          probe,
          focusConceptId: pack.conceptId,
          newConcepts: [
            {
              id: pack.conceptId,
              label: pack.conceptLabel,
              parentId: pack.parentId
            }
          ],
          deltas: [
            {
              conceptId: pack.conceptId,
              delta: isHit ? pack.positiveDelta : pack.negativeDelta,
              reason: isHit ? pack.reasonHit : pack.reasonMiss
            }
          ],
          rationale: isHit ? pack.reasonHit : pack.reasonMiss
        },
        source: 'mock'
      };
    }
  }

  if (/i don'?t know|no idea|not sure|idk/i.test(text)) {
    const focus = input.concepts.find((c) => c.mastery < 70) || input.concepts[0];
    const probe = "That's fine — let's shrink the question. Forget the full topic for a sec: what does the word in your own life remind you of? Even a kitchen-table example works.";
    return {
      reply: probe,
      signal: {
        probe,
        focusConceptId: focus?.id,
        deltas: focus ? [{ conceptId: focus.id, delta: -4, reason: 'Stuck — needs scaffolding' }] : [],
        rationale: 'Scaffolding down to a smaller question.'
      },
      source: 'mock'
    };
  }

  const focus = input.concepts.find((c) => c.mastery < 70) || input.concepts[0];
  const generic = pickFallback(turnIndex);
  return {
    reply: generic,
    signal: {
      probe: generic,
      focusConceptId: focus?.id,
      deltas: focus
        ? [{ conceptId: focus.id, delta: text.length > 60 ? 6 : -2, reason: text.length > 60 ? 'Engaged in reasoning' : 'Surface-level answer' }]
        : [],
      rationale: 'Generic Socratic probe (mock engine).'
    },
    source: 'mock'
  };
}

function guessSeedConcept(topic: string, summary?: string): { id: string; label: string } {
  const t = (summary || topic).toLowerCase();
  if (/newton|second law|f\s*=\s*ma|force/.test(t)) {
    return { id: 'newtons-second-law', label: "Newton's Second Law" };
  }
  if (/photosynthesis/.test(t)) return { id: 'photosynthesis', label: 'Photosynthesis' };
  if (/derivative|differentiat/.test(t)) return { id: 'derivatives', label: 'Derivatives' };
  if (/mole|avogadro|stoichio/.test(t)) return { id: 'mole-concept', label: 'Mole Concept' };
  if (/cell|mitos|meios/.test(t)) return { id: 'cell-division', label: 'Cell Division' };
  const slug = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'topic';
  return { id: slug, label: topic.length > 0 ? topic : 'Topic' };
}
