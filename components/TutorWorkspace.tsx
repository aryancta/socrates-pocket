'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Send,
  ShieldAlert,
  Sparkles,
  Volume2,
  Mic,
  MicOff,
  X,
  Plus,
  Image as ImageIcon,
  RefreshCw,
  ScrollText
} from 'lucide-react';
import { useActiveSessionId, useApiKeys, useReviews, useSessions, applySignalToSession, appendStudentTurn, newSession, useTeacherLinks } from '@/lib/store';
import { ConceptMasteryMap } from '@/components/ConceptMasteryMap';
import { ChatBubble } from '@/components/ChatBubble';
import { JustTellMeButton } from '@/components/JustTellMeButton';
import { toast } from '@/components/Toaster';
import { cn, uid } from '@/lib/utils';
import type { Session } from '@/lib/types';
import { SEED_SESSION } from '@/lib/seed';

export function TutorWorkspace() {
  const [sessions, setSessions] = useSessions();
  const [activeId, setActiveId] = useActiveSessionId();
  const [keys] = useApiKeys();
  const [reviews, setReviews] = useReviews();
  const [teacherLinks] = useTeacherLinks();

  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [voice, setVoice] = useState<{ listening: boolean; supported: boolean }>({ listening: false, supported: false });
  const recognitionRef = useRef<any>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const session: Session = useMemo(
    () => sessions.find((s) => s.id === activeId) || sessions[0] || SEED_SESSION,
    [sessions, activeId]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setVoice((v) => ({ ...v, supported: !!SR }));
  }, []);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: 'smooth' });
  }, [session.messages.length, pending]);

  useEffect(() => {
    if (!sessions.length) {
      setSessions([SEED_SESSION]);
      setActiveId(SEED_SESSION.id);
    }
  }, [sessions, setSessions, setActiveId]);

  async function callTutor(systemNote?: string) {
    setPending(true);
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(keys.gemini ? { 'x-user-gemini-key': keys.gemini } : {})
        },
        body: JSON.stringify({
          topic: session.topic,
          detectedSummary: session.detectedSummary,
          messages: session.messages,
          concepts: session.concepts,
          imageDataUrl: session.imageDataUrl,
          systemNote
        })
      });
      const data = await res.json();
      const updated = applySignalToSession(session, data.signal, data.reply);
      const next = sessions.map((s) => (s.id === session.id ? updated : s));
      setSessions(next);

      // Auto-enqueue weak concepts (mastery <50, not already in deck) into spaced rep
      const weak = updated.concepts.filter((c) => c.mastery < 50);
      const newReviews = weak
        .filter((c) => !reviews.find((r) => r.conceptId === c.id))
        .map((c) => ({
          id: uid('rev'),
          conceptId: c.id,
          conceptLabel: c.label,
          question: synthMicroQuestion(c.label),
          dueAt: Date.now() + 24 * 60 * 60 * 1000,
          intervalDays: 1,
          ease: 2.4,
          history: []
        }));
      if (newReviews.length) {
        setReviews([...reviews, ...newReviews]);
        toast(`Added ${newReviews.length} weak concept${newReviews.length > 1 ? 's' : ''} to your spaced-repetition deck`, 'success');
      }

      if (data.source === 'mock' && !keys.gemini) {
        // Soft hint, only on first turn
        if (session.messages.length <= 1) {
          toast('Running in offline demo mode — add a Gemini key in Settings for the full tutor.', 'info');
        }
      }
    } catch (e) {
      toast('Tutor temporarily unreachable. Try again.', 'danger');
    } finally {
      setPending(false);
    }
  }

  async function handleSend() {
    const text = draft.trim();
    if (!text || pending) return;
    setDraft('');
    const updated = appendStudentTurn(session, text);
    const next = sessions.map((s) => (s.id === session.id ? updated : s));
    setSessions(next);
    setTimeout(() => callTutor(), 50);
  }

  async function handleJustTellMe() {
    if (pending) return;
    const updated: Session = {
      ...session,
      justTellMeUses: session.justTellMeUses + 1,
      messages: [
        ...session.messages,
        { id: uid('m'), role: 'student' as const, text: 'Just tell me the answer.', ts: Date.now() }
      ]
    };
    const next = sessions.map((s) => (s.id === session.id ? updated : s));
    setSessions(next);
    toast('You took the hint — mastery dropped on this concept.', 'warn');
    setTimeout(() => callTutor('JUST_TELL_ME pressed by student.'), 50);
  }

  function speakLast() {
    const last = [...session.messages].reverse().find((m) => m.role === 'tutor');
    if (!last || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast('Voice not supported in this browser.', 'warn');
      return;
    }
    const u = new SpeechSynthesisUtterance(last.text);
    u.rate = 0.96;
    u.pitch = 1.0;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  function toggleListen() {
    if (!voice.supported) {
      toast('Voice input is not available in this browser.', 'warn');
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!recognitionRef.current) {
      const r = new SR();
      r.continuous = false;
      r.interimResults = true;
      r.lang = 'en-IN';
      r.onresult = (ev: any) => {
        const transcript = Array.from(ev.results)
          .map((r: any) => r[0].transcript)
          .join(' ');
        setDraft(transcript);
      };
      r.onend = () => setVoice((v) => ({ ...v, listening: false }));
      recognitionRef.current = r;
    }
    const r = recognitionRef.current;
    if (voice.listening) {
      r.stop();
      setVoice((v) => ({ ...v, listening: false }));
    } else {
      try {
        r.start();
        setVoice((v) => ({ ...v, listening: true }));
      } catch {}
    }
  }

  async function startNewSessionFromSetup(payload: { topic: string; imageDataUrl?: string; teacherLinkId?: string }) {
    setShowSetup(false);
    let detectedSummary: string | undefined;
    let topic = payload.topic;
    if (payload.imageDataUrl || payload.topic) {
      try {
        const res = await fetch('/api/extract', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(keys.gemini ? { 'x-user-gemini-key': keys.gemini } : {})
          },
          body: JSON.stringify({ imageDataUrl: payload.imageDataUrl, topic: payload.topic })
        });
        const data = await res.json();
        detectedSummary = data.summary;
        if (!topic && data.topic) topic = data.topic;
      } catch {}
    }
    const fresh = newSession({
      topic: topic || 'New Socratic session',
      source: payload.imageDataUrl ? 'photo' : payload.teacherLinkId ? 'teacher-link' : 'topic',
      imageDataUrl: payload.imageDataUrl,
      detectedSummary,
      teacherLinkId: payload.teacherLinkId
    });
    const next = [fresh, ...sessions];
    setSessions(next);
    setActiveId(fresh.id);
    // Kick off the opener immediately
    setTimeout(() => {
      const ev = new Event('socratic_open');
      window.dispatchEvent(ev);
      // We can't pass closure session — call API directly with the new session.
      kickOpener(fresh, keys.gemini, (turned) => {
        const merged = next.map((s) => (s.id === fresh.id ? turned : s));
        setSessions(merged);
      });
    }, 100);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)_320px]">
      {/* Sidebar: sessions */}
      <aside className="panel flex flex-col p-3 lg:max-h-[calc(100vh-7rem)] lg:sticky lg:top-20">
        <div className="flex items-center justify-between px-1 pb-2">
          <span className="label">Sessions</span>
          <button onClick={() => setShowSetup(true)} className="btn-ghost px-2 py-1 text-xs">
            <Plus className="h-3.5 w-3.5" /> New
          </button>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto scrollbar-quiet">
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className={cn(
                'w-full rounded-lg px-3 py-2 text-left text-sm transition-colors',
                s.id === activeId ? 'bg-socratic text-white shadow-sm' : 'hover:bg-ink-100/60'
              )}
            >
              <div className="line-clamp-1 font-medium">{s.topic}</div>
              <div className={cn('mt-0.5 text-[11px]', s.id === activeId ? 'text-white/80' : 'text-ink-500')}>
                {s.messages.length} turns · {s.concepts.length} concepts
              </div>
            </button>
          ))}
        </div>
        <button onClick={() => setShowSetup(true)} className="btn-primary mt-3 w-full">
          <Camera className="h-4 w-4" /> Snap a new page
        </button>
      </aside>

      {/* Main chat */}
      <section className="panel-elevated flex min-h-[70vh] flex-col">
        <SessionHeader session={session} pending={pending} onSpeak={speakLast} />

        <div ref={scrollerRef} className="flex-1 space-y-3 overflow-y-auto p-4 scrollbar-quiet">
          {session.messages.length === 0 && (
            <EmptyState onStart={() => callTutor()} />
          )}
          {session.messages.map((m) => (
            <ChatBubble key={m.id} message={m} />
          ))}
          {pending && (
            <div className="flex items-center gap-2 px-3 py-2 text-sm text-ink-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-socratic" />
              Socrates is thinking…
            </div>
          )}
        </div>

        <div className="border-t border-ink-200/70 bg-parchment-50/60 p-3">
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Answer in your own words. Don't worry about being right — that's the whole point."
              className="input min-h-[48px] flex-1 resize-none"
              rows={2}
            />
            <button
              onClick={toggleListen}
              title={voice.supported ? 'Voice input' : 'Voice not supported'}
              className={cn('btn', voice.listening ? 'animate-pulse-glow bg-mastery-red text-white' : 'btn-secondary')}
            >
              {voice.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <button onClick={handleSend} className="btn-primary" disabled={pending || !draft.trim()}>
              <Send className="h-4 w-4" /> Send
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-500">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Hint: the AI <b>won't</b> give you the answer. Reason out loud.</span>
            </div>
            <JustTellMeButton onConfirm={handleJustTellMe} uses={session.justTellMeUses} />
          </div>
        </div>
      </section>

      {/* Right rail: mastery */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto scrollbar-quiet">
        <ConceptMasteryMap concepts={session.concepts} focusId={[...session.messages].reverse().find((m) => m.role === 'tutor')?.signal?.focusConceptId} />
        <SourcePanel session={session} />
      </aside>

      {showSetup && (
        <NewSessionDialog
          onClose={() => setShowSetup(false)}
          onStart={startNewSessionFromSetup}
          teacherLinks={teacherLinks}
        />
      )}
    </div>
  );
}

async function kickOpener(s: Session, apiKey: string | undefined, onDone: (s: Session) => void) {
  try {
    const res = await fetch('/api/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { 'x-user-gemini-key': apiKey } : {})
      },
      body: JSON.stringify({
        topic: s.topic,
        detectedSummary: s.detectedSummary,
        messages: [],
        concepts: [],
        imageDataUrl: s.imageDataUrl
      })
    });
    const data = await res.json();
    onDone(applySignalToSession(s, data.signal, data.reply));
  } catch {}
}

function SessionHeader({ session, pending, onSpeak }: { session: Session; pending: boolean; onSpeak: () => void }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-200/70 px-4 py-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs text-ink-500">
          <Sparkles className="h-3.5 w-3.5" />
          {session.source === 'photo' ? 'From textbook photo' : session.source === 'teacher-link' ? 'Teacher tutor link' : 'Topic mode'}
        </div>
        <div className="line-clamp-1 font-display text-xl text-ink-800">{session.topic}</div>
        {session.detectedSummary && (
          <p className="mt-0.5 line-clamp-2 text-xs text-ink-500">{session.detectedSummary}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onSpeak} className="btn-ghost" title="Read tutor's last reply aloud">
          <Volume2 className="h-4 w-4" />
        </button>
        {pending && <RefreshCw className="h-4 w-4 animate-spin text-ink-400" />}
      </div>
    </div>
  );
}

function EmptyState({ onStart }: { onStart: () => void }) {
  return (
    <div className="grid place-items-center py-10 text-center">
      <div className="max-w-md">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-socratic/10 text-socratic">
          <ScrollText className="h-6 w-6" />
        </div>
        <h3 className="heading-display mt-3 text-2xl">Ready when you are.</h3>
        <p className="mt-1 text-sm text-ink-600">
          The tutor will open with a probing question, not a lecture. You only need to think out loud.
        </p>
        <button onClick={onStart} className="btn-primary mt-4">
          <Sparkles className="h-4 w-4" /> Begin the dialogue
        </button>
      </div>
    </div>
  );
}

function SourcePanel({ session }: { session: Session }) {
  return (
    <div className="panel p-4">
      <div className="label mb-2">Source</div>
      {session.imageDataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={session.imageDataUrl} alt="Textbook page" className="rounded-lg border border-ink-200" />
      ) : (
        <div className="rounded-lg border border-dashed border-ink-200 bg-parchment-50/70 p-4 text-center text-xs text-ink-500">
          <ImageIcon className="mx-auto mb-2 h-5 w-5" />
          No image — text-only session.
        </div>
      )}
      {session.detectedSummary && (
        <p className="mt-3 text-xs text-ink-600">{session.detectedSummary}</p>
      )}
    </div>
  );
}

function NewSessionDialog({
  onClose,
  onStart,
  teacherLinks
}: {
  onClose: () => void;
  onStart: (p: { topic: string; imageDataUrl?: string; teacherLinkId?: string }) => void;
  teacherLinks: { id: string; topic: string; className: string }[];
}) {
  const [topic, setTopic] = useState('');
  const [image, setImage] = useState<string | undefined>();
  const [tab, setTab] = useState<'photo' | 'topic' | 'teacher'>('photo');
  const fileRef = useRef<HTMLInputElement>(null);

  function onFile(f?: File | null) {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(f);
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink-900/40 p-4">
      <div className="panel-elevated w-full max-w-xl animate-fade-in">
        <div className="flex items-center justify-between border-b border-ink-200/70 px-4 py-3">
          <div className="font-display text-lg">Start a new Socratic session</div>
          <button onClick={onClose} className="btn-ghost p-1">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-4 pt-3">
          <div className="flex gap-1 rounded-lg border border-ink-200 bg-white/60 p-1 text-xs">
            <TabBtn active={tab === 'photo'} onClick={() => setTab('photo')}>📷 Snap a page</TabBtn>
            <TabBtn active={tab === 'topic'} onClick={() => setTab('topic')}>✏️ Just a topic</TabBtn>
            <TabBtn active={tab === 'teacher'} onClick={() => setTab('teacher')}>🎓 Teacher link</TabBtn>
          </div>
        </div>
        <div className="space-y-3 p-4">
          {tab === 'photo' && (
            <div>
              <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={(e) => onFile(e.target.files?.[0])} className="hidden" />
              <button onClick={() => fileRef.current?.click()} className="btn-secondary w-full">
                <Camera className="h-4 w-4" /> Choose / Capture textbook photo
              </button>
              {image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="preview" className="mt-3 max-h-48 w-full rounded-lg border border-ink-200 object-contain" />
              )}
              <div>
                <label className="label mt-3">Optional: name the topic</label>
                <input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Newton's Second Law" />
              </div>
            </div>
          )}
          {tab === 'topic' && (
            <div>
              <label className="label">Topic or question</label>
              <input
                className="input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Why is the sky blue? · Photosynthesis · Calculate F = ma for…"
                autoFocus
              />
              <p className="mt-2 text-xs text-ink-500">No photo? No problem. Type the topic and the tutor will probe you on it.</p>
            </div>
          )}
          {tab === 'teacher' && (
            <div className="space-y-2">
              <label className="label">Pick a teacher's tutor link</label>
              {teacherLinks.length === 0 && (
                <p className="text-xs text-ink-500">No teacher links yet. Ask your teacher for one, or create one in the teacher dashboard.</p>
              )}
              {teacherLinks.map((tl) => (
                <button
                  key={tl.id}
                  onClick={() => onStart({ topic: tl.topic, teacherLinkId: tl.id })}
                  className="w-full rounded-lg border border-ink-200 bg-white/70 px-3 py-2 text-left text-sm hover:border-socratic"
                >
                  <div className="font-medium">{tl.topic}</div>
                  <div className="text-xs text-ink-500">{tl.className}</div>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-ink-200/70 px-4 py-3">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          {(tab === 'photo' || tab === 'topic') && (
            <button
              onClick={() => onStart({ topic: topic || (tab === 'photo' ? 'Textbook page' : 'Topic'), imageDataUrl: image })}
              className="btn-primary"
              disabled={tab === 'photo' && !image && !topic}
            >
              <Sparkles className="h-4 w-4" /> Start tutoring
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
        active ? 'bg-socratic text-white shadow-sm' : 'text-ink-600 hover:bg-ink-100/60'
      )}
    >
      {children}
    </button>
  );
}

function synthMicroQuestion(label: string) {
  return `In one sentence — explain "${label}" as if you were teaching it to a friend who has never heard of it.`;
}
