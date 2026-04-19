'use client';

import { useEffect, useState } from 'react';
import type { Concept, Message, ReviewItem, Session, TeacherLink, TutorSignal } from './types';
import { SEED_REVIEWS, SEED_SESSION, SEED_TEACHER_LINKS } from './seed';
import { clamp, uid } from './utils';

const KEY_SESSIONS = 'socrates_pocket_sessions_v1';
const KEY_REVIEWS = 'socrates_pocket_reviews_v1';
const KEY_TEACHER = 'socrates_pocket_teacher_links_v1';
export const KEY_API = 'socrates_pocket_api_keys';
const KEY_ACTIVE = 'socrates_pocket_active_session_v1';

type AnyJSON = unknown;

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, val: AnyJSON) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

export function ensureSeed() {
  if (typeof window === 'undefined') return;
  const sessions = safeRead<Session[] | null>(KEY_SESSIONS, null);
  if (!sessions) safeWrite(KEY_SESSIONS, [SEED_SESSION]);
  const reviews = safeRead<ReviewItem[] | null>(KEY_REVIEWS, null);
  if (!reviews) safeWrite(KEY_REVIEWS, SEED_REVIEWS);
  const teacher = safeRead<TeacherLink[] | null>(KEY_TEACHER, null);
  if (!teacher) safeWrite(KEY_TEACHER, SEED_TEACHER_LINKS);
  const active = safeRead<string | null>(KEY_ACTIVE, null);
  if (!active) safeWrite(KEY_ACTIVE, SEED_SESSION.id);
}

/* --------------------------------- hooks --------------------------------- */

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  useEffect(() => {
    ensureSeed();
    setSessions(safeRead<Session[]>(KEY_SESSIONS, [SEED_SESSION]));
    const handler = (e: StorageEvent) => {
      if (e.key === KEY_SESSIONS) setSessions(safeRead<Session[]>(KEY_SESSIONS, [SEED_SESSION]));
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);
  const persist = (next: Session[]) => {
    setSessions(next);
    safeWrite(KEY_SESSIONS, next);
  };
  return [sessions, persist] as const;
}

export function useActiveSessionId() {
  const [id, setId] = useState<string>('');
  useEffect(() => {
    ensureSeed();
    setId(safeRead<string>(KEY_ACTIVE, SEED_SESSION.id));
  }, []);
  const set = (v: string) => {
    setId(v);
    safeWrite(KEY_ACTIVE, v);
  };
  return [id, set] as const;
}

export function useReviews() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  useEffect(() => {
    ensureSeed();
    setReviews(safeRead<ReviewItem[]>(KEY_REVIEWS, SEED_REVIEWS));
  }, []);
  const persist = (next: ReviewItem[]) => {
    setReviews(next);
    safeWrite(KEY_REVIEWS, next);
  };
  return [reviews, persist] as const;
}

export function useTeacherLinks() {
  const [links, setLinks] = useState<TeacherLink[]>([]);
  useEffect(() => {
    ensureSeed();
    setLinks(safeRead<TeacherLink[]>(KEY_TEACHER, SEED_TEACHER_LINKS));
  }, []);
  const persist = (next: TeacherLink[]) => {
    setLinks(next);
    safeWrite(KEY_TEACHER, next);
  };
  return [links, persist] as const;
}

export function useApiKeys() {
  const [keys, setKeys] = useState<{ gemini?: string }>({});
  useEffect(() => {
    setKeys(safeRead<{ gemini?: string }>(KEY_API, {}));
  }, []);
  const save = (next: { gemini?: string }) => {
    setKeys(next);
    safeWrite(KEY_API, next);
  };
  return [keys, save] as const;
}

/* --------------------------- mutation helpers ---------------------------- */

export function applySignalToSession(session: Session, signal: TutorSignal, tutorReply: string): Session {
  const concepts = [...session.concepts];

  if (signal.newConcepts) {
    for (const nc of signal.newConcepts) {
      if (!concepts.find((c) => c.id === nc.id)) {
        concepts.push({
          id: nc.id,
          label: nc.label,
          parentId: nc.parentId,
          mastery: 50,
          touches: 0,
          lastTouched: Date.now()
        });
      }
    }
  }

  for (const d of signal.deltas || []) {
    const idx = concepts.findIndex((c) => c.id === d.conceptId);
    if (idx === -1) {
      concepts.push({
        id: d.conceptId,
        label: signal.newConcepts?.find((n) => n.id === d.conceptId)?.label || d.conceptId,
        mastery: clamp(50 + d.delta),
        touches: 1,
        lastTouched: Date.now(),
        notes: d.reason
      });
    } else {
      concepts[idx] = {
        ...concepts[idx],
        mastery: clamp(concepts[idx].mastery + d.delta),
        touches: concepts[idx].touches + 1,
        lastTouched: Date.now(),
        notes: d.reason || concepts[idx].notes
      };
    }
  }

  const tutorMessage: Message = {
    id: uid('m'),
    role: 'tutor',
    text: tutorReply,
    ts: Date.now(),
    conceptsTouched: signal.focusConceptId ? [signal.focusConceptId] : undefined,
    signal
  };

  return { ...session, concepts, messages: [...session.messages, tutorMessage] };
}

export function appendStudentTurn(session: Session, text: string): Session {
  const m: Message = { id: uid('m'), role: 'student', text, ts: Date.now() };
  return { ...session, messages: [...session.messages, m] };
}

export function newSession(opts: { topic: string; source: Session['source']; imageDataUrl?: string; detectedSummary?: string; teacherLinkId?: string }): Session {
  return {
    id: uid('sess'),
    topic: opts.topic,
    source: opts.source,
    createdAt: Date.now(),
    imageDataUrl: opts.imageDataUrl,
    detectedSummary: opts.detectedSummary,
    messages: [],
    concepts: [],
    justTellMeUses: 0,
    teacherLinkId: opts.teacherLinkId
  };
}

/* -------------------------- spaced repetition ---------------------------- */

export function scheduleReview(item: ReviewItem, result: 'again' | 'hard' | 'good' | 'easy'): ReviewItem {
  let { intervalDays, ease } = item;
  if (result === 'again') {
    intervalDays = 1;
    ease = Math.max(1.3, ease - 0.2);
  } else if (result === 'hard') {
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    ease = Math.max(1.3, ease - 0.05);
  } else if (result === 'good') {
    intervalDays = Math.max(2, Math.round(intervalDays * ease));
  } else {
    intervalDays = Math.max(3, Math.round(intervalDays * ease * 1.3));
    ease = Math.min(3.0, ease + 0.05);
  }
  return {
    ...item,
    intervalDays,
    ease,
    dueAt: Date.now() + intervalDays * 24 * 60 * 60 * 1000,
    history: [...item.history, { ts: Date.now(), result }]
  };
}

export function ConceptByID(concepts: Concept[], id?: string) {
  return id ? concepts.find((c) => c.id === id) : undefined;
}
