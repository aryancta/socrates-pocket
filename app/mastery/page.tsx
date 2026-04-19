import { MasteryDashboard } from '@/components/MasteryDashboard';

export const metadata = { title: 'Mastery Map · Socrates Pocket' };

export default function MasteryPage() {
  return (
    <div className="container py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="heading-display text-3xl">Concept Mastery Map</h1>
          <p className="text-ink-600">An honest mirror of what you actually own — across every session.</p>
        </div>
      </header>
      <MasteryDashboard />
    </div>
  );
}
