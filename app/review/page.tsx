import { ReviewDeck } from '@/components/ReviewDeck';

export const metadata = { title: 'Review · Socrates Pocket' };

export default function ReviewPage() {
  return (
    <div className="container py-8">
      <header className="mb-6">
        <h1 className="heading-display text-3xl">Spaced-Repetition Micro-Reviews</h1>
        <p className="text-ink-600">A 60-second daily deck of your weakest concepts, scheduled at scientifically-optimal intervals.</p>
      </header>
      <ReviewDeck />
    </div>
  );
}
