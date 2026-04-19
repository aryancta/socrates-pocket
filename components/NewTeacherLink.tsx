'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useTeacherLinks } from '@/lib/store';
import { uid } from '@/lib/utils';
import { toast } from '@/components/Toaster';
import { Sparkles } from 'lucide-react';

export function NewTeacherLink() {
  const router = useRouter();
  const [links, setLinks] = useTeacherLinks();
  const [form, setForm] = useState({
    teacher: '',
    className: '',
    topic: '',
    pedagogicalStyle: 'Real-world examples first. Encourage diagrams before equations. Mistakes are evidence — never shame a wrong answer.',
    lessonNotes: ''
  });
  const [busy, setBusy] = useState(false);

  function update<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function submit() {
    if (!form.teacher || !form.className || !form.topic) {
      toast('Teacher, class, and topic are required.', 'warn');
      return;
    }
    setBusy(true);
    const id = uid('tl');
    setLinks([
      ...links,
      {
        id,
        teacher: form.teacher,
        className: form.className,
        topic: form.topic,
        pedagogicalStyle: form.pedagogicalStyle,
        lessonNotes: form.lessonNotes,
        createdAt: Date.now(),
        studentSnapshots: []
      }
    ]);
    toast('Tutor link created. Share the URL with your class.', 'success');
    setTimeout(() => router.push('/teacher'), 600);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="panel-elevated space-y-4 p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Your name">
          <input className="input" value={form.teacher} onChange={(e) => update('teacher', e.target.value)} placeholder="e.g. Mrs. Priya Iyer" />
        </Field>
        <Field label="Class / batch">
          <input className="input" value={form.className} onChange={(e) => update('className', e.target.value)} placeholder="e.g. Class 11-A Physics" />
        </Field>
      </div>
      <Field label="Topic for this link">
        <input className="input" value={form.topic} onChange={(e) => update('topic', e.target.value)} placeholder="e.g. Newton's Laws of Motion" />
      </Field>
      <Field label="Pedagogical style (the AI will mimic this voice)">
        <textarea
          className="input min-h-[80px]"
          value={form.pedagogicalStyle}
          onChange={(e) => update('pedagogicalStyle', e.target.value)}
        />
      </Field>
      <Field label="Lesson notes / learning objectives">
        <textarea
          className="input min-h-[100px]"
          value={form.lessonNotes}
          onChange={(e) => update('lessonNotes', e.target.value)}
          placeholder="By Friday students must (a) … (b) … (c) …"
        />
      </Field>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={busy}>
          <Sparkles className="h-4 w-4" /> Create tutor link
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label mb-1 block">{label}</label>
      {children}
    </div>
  );
}
