export type Role = 'tutor' | 'student' | 'system';

export interface Message {
  id: string;
  role: Role;
  text: string;
  conceptsTouched?: string[];
  ts: number;
  /** Tutor's internal evaluation of the most recent student turn. */
  signal?: TutorSignal;
}

export interface TutorSignal {
  /** Probing question to ask next. */
  probe: string;
  /** Identifier of the sub-concept being probed (matches Concept.id). */
  focusConceptId?: string;
  /** Per-concept deltas to apply, in mastery-points (-100..+100). */
  deltas: { conceptId: string; delta: number; reason: string }[];
  /** New concepts the tutor wants to add to the map. */
  newConcepts?: { id: string; label: string; parentId?: string; rationale?: string }[];
  /** Whether the AI has decided the student has mastered the topic enough to wrap up. */
  done?: boolean;
  /** Friendly summary of what the tutor inferred (used in dev console). */
  rationale?: string;
}

export interface Concept {
  id: string;
  label: string;
  parentId?: string;
  /** 0..100 */
  mastery: number;
  touches: number;
  lastTouched: number;
  notes?: string;
}

export interface Session {
  id: string;
  topic: string;
  source: 'photo' | 'topic' | 'teacher-link';
  createdAt: number;
  imageDataUrl?: string;
  detectedSummary?: string;
  messages: Message[];
  concepts: Concept[];
  justTellMeUses: number;
  teacherLinkId?: string;
}

export interface ReviewItem {
  id: string;
  conceptId: string;
  conceptLabel: string;
  question: string;
  expectedKeyword?: string;
  dueAt: number;
  intervalDays: number;
  ease: number;
  history: { ts: number; result: 'again' | 'hard' | 'good' | 'easy' }[];
}

export interface TeacherLink {
  id: string;
  teacher: string;
  className: string;
  topic: string;
  pedagogicalStyle: string;
  lessonNotes: string;
  createdAt: number;
  studentSnapshots: {
    studentName: string;
    avgMastery: number;
    weakest: { label: string; mastery: number }[];
    sessions: number;
    lastActive: number;
  }[];
}
