'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useSessions } from '@/lib/store';
import { masteryLabel } from '@/lib/utils';
import type { Concept } from '@/lib/types';
import { Activity, ArrowRight, Sparkles } from 'lucide-react';

export function MasteryDashboard() {
  const [sessions] = useSessions();

  const merged = useMemo<Concept[]>(() => {
    const map = new Map<string, Concept>();
    for (const s of sessions) {
      for (const c of s.concepts) {
        const prev = map.get(c.id);
        if (!prev) map.set(c.id, { ...c });
        else {
          map.set(c.id, {
            ...prev,
            mastery: Math.round((prev.mastery * prev.touches + c.mastery * c.touches) / Math.max(1, prev.touches + c.touches)),
            touches: prev.touches + c.touches,
            lastTouched: Math.max(prev.lastTouched, c.lastTouched),
            notes: c.notes || prev.notes
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.mastery - b.mastery);
  }, [sessions]);

  const overall = merged.length ? Math.round(merged.reduce((s, c) => s + c.mastery, 0) / merged.length) : 0;
  const weakest = merged.slice(0, 5);
  const strongest = [...merged].reverse().slice(0, 5);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="panel-elevated p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="label">Overall mastery</div>
            <div className="font-display text-4xl text-ink-800">{overall}%</div>
            <div className="text-xs text-ink-500">{merged.length} concepts touched across {sessions.length} sessions</div>
          </div>
          <Link href="/tutor" className="btn-primary">
            <Sparkles className="h-4 w-4" /> Tutor more
          </Link>
        </div>

        <div className="mt-5">
          <div className="label mb-2">Live heatmap</div>
          <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-12 md:grid-cols-16">
            {merged.map((c) => (
              <div
                key={c.id}
                title={`${c.label}: ${Math.round(c.mastery)}%`}
                className="aspect-square rounded-md"
                style={{ background: heat(c.mastery) }}
              />
            ))}
            {merged.length === 0 && (
              <div className="col-span-full rounded-md border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
                Start a tutoring session to populate your map.
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Panel title="Weakest concepts" tone="red">
            {weakest.map((c) => <Row key={c.id} c={c} />)}
            {!weakest.length && <Empty />}
          </Panel>
          <Panel title="Strongest concepts" tone="green">
            {strongest.map((c) => <Row key={c.id} c={c} />)}
            {!strongest.length && <Empty />}
          </Panel>
        </div>
      </section>

      <section className="space-y-4">
        <div className="panel p-5">
          <div className="label flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5" /> Per-session breakdown
          </div>
          <div className="mt-3 space-y-3">
            {sessions.map((s) => {
              const avg = s.concepts.length ? Math.round(s.concepts.reduce((a, c) => a + c.mastery, 0) / s.concepts.length) : 0;
              return (
                <div key={s.id} className="rounded-lg border border-ink-200 bg-white/70 p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="line-clamp-1 font-medium">{s.topic}</span>
                    <span className="chip">{avg}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
                    <div className="h-1.5 rounded-full" style={{ width: `${avg}%`, background: heat(avg) }} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-500">
                    <span>{s.concepts.length} concepts · {s.messages.length} turns</span>
                    {s.justTellMeUses > 0 && <span className="text-mastery-red">"Just Tell Me" used {s.justTellMeUses}×</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel p-5">
          <div className="label">What this means</div>
          <p className="mt-2 text-sm text-ink-600">
            Mastery is inferred turn-by-turn from <em>how</em> you reason — not whether
            you got the right answer. A concept turns green only after you've reconstructed
            it in your own words.
          </p>
          <Link href="/review" className="btn-secondary mt-3">
            Review your weak nodes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

function Panel({ title, tone, children }: { title: string; tone: 'red' | 'green'; children: React.ReactNode }) {
  const ring = tone === 'red' ? 'border-red-200 bg-red-50/40' : 'border-emerald-200 bg-emerald-50/40';
  return (
    <div className={'rounded-xl border p-3 ' + ring}>
      <div className="label mb-2">{title}</div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({ c }: { c: Concept }) {
  return (
    <div className="rounded-md border border-ink-200 bg-white/80 p-2">
      <div className="flex items-center justify-between text-xs">
        <span className="line-clamp-1">{c.label}</span>
        <span className="text-ink-500">{Math.round(c.mastery)} · {masteryLabel(c.mastery)}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
        <div className="h-1.5 rounded-full" style={{ width: `${c.mastery}%`, background: heat(c.mastery) }} />
      </div>
    </div>
  );
}

function Empty() {
  return <div className="text-xs text-ink-500">Nothing here yet — keep tutoring.</div>;
}

function heat(v: number) {
  if (v >= 75) return 'rgba(22,163,74,0.85)';
  if (v >= 55) return 'rgba(101,163,13,0.85)';
  if (v >= 40) return 'rgba(245,158,11,0.85)';
  return 'rgba(220,38,38,0.85)';
}
