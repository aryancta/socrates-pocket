'use client';

import { useEffect, useState } from 'react';

interface ToastEvt {
  id: number;
  text: string;
  tone?: 'info' | 'warn' | 'danger' | 'success';
}

const listeners = new Set<(t: ToastEvt) => void>();

export function toast(text: string, tone: ToastEvt['tone'] = 'info') {
  const t = { id: Date.now() + Math.random(), text, tone };
  listeners.forEach((l) => l(t));
}

export function Toaster() {
  const [items, setItems] = useState<ToastEvt[]>([]);
  useEffect(() => {
    const handler = (t: ToastEvt) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), 3500);
    };
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={
            'pointer-events-auto animate-fade-in rounded-xl border px-4 py-2 text-sm shadow-lg backdrop-blur ' +
            toneClass(t.tone)
          }
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

function toneClass(tone?: ToastEvt['tone']) {
  switch (tone) {
    case 'warn':
      return 'border-amber-300 bg-amber-50/95 text-amber-900';
    case 'danger':
      return 'border-red-300 bg-red-50/95 text-red-900';
    case 'success':
      return 'border-emerald-300 bg-emerald-50/95 text-emerald-900';
    default:
      return 'border-ink-200 bg-white/95 text-ink-800';
  }
}
