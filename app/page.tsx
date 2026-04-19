import Link from 'next/link';
import { Camera, BrainCircuit, Activity, MessageCircleQuestion, Sparkles, ShieldAlert, Repeat, Users, ArrowRight } from 'lucide-react';
import { HeroPreview } from '@/components/HeroPreview';

export default function HomePage() {
  return (
    <div className="container py-12">
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="chip mb-4 border-socratic/30 bg-socratic/10 text-socratic-dark">
            <Sparkles className="h-3.5 w-3.5" /> Built for the Nira hackathon
          </span>
          <h1 className="heading-display text-4xl leading-tight md:text-6xl">
            The AI tutor that <span className="text-socratic">refuses</span> to give you the answer.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-600">
            Snap any textbook page. Socrates Pocket asks you a question, listens to how you think,
            and Socratically guides you until you can teach the idea back yourself —
            all while a live mastery map shows what you actually own.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/tutor" className="btn-primary">
              <Camera className="h-4 w-4" /> Get started
            </Link>
            <Link href="/mastery" className="btn-secondary">
              <BrainCircuit className="h-4 w-4" /> See a live mastery map
            </Link>
            <Link href="/teacher" className="btn-ghost">
              I'm a teacher <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <dl className="mt-8 grid grid-cols-3 gap-4 text-sm">
            <Stat k="+15 pts" v="grade lift in personal-AI-tutor RCTs (Baillifard 2025)" />
            <Stat k="+23%" v="critical-thinking score boost from Socratic vs answer-bots" />
            <Stat k="0₹" v="free Gemini tier — judge-runnable in 2 minutes" />
          </dl>
        </div>
        <div className="relative">
          <HeroPreview />
        </div>
      </section>

      <section className="mt-20 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <FeatureCard
          icon={<Camera className="h-5 w-5" />}
          title="Snap-to-Tutor"
          body="Point your camera at any textbook page (English or Hindi). Gemini reads it, no curriculum setup needed."
        />
        <FeatureCard
          icon={<MessageCircleQuestion className="h-5 w-5" />}
          title="Anti-Answer engine"
          body="Calibrated probing questions, not solutions. The AI listens, names what you got right, then narrows."
        />
        <FeatureCard
          icon={<Activity className="h-5 w-5" />}
          title="Live Mastery Map"
          body="A heatmap of every sub-concept you touched — green when you own it, red when you're faking it."
        />
        <FeatureCard
          icon={<ShieldAlert className="h-5 w-5" />}
          title='"Just Tell Me" — at a cost'
          body="You can demand the answer. Your mastery score visibly drops. The struggle is the feature."
        />
      </section>

      <section className="mt-20 grid items-start gap-10 lg:grid-cols-[1fr_1fr]">
        <div className="panel p-8">
          <h2 className="heading-display text-2xl">Why we refuse to answer</h2>
          <p className="mt-3 text-ink-600">
            Every other AI tool makes students faster at <em>copying</em>. The 2025 evidence base
            is unambiguous: students who reconstruct ideas themselves — even imperfectly —
            outperform students handed clean answers, in retention <em>and</em> engagement.
            Socrates Pocket is the only AI tutor designed around that finding.
          </p>
          <ul className="mt-5 space-y-3 text-sm text-ink-700">
            <Li><b>Kestin et al., Nature Sci. Reports 2025</b> — pedagogically-designed AI tutors beat active-learning classrooms in an RCT.</Li>
            <Li><b>Baillifard et al., Educ. & Info. Tech. 2025</b> — semester-long study: AI tutors with a mastery model lifted scores up to 15 percentile points.</Li>
            <Li><b>JRC Policy Lab 2025</b> — Socratic AI raised critical-thinking rubric scores 23% over answer-giving bots.</Li>
          </ul>
        </div>
        <div className="panel-elevated p-8">
          <h2 className="heading-display text-2xl">How it works</h2>
          <ol className="mt-4 space-y-4 text-sm text-ink-700">
            <Step n={1} title="Snap or paste">
              Point your phone at a page of NCERT / CBSE / a college textbook, or paste a topic. Gemini reads diagrams, equations, and Hindi text natively.
            </Step>
            <Step n={2} title="Get probed, not lectured">
              The tutor opens with a probing question calibrated to your level. You think. You answer. It zeroes in on the exact word you fudged.
            </Step>
            <Step n={3} title="Teach it back">
              Once you reconstruct the idea, the tutor confirms in one sentence and pushes harder.
              Your Concept Mastery Map turns from red → amber → green in real time.
            </Step>
            <Step n={4} title="Spaced micro-reviews">
              Weak nodes auto-enqueue into a 60-second review deck pushed at scientifically-optimal intervals.
            </Step>
          </ol>
          <div className="mt-6 flex gap-3">
            <Link href="/tutor" className="btn-primary">
              Try it now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/review" className="btn-secondary">
              <Repeat className="h-4 w-4" /> See the review deck
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-20 panel-elevated relative overflow-hidden p-8">
        <div className="grid items-center gap-8 md:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="chip">For under-resourced classrooms</span>
            <h2 className="heading-display mt-3 text-2xl">One teacher, forty students. Now every student gets a Socratic tutor.</h2>
            <p className="mt-3 text-ink-600">
              Teachers seed a lesson plan and pedagogical style once, share a single link, and every
              student in class gets their own personalised tutor — aligned to that teacher's voice.
              The teacher dashboard shows the whole class's weakness heatmap so you know exactly who
              needs you next period.
            </p>
            <div className="mt-5 flex gap-3">
              <Link href="/teacher" className="btn-primary">
                <Users className="h-4 w-4" /> Open teacher dashboard
              </Link>
              <Link href="/teacher/new" className="btn-secondary">
                Create a tutor link
              </Link>
            </div>
          </div>
          <ClassHeatmapPreview />
        </div>
      </section>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl border border-ink-200 bg-white/70 p-3">
      <div className="font-display text-xl text-socratic">{k}</div>
      <div className="text-xs text-ink-500">{v}</div>
    </div>
  );
}

function FeatureCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="panel p-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-socratic/10 text-socratic">{icon}</div>
      <div className="mt-3 font-display text-lg">{title}</div>
      <p className="mt-1 text-sm text-ink-600">{body}</p>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-socratic text-xs font-bold text-white">{n}</div>
      <div>
        <div className="font-medium text-ink-800">{title}</div>
        <div className="text-ink-600">{children}</div>
      </div>
    </li>
  );
}

function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-socratic" /> <span>{children}</span>
    </li>
  );
}

function ClassHeatmapPreview() {
  const cells = [
    [82, 71, 64, 88, 41, 70, 53, 92],
    [55, 68, 49, 77, 35, 62, 81, 70],
    [44, 58, 73, 66, 28, 80, 39, 61],
    [69, 90, 52, 74, 47, 58, 65, 88]
  ];
  return (
    <div className="rounded-2xl border border-ink-200 bg-parchment-50 p-4">
      <div className="mb-2 flex items-center justify-between text-xs text-ink-500">
        <span>Class 11-A · Newton's Laws</span>
        <span>32 students</span>
      </div>
      <div className="grid grid-cols-8 gap-1.5">
        {cells.flat().map((v, i) => (
          <div
            key={i}
            title={`Mastery: ${v}`}
            className="aspect-square rounded-md"
            style={{ background: heatColor(v) }}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-ink-500">
        <span>weak ←</span>
        <span>→ strong</span>
      </div>
    </div>
  );
}

function heatColor(v: number) {
  if (v >= 75) return 'rgba(22,163,74,0.85)';
  if (v >= 55) return 'rgba(101,163,13,0.85)';
  if (v >= 40) return 'rgba(245,158,11,0.85)';
  return 'rgba(220,38,38,0.85)';
}
