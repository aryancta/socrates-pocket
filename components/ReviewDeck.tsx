'use client';

import { useMemo, useState } from 'react';
import { Repeat, Sparkles, Clock, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useReviews, scheduleReview } from '@/lib/store';
import type { ReviewItem } from '@/lib/types';
import { toast } from '@/components/Toaster';
import { cn } from '@/lib/utils';

const day = 24 * 60 * 60 * 1000;

export function ReviewDeck() {
  const [reviews, setReviews] = useReviews();
  const [showAnswer, setShowAnswer] = useState(false);
  const [draft, setDraft] = useState('');
  const [done, setDone] = useState<string[]>([]);

  const due = useMemo(
    () => reviews.filter((r) => r.dueAt <= Date.now() && !done.includes(r.id)).sort((a, b) => a.dueAt - b.dueAt),
    [reviews, done]
  );

  const upcoming = useMemo(
    () => reviews.filter((r) => r.dueAt > Date.now()).sort((a, b) => a.dueAt - b.dueAt),
    [reviews]
  );

  const current = due[0];

  function rate(result: 'again' | 'hard' | 'good' | 'easy') {
    if (!current) return;
    const updated = scheduleReview(current, result);
    setReviews(reviews.map((r) => (r.id === current.id ? updated : r)));
    setDone((d) => [...d, current.id]);
    setShowAnswer(false);
    setDraft('');
    toast(`Scheduled next review in ${updated.intervalDays} day${updated.intervalDays > 1 ? 's' : ''}`, 'success');
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="panel-elevated p-5">
        <div className="flex items-center justify-between">
          <div className="label">Due now</div>
          <span className="chip">
            <Repeat className="h-3 w-3" /> {due.length} card{due.length !== 1 ? 's' : ''}
          </span>
        </div>

        {!current ? (
          <DoneState onReset={() => setDone([])} />
        ) : (
          <div className="mt-4 rounded-xl border border-ink-200 bg-parchment-50/70 p-5">
            <div className="text-xs uppercase tracking-wider text-ink-500">{current.conceptLabel}</div>
            <div className="mt-2 font-display text-xl text-ink-800">{current.question}</div>

            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type your answer in your own words…"
              className="input mt-4 min-h-[80px] resize-none"
            />

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button onClick={() => setShowAnswer((s) => !s)} className="btn-secondary">
                {showAnswer ? 'Hide hint' : 'Reveal hint'}
              </button>
              {showAnswer && (
                <span className="rounded-md bg-amber-100 px-2 py-1 text-xs text-amber-900">
                  Hint keyword: <b>{current.expectedKeyword || '(reason it through)'}</b>
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <RateBtn label="Again" sub="<1d" tone="red" onClick={() => rate('again')} />
              <RateBtn label="Hard" sub="≈1d" tone="amber" onClick={() => rate('hard')} />
              <RateBtn label="Good" sub={`+${Math.max(2, Math.round(current.intervalDays * current.ease))}d`} tone="emerald" onClick={() => rate('good')} />
              <RateBtn label="Easy" sub={`+${Math.max(3, Math.round(current.intervalDays * current.ease * 1.3))}d`} tone="indigo" onClick={() => rate('easy')} />
            </div>
          </div>
        )}

        <div className="mt-6">
          <div className="label">Upcoming</div>
          <div className="mt-2 space-y-2">
            {upcoming.map((r) => (
              <UpcomingRow key={r.id} r={r} />
            ))}
            {!upcoming.length && (
              <div className="rounded-md border border-dashed border-ink-200 p-4 text-center text-xs text-ink-500">
                Nothing scheduled. Tutor more — weak concepts auto-enqueue here.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="panel p-5">
          <div className="label flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Why this works
          </div>
          <p className="mt-2 text-sm text-ink-600">
            Spaced repetition is the most well-replicated finding in learning science. By
            re-testing you at expanding intervals, this deck pushes weak nodes from your
            short-term memory into durable long-term memory in a fraction of the study time.
          </p>
        </div>
        <div className="panel p-5">
          <div className="label">Today's stats</div>
          <ul className="mt-2 space-y-1 text-sm text-ink-700">
            <li>• {reviews.length} cards in deck</li>
            <li>• {due.length} due now</li>
            <li>• {upcoming.length} scheduled later</li>
            <li>• Avg ease factor: {(reviews.reduce((s, r) => s + r.ease, 0) / Math.max(1, reviews.length)).toFixed(2)}</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

function RateBtn({ label, sub, tone, onClick }: { label: string; sub: string; tone: 'red' | 'amber' | 'emerald' | 'indigo'; onClick: () => void }) {
  const tones: Record<string, string> = {
    red: 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200',
    amber: 'bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-200',
    emerald: 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border-emerald-200',
    indigo: 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border-indigo-200'
  };
  return (
    <button onClick={onClick} className={cn('rounded-lg border px-3 py-2 text-left transition-colors', tones[tone])}>
      <div className="text-sm font-semibold">{label}</div>
      <div className="text-[11px] opacity-80">{sub}</div>
    </button>
  );
}

function UpcomingRow({ r }: { r: ReviewItem }) {
  const dueIn = Math.max(0, Math.round((r.dueAt - Date.now()) / day));
  return (
    <div className="flex items-center justify-between rounded-md border border-ink-200 bg-white/70 p-2 text-xs">
      <div className="min-w-0">
        <div className="line-clamp-1 font-medium text-ink-800">{r.conceptLabel}</div>
        <div className="line-clamp-1 text-ink-500">{r.question}</div>
      </div>
      <div className="ml-3 flex shrink-0 items-center gap-1 text-ink-500">
        <Clock className="h-3 w-3" /> in {dueIn}d
      </div>
    </div>
  );
}

function DoneState({ onReset }: { onReset: () => void }) {
  return (
    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-6 text-center">
      <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
      <div className="mt-2 font-display text-xl">All done for now.</div>
      <p className="text-sm text-ink-600">Come back tomorrow — your brain consolidates between reviews.</p>
      <button onClick={onReset} className="btn-secondary mt-3">
        <ChevronRight className="h-4 w-4" /> Re-cycle today's deck
      </button>
    </div>
  );
}
