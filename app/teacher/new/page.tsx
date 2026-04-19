import { NewTeacherLink } from '@/components/NewTeacherLink';

export const metadata = { title: 'Create Tutor Link · Socrates Pocket' };

export default function NewTeacherLinkPage() {
  return (
    <div className="container py-8">
      <h1 className="heading-display text-3xl">Create a Tutor Link</h1>
      <p className="mt-1 text-ink-600">Seed your lesson plan and pedagogical voice once. Share the link with your class.</p>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <NewTeacherLink />
        <aside className="panel p-5">
          <div className="label">Tips</div>
          <ul className="mt-2 space-y-2 text-sm text-ink-600">
            <li>• <b>Be opinionated</b> about pedagogy. The AI mirrors your voice.</li>
            <li>• Reference the chapter, page numbers, or syllabus codes you actually use.</li>
            <li>• Add 2-3 misconceptions you've heard students say — the tutor will probe for them.</li>
            <li>• You can always edit or delete a link later from the dashboard.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
