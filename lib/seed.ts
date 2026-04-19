import type { Concept, Message, ReviewItem, Session, TeacherLink } from './types';

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

export const SEED_CONCEPTS: Concept[] = [
  { id: 'newtons-second-law', label: "Newton's Second Law", mastery: 62, touches: 4, lastTouched: now - day, notes: 'Knows F=ma but mixes weight & mass.' },
  { id: 'force', label: 'Force', parentId: 'newtons-second-law', mastery: 78, touches: 5, lastTouched: now - day },
  { id: 'mass-acceleration-link', label: 'Mass ↔ Acceleration', parentId: 'newtons-second-law', mastery: 38, touches: 3, lastTouched: now - 2 * day, notes: 'Says heavier = needs more force, but cannot articulate why a/m is inverse.' },
  { id: 'net-force', label: 'Net Force vs Applied Force', parentId: 'newtons-second-law', mastery: 22, touches: 2, lastTouched: now - 3 * day, notes: 'Forgets to subtract friction.' },
  { id: 'free-body-diagram', label: 'Free-Body Diagrams', parentId: 'newtons-second-law', mastery: 55, touches: 3, lastTouched: now - 2 * day },
  { id: 'mole-concept', label: 'Mole Concept', mastery: 70, touches: 6, lastTouched: now - 4 * day },
  { id: 'photosynthesis', label: 'Photosynthesis: Light Reactions', mastery: 44, touches: 2, lastTouched: now - 5 * day }
];

export const SEED_MESSAGES: Message[] = [
  {
    id: 'm1',
    role: 'tutor',
    text: "Before I say anything — if I push a shopping cart and a truck with the same force, what happens and why?",
    ts: now - 6 * 60 * 1000,
    conceptsTouched: ['newtons-second-law']
  },
  {
    id: 'm2',
    role: 'student',
    text: 'The truck moves slower because it has more weight pushing it down.',
    ts: now - 5 * 60 * 1000
  },
  {
    id: 'm3',
    role: 'tutor',
    text: "Interesting — you used the word force correctly, but you said 'weight'. In this push, weight (mg) acts downward, not along your push. Is the resistance really weight, or is it something more fundamental?",
    ts: now - 4 * 60 * 1000,
    conceptsTouched: ['mass-acceleration-link']
  },
  {
    id: 'm4',
    role: 'student',
    text: 'Oh — I think I meant mass. The truck has more mass so the same force gives less acceleration.',
    ts: now - 3 * 60 * 1000
  },
  {
    id: 'm5',
    role: 'tutor',
    text: "Now you're reconstructing it. Quick check: a 2 kg trolley pushed with 10 N — what acceleration, and why does it not depend on how long you push?",
    ts: now - 2 * 60 * 1000,
    conceptsTouched: ['newtons-second-law']
  }
];

export const SEED_SESSION: Session = {
  id: 'seed-session',
  topic: "Newton's Second Law (Class 11 Physics, NCERT Ch. 5)",
  source: 'photo',
  createdAt: now - 7 * 60 * 1000,
  detectedSummary:
    "Photo identified: NCERT Class 11 Physics, Chapter 5 — 'Laws of Motion'. Page discusses Newton's Second Law (F = ma), the distinction between mass and weight, and a worked example of a 2 kg trolley.",
  messages: SEED_MESSAGES,
  concepts: SEED_CONCEPTS,
  justTellMeUses: 0
};

export const SEED_REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    conceptId: 'mass-acceleration-link',
    conceptLabel: 'Mass ↔ Acceleration',
    question: 'A 4 kg cart accelerates at 2 m/s² when pushed. With the same force, what is the acceleration of an 8 kg cart?',
    expectedKeyword: '1',
    dueAt: now - 1 * day,
    intervalDays: 1,
    ease: 2.3,
    history: [{ ts: now - 3 * day, result: 'hard' }]
  },
  {
    id: 'r2',
    conceptId: 'net-force',
    conceptLabel: 'Net Force vs Applied Force',
    question: 'You push a 5 kg box with 20 N. Friction opposes you with 8 N. What net force determines its acceleration?',
    expectedKeyword: '12',
    dueAt: now,
    intervalDays: 2,
    ease: 2.5,
    history: [{ ts: now - 5 * day, result: 'good' }]
  },
  {
    id: 'r3',
    conceptId: 'photosynthesis',
    conceptLabel: 'Photosynthesis: Light Reactions',
    question: 'In one sentence — where exactly inside the chloroplast do the light-dependent reactions take place, and why there?',
    expectedKeyword: 'thylakoid',
    dueAt: now + 1 * day,
    intervalDays: 4,
    ease: 2.6,
    history: []
  },
  {
    id: 'r4',
    conceptId: 'mole-concept',
    conceptLabel: 'Mole Concept',
    question: 'Without a calculator: how many molecules in 0.5 mol of CO₂?',
    expectedKeyword: '3.011',
    dueAt: now + 2 * day,
    intervalDays: 6,
    ease: 2.7,
    history: [{ ts: now - 7 * day, result: 'good' }]
  }
];

export const SEED_TEACHER_LINKS: TeacherLink[] = [
  {
    id: 'tl_demo_class11a',
    teacher: 'Mrs. Priya Iyer',
    className: 'Class 11-A Physics',
    topic: "Newton's Laws of Motion (Chapter 5, NCERT)",
    pedagogicalStyle:
      'Real-world examples first (Mumbai local trains, cricket bat-ball), then formal definition. Encourage students to draw free-body diagrams BEFORE writing equations. Mistakes are evidence — never shame a wrong answer.',
    lessonNotes:
      "By Friday students must (a) state Newton's Second Law in their own words, (b) distinguish mass vs weight, and (c) solve 3-body pulley problems including friction.",
    createdAt: now - 5 * day,
    studentSnapshots: [
      { studentName: 'Aarav S.', avgMastery: 78, weakest: [{ label: 'Net Force vs Applied Force', mastery: 41 }], sessions: 6, lastActive: now - 2 * 60 * 60 * 1000 },
      { studentName: 'Diya M.', avgMastery: 64, weakest: [{ label: 'Mass ↔ Acceleration', mastery: 28 }, { label: 'Free-Body Diagrams', mastery: 49 }], sessions: 4, lastActive: now - 6 * 60 * 60 * 1000 },
      { studentName: 'Rohan K.', avgMastery: 88, weakest: [{ label: 'Net Force vs Applied Force', mastery: 71 }], sessions: 9, lastActive: now - 30 * 60 * 1000 },
      { studentName: 'Ishita P.', avgMastery: 52, weakest: [{ label: 'Newton’s Second Law', mastery: 35 }, { label: 'Mass ↔ Acceleration', mastery: 22 }], sessions: 3, lastActive: now - day },
      { studentName: 'Vikram T.', avgMastery: 71, weakest: [{ label: 'Free-Body Diagrams', mastery: 52 }], sessions: 5, lastActive: now - 3 * 60 * 60 * 1000 },
      { studentName: 'Meera R.', avgMastery: 83, weakest: [{ label: 'Mass ↔ Acceleration', mastery: 66 }], sessions: 7, lastActive: now - 90 * 60 * 1000 }
    ]
  },
  {
    id: 'tl_demo_neet',
    teacher: 'Mr. Arjun Banerjee',
    className: 'NEET Crash Course — Biology',
    topic: 'Photosynthesis: Light & Dark Reactions',
    pedagogicalStyle: 'Diagram-first. Every answer must reference a part of the chloroplast. Use NEET 2021–2024 PYQs as probes.',
    lessonNotes: 'Master the Z-scheme. Students must explain *why* PS-II precedes PS-I despite the names.',
    createdAt: now - 11 * day,
    studentSnapshots: [
      { studentName: 'Anaya G.', avgMastery: 74, weakest: [{ label: 'Z-scheme directionality', mastery: 48 }], sessions: 8, lastActive: now - 4 * 60 * 60 * 1000 },
      { studentName: 'Kabir N.', avgMastery: 59, weakest: [{ label: 'PS-II → PS-I logic', mastery: 31 }], sessions: 5, lastActive: now - day }
    ]
  }
];
