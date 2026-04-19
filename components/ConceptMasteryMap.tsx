'use client';

import { useMemo } from 'react';
import { cn, masteryLabel } from '@/lib/utils';
import type { Concept } from '@/lib/types';
import { TrendingUp } from 'lucide-react';

export function ConceptMasteryMap({ concepts, focusId }: { concepts: Concept[]; focusId?: string }) {
  const sorted = useMemo(
    () => [...concepts].sort((a, b) => a.mastery - b.mastery),
    [concepts]
  );
  const overall = useMemo(() => {
    if (!concepts.length) return 0;
    return Math.round(concepts.reduce((s, c) => s + c.mastery, 0) / concepts.length);
  }, [concepts]);

  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <div className="label">Concept Mastery Map</div>
        <span className="chip">
          <TrendingUp className="h-3 w-3" /> {overall}% overall
        </span>
      </div>

      <OverallBar overall={overall} />

      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {Array.from({ length: 16 }).map((_, i) => {
          const c = sorted[i];
          const v = c?.mastery ?? -1;
          return (
            <div
              key={i}
              title={c ? `${c.label}: ${Math.round(c.mastery)}%` : 'No concept yet'}
              className={cn(
                'aspect-square rounded-md transition-all',
                c?.id === focusId && 'ring-2 ring-socratic ring-offset-1 ring-offset-parchment-50 animate-pulse-glow'
              )}
              style={{ background: c ? heat(v) : 'rgba(43,39,22,0.06)' }}
            />
          );
        })}
      </div>

      <div className="mt-4 max-h-[40vh] space-y-2 overflow-y-auto pr-1 scrollbar-quiet">
        {sorted.map((c) => (
          <ConceptRow key={c.id} c={c} highlight={c.id === focusId} />
        ))}
        {!sorted.length && (
          <div className="rounded-md border border-dashed border-ink-200 p-3 text-center text-xs text-ink-500">
            Your map is empty. Concepts appear as you converse.
          </div>
        )}
      </div>
      <Legend />
    </div>
  );
}

function OverallBar({ overall }: { overall: number }) {
  return (
    <div className="mt-2">
      <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100">
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${overall}%`, background: heat(overall) }}
        />
      </div>
    </div>
  );
}

function ConceptRow({ c, highlight }: { c: Concept; highlight?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-lg border p-2 transition-all',
        highlight ? 'border-socratic bg-socratic/5 shadow-sm' : 'border-ink-200 bg-white/70'
      )}
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="line-clamp-1 font-medium text-ink-800">{c.label}</span>
        <span className="text-ink-500">{Math.round(c.mastery)} · {masteryLabel(c.mastery)}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
        <div
          className="h-1.5 rounded-full transition-all duration-700"
          style={{ width: `${c.mastery}%`, background: heat(c.mastery) }}
        />
      </div>
      {c.notes && <div className="mt-1.5 text-[11px] text-ink-500">{c.notes}</div>}
    </div>
  );
}

function Legend() {
  return (
    <div className="mt-3 flex items-center justify-between text-[11px] text-ink-500">
      <div className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-mastery-red" /> faking
        <span className="ml-2 h-2 w-2 rounded-full bg-mastery-amber" /> forming
        <span className="ml-2 h-2 w-2 rounded-full bg-mastery-green" /> owned
      </div>
      <span>updated live</span>
    </div>
  );
}

function heat(v: number) {
  if (v >= 75) return 'rgba(22,163,74,0.85)';
  if (v >= 55) return 'rgba(101,163,13,0.85)';
  if (v >= 40) return 'rgba(245,158,11,0.85)';
  if (v >= 0) return 'rgba(220,38,38,0.85)';
  return 'rgba(43,39,22,0.06)';
}
