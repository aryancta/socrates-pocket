'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Copy, ExternalLink, Users, AlertTriangle, Sparkles, Trash2 } from 'lucide-react';
import { useTeacherLinks } from '@/lib/store';
import { toast } from '@/components/Toaster';
import { cn } from '@/lib/utils';

export function TeacherDashboard() {
  const [links, setLinks] = useTeacherLinks();
  const [activeId, setActiveId] = useState<string>('');
  const active = useMemo(() => links.find((l) => l.id === activeId) || links[0], [links, activeId]);

  function copyLink(id: string) {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/tutor?link=${id}`;
    navigator.clipboard.writeText(url).then(() => toast('Tutor link copied to clipboard', 'success'));
  }

  function removeLink(id: string) {
    setLinks(links.filter((l) => l.id !== id));
    toast('Tutor link removed', 'info');
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="panel p-3">
        <div className="label px-1 pb-1">Your tutor links</div>
        <div className="space-y-1">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => setActiveId(l.id)}
              className={cn(
                'w-full rounded-lg px-3 py-2 text-left text-sm',
                (active?.id === l.id) ? 'bg-socratic text-white' : 'hover:bg-ink-100/60'
              )}
            >
              <div className="line-clamp-1 font-medium">{l.className}</div>
              <div className={cn('mt-0.5 text-[11px]', active?.id === l.id ? 'text-white/80' : 'text-ink-500')}>
                {l.studentSnapshots.length} students · {l.topic}
              </div>
            </button>
          ))}
          {!links.length && <div className="px-2 py-3 text-xs text-ink-500">No links yet.</div>}
        </div>
        <Link href="/teacher/new" className="btn-secondary mt-3 w-full">
          <Sparkles className="h-4 w-4" /> Create new
        </Link>
      </aside>

      {active && (
        <section className="space-y-5">
          <div className="panel-elevated p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-ink-500">{active.teacher} · {active.className}</div>
                <h2 className="heading-display mt-1 text-2xl">{active.topic}</h2>
                <p className="mt-1 max-w-2xl text-sm text-ink-600">{active.lessonNotes}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => copyLink(active.id)} className="btn-secondary">
                  <Copy className="h-4 w-4" /> Copy link
                </button>
                <Link href={`/tutor`} className="btn-primary">
                  <ExternalLink className="h-4 w-4" /> Open as student
                </Link>
                <button onClick={() => removeLink(active.id)} className="btn-ghost text-mastery-red" title="Remove">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <Stat icon={<Users className="h-4 w-4" />} k={active.studentSnapshots.length} v="students engaged" />
              <Stat
                icon={<Sparkles className="h-4 w-4" />}
                k={`${Math.round(active.studentSnapshots.reduce((s, x) => s + x.avgMastery, 0) / Math.max(1, active.studentSnapshots.length))}%`}
                v="class average mastery"
              />
              <Stat
                icon={<AlertTriangle className="h-4 w-4" />}
                k={active.studentSnapshots.filter((s) => s.avgMastery < 60).length}
                v="students need 1:1 help"
              />
            </div>

            <div className="mt-5">
              <div className="label mb-2">Pedagogical style (seeded by you)</div>
              <p className="rounded-lg border border-ink-200 bg-white/70 p-3 text-sm text-ink-700">
                {active.pedagogicalStyle}
              </p>
            </div>
          </div>

          <div className="panel-elevated p-5">
            <div className="flex items-center justify-between">
              <div className="label">Class weakness heatmap</div>
              <span className="text-xs text-ink-500">red = whole-class struggle, green = mastered</span>
            </div>
            <ClassHeatmap snapshots={active.studentSnapshots} />
          </div>

          <div className="panel-elevated overflow-hidden">
            <div className="border-b border-ink-200/70 px-5 py-3 label">Per-student snapshot</div>
            <div className="divide-y divide-ink-100">
              {active.studentSnapshots.map((s) => (
                <div key={s.studentName} className="grid items-center gap-3 px-5 py-3 sm:grid-cols-[1fr_120px_1.6fr_120px]">
                  <div className="font-medium text-ink-800">{s.studentName}</div>
                  <div className="text-sm">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100">
                      <div className="h-2 rounded-full" style={{ width: `${s.avgMastery}%`, background: heat(s.avgMastery) }} />
                    </div>
                    <div className="mt-1 text-[11px] text-ink-500">{s.avgMastery}% avg</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {s.weakest.map((w) => (
                      <span
                        key={w.label}
                        className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] text-red-700"
                        title={`Mastery ${w.mastery}%`}
                      >
                        {w.label} <span className="opacity-70">{w.mastery}%</span>
                      </span>
                    ))}
                  </div>
                  <div className="text-right text-[11px] text-ink-500">
                    {s.sessions} sessions
                    <br />
                    {fmtAgo(s.lastActive)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ icon, k, v }: { icon: React.ReactNode; k: React.ReactNode; v: string }) {
  return (
    <div className="rounded-xl border border-ink-200 bg-white/70 p-3">
      <div className="flex items-center gap-2 text-xs text-ink-500">{icon} {v}</div>
      <div className="mt-1 font-display text-2xl text-ink-800">{k}</div>
    </div>
  );
}

function ClassHeatmap({ snapshots }: { snapshots: { studentName: string; avgMastery: number; weakest: { label: string; mastery: number }[] }[] }) {
  const labels = Array.from(new Set(snapshots.flatMap((s) => s.weakest.map((w) => w.label))));
  if (!labels.length) return <div className="text-xs text-ink-500">No weaknesses logged yet.</div>;
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr>
            <th className="py-1.5 text-left font-medium text-ink-500">Student</th>
            {labels.map((l) => (
              <th key={l} className="py-1.5 text-left font-medium text-ink-500">{l}</th>
            ))}
            <th className="py-1.5 text-right font-medium text-ink-500">Avg</th>
          </tr>
        </thead>
        <tbody>
          {snapshots.map((s) => (
            <tr key={s.studentName} className="border-t border-ink-100">
              <td className="py-1.5 pr-3 font-medium text-ink-800">{s.studentName}</td>
              {labels.map((l) => {
                const w = s.weakest.find((x) => x.label === l);
                const v = w ? w.mastery : Math.min(100, s.avgMastery + 10);
                return (
                  <td key={l} className="py-1.5 pr-3">
                    <div className="h-5 w-16 rounded-md" style={{ background: heat(v) }} title={`${v}%`} />
                  </td>
                );
              })}
              <td className="py-1.5 text-right text-ink-700">{s.avgMastery}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function heat(v: number) {
  if (v >= 75) return 'rgba(22,163,74,0.85)';
  if (v >= 55) return 'rgba(101,163,13,0.85)';
  if (v >= 40) return 'rgba(245,158,11,0.85)';
  return 'rgba(220,38,38,0.85)';
}

function fmtAgo(ts: number) {
  const ms = Date.now() - ts;
  const mins = Math.round(ms / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  return `${Math.round(hrs / 24)} d ago`;
}
