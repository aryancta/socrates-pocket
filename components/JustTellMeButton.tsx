'use client';

import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export function JustTellMeButton({ onConfirm, uses }: { onConfirm: () => void; uses: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-all',
          'border-mastery-red/40 text-mastery-red hover:bg-mastery-red hover:text-white'
        )}
        title="Get a hint — but your mastery will visibly drop on this concept."
      >
        <ShieldAlert className="h-3 w-3" /> Just Tell Me {uses > 0 && <span className="opacity-70">· used {uses}×</span>}
      </button>
      {open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink-900/40 p-4">
          <div className="panel-elevated w-full max-w-sm animate-fade-in p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mastery-red/10 text-mastery-red">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-lg">Are you sure?</div>
                <p className="mt-1 text-sm text-ink-600">
                  Pressing this gives you a small hint — but the mastery score on the
                  current concept will <b>drop visibly</b>. The struggle is the feature.
                </p>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="btn-ghost">
                I'll keep trying
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  onConfirm();
                }}
                className="btn-danger"
              >
                Take the hit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
