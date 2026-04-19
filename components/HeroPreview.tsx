import { Camera, MessageCircleQuestion, ShieldAlert } from 'lucide-react';

export function HeroPreview() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 -z-10 rounded-[28px] bg-gradient-to-br from-socratic/15 via-amber-100/50 to-emerald-100/40 blur-2xl" />
      <div className="panel-elevated overflow-hidden">
        <div className="flex items-center justify-between border-b border-ink-200/60 px-4 py-2.5 text-xs text-ink-500">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-mastery-red/70" />
            <span className="h-2 w-2 rounded-full bg-mastery-amber/70" />
            <span className="h-2 w-2 rounded-full bg-mastery-green/70" />
          </div>
          <div className="flex items-center gap-1">
            <Camera className="h-3.5 w-3.5" /> NCERT · Class 11 Physics · Ch. 5
          </div>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-[1fr_180px]">
          <div className="space-y-3">
            <Bubble who="tutor">
              <MessageCircleQuestion className="mb-1 h-3.5 w-3.5 text-socratic" />
              Before I say anything — if I push a shopping cart and a truck with the
              same force, what happens, and <em>why</em>?
            </Bubble>
            <Bubble who="student">
              The truck moves slower because it has more weight pushing it down.
            </Bubble>
            <Bubble who="tutor">
              You used <b>force</b> correctly — but you said <i>weight</i>. In this push,
              weight acts downward, not along your push. Is the resistance really weight,
              or something more fundamental?
            </Bubble>
            <Bubble who="student">
              Oh — I meant <b>mass</b>. Same force, more mass → less acceleration.
            </Bubble>
            <div className="flex items-center gap-2 text-[11px] text-ink-500">
              <ShieldAlert className="h-3 w-3" /> "Just Tell Me" disabled — student
              reconstructed the idea
            </div>
          </div>
          <div className="rounded-xl border border-ink-200 bg-parchment-50/70 p-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Mastery Map
            </div>
            <Node label="Force" v={82} />
            <Node label="Mass ↔ Accel." v={62} />
            <Node label="Net Force" v={31} />
            <Node label="Free-body Dx" v={48} />
            <div className="mt-3 flex items-center gap-2 text-[11px] text-ink-500">
              <span className="h-2 w-2 rounded-full bg-mastery-red" /> faking
              <span className="ml-2 h-2 w-2 rounded-full bg-mastery-amber" /> forming
              <span className="ml-2 h-2 w-2 rounded-full bg-mastery-green" /> owned
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Bubble({ who, children }: { who: 'tutor' | 'student'; children: React.ReactNode }) {
  return (
    <div className={who === 'tutor' ? 'flex justify-start' : 'flex justify-end'}>
      <div
        className={
          'max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm ' +
          (who === 'tutor' ? 'bubble-tutor rounded-tl-sm' : 'bubble-student rounded-tr-sm')
        }
      >
        {children}
      </div>
    </div>
  );
}

function Node({ label, v }: { label: string; v: number }) {
  const tone = v >= 75 ? 'bg-mastery-green' : v >= 45 ? 'bg-mastery-amber' : 'bg-mastery-red';
  return (
    <div className="mt-2.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-ink-700">{label}</span>
        <span className="text-ink-500">{v}</span>
      </div>
      <div className="mt-1 h-1.5 w-full rounded-full bg-ink-100">
        <div className={'h-1.5 rounded-full ' + tone} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}
