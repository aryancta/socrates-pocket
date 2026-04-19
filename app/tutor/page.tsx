import { TutorWorkspace } from '@/components/TutorWorkspace';

export const metadata = { title: 'Tutor · Socrates Pocket' };

export default function TutorPage() {
  return (
    <div className="container py-6">
      <TutorWorkspace />
    </div>
  );
}
