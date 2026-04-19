import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-ink-200/70 bg-parchment-50/60">
      <div className="container flex flex-col gap-3 py-6 text-xs text-ink-500 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="font-display text-sm text-ink-700">Socrates Pocket</span> — built for the Nira hackathon.
          The AI tutor that refuses to give you the answer.
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/tutor" className="hover:text-ink-800">
            Tutor
          </Link>
          <Link href="/mastery" className="hover:text-ink-800">
            Mastery Map
          </Link>
          <Link href="/review" className="hover:text-ink-800">
            Review
          </Link>
          <Link href="/teacher" className="hover:text-ink-800">
            For Teachers
          </Link>
          <Link href="/settings" className="hover:text-ink-800">
            Settings
          </Link>
        </div>
      </div>
    </footer>
  );
}
