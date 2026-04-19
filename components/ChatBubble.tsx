'use client';

import { Sparkles, User } from 'lucide-react';
import type { Message } from '@/lib/types';
import { cn } from '@/lib/utils';

export function ChatBubble({ message }: { message: Message }) {
  const tutor = message.role === 'tutor';
  return (
    <div className={cn('flex animate-fade-in gap-2', tutor ? 'justify-start' : 'justify-end')}>
      {tutor && (
        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-socratic text-white">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
      )}
      <div className={cn('max-w-[78%] space-y-1')}>
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2.5 text-sm shadow-sm',
            tutor ? 'bubble-tutor rounded-tl-sm' : 'bubble-student rounded-tr-sm'
          )}
        >
          {message.text}
        </div>
        {message.signal?.deltas && message.signal.deltas.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pl-1">
            {message.signal.deltas.map((d, i) => (
              <span
                key={i}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                  d.delta >= 0
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-red-300 bg-red-50 text-red-700'
                )}
                title={d.reason}
              >
                {d.delta >= 0 ? '+' : ''}
                {d.delta} {d.conceptId}
              </span>
            ))}
          </div>
        )}
      </div>
      {!tutor && (
        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-700 text-white">
          <User className="h-3.5 w-3.5" />
        </div>
      )}
    </div>
  );
}
