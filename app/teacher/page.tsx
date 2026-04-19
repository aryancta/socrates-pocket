import Link from 'next/link';
import { TeacherDashboard } from '@/components/TeacherDashboard';
import { Plus } from 'lucide-react';

export const metadata = { title: 'For Teachers · Socrates Pocket' };

export default function TeacherPage() {
  return (
    <div className="container py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="heading-display text-3xl">Teacher Dashboard</h1>
          <p className="text-ink-600">
            One teacher, forty students. Every student gets their own Socratic tutor —
            aligned to your voice and lesson plan.
          </p>
        </div>
        <Link href="/teacher/new" className="btn-primary">
          <Plus className="h-4 w-4" /> New tutor link
        </Link>
      </header>
      <TeacherDashboard />
    </div>
  );
}
