'use client';

import { useEffect, useState } from 'react';
import { useApiKeys, KEY_API } from '@/lib/store';
import { Eye, EyeOff, Save, Trash2, KeyRound, Database, ShieldCheck, ExternalLink } from 'lucide-react';
import { toast } from '@/components/Toaster';

export function SettingsPanel() {
  const [keys, save] = useApiKeys();
  const [draft, setDraft] = useState<{ gemini?: string }>({});
  const [show, setShow] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    setDraft(keys);
  }, [keys.gemini, keys]);

  function handleSave(e?: React.FormEvent) {
    e?.preventDefault();
    save({ gemini: draft.gemini?.trim() || undefined });
    toast('API key saved to your browser only.', 'success');
  }

  function clearAll() {
    if (typeof window === 'undefined') return;
    if (!confirm('Clear all API keys from this browser?')) return;
    window.localStorage.removeItem(KEY_API);
    save({});
    setDraft({});
    toast('Keys cleared.', 'info');
  }

  function clearLocalData() {
    if (typeof window === 'undefined') return;
    if (!confirm('This will reset all your sessions, mastery map, and reviews. Continue?')) return;
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith('socrates_pocket_'))
      .forEach((k) => window.localStorage.removeItem(k));
    toast('Local data reset. Reloading…', 'info');
    setTimeout(() => window.location.reload(), 600);
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSave} className="panel-elevated p-5">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-socratic" />
          <h2 className="font-display text-xl">Google Gemini API Key</h2>
        </div>
        <p className="mt-1 text-sm text-ink-600">
          Used for the Socratic tutoring engine and multimodal textbook-photo
          understanding. <b>Free tier is enough.</b> Without a key, the app runs in offline
          demo mode using a built-in mock Socratic engine.
        </p>
        <div className="mt-4">
          <label className="label mb-1 block">Key</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={show ? 'text' : 'password'}
                value={hasMounted ? draft.gemini || '' : ''}
                onChange={(e) => setDraft({ ...draft, gemini: e.target.value })}
                placeholder="AIza... (paste your Gemini key here)"
                className="input pr-10"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"
                aria-label={show ? 'Hide key' : 'Show key'}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" /> Save
            </button>
          </div>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs text-socratic hover:underline"
          >
            Get a free key at aistudio.google.com <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-900">
          <ShieldCheck className="mr-1 inline h-3.5 w-3.5" />
          Stored only under <code className="rounded bg-white/60 px-1">socrates_pocket_api_keys</code> in
          this browser's localStorage. Sent to our serverless route as a request
          header for each call, then forwarded straight to Google. Never persisted
          server-side.
        </div>
      </form>

      <div className="panel p-5">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-socratic" />
          <h2 className="font-display text-xl">Local data</h2>
        </div>
        <p className="mt-1 text-sm text-ink-600">
          All sessions, mastery scores, spaced-repetition cards, and teacher links are
          stored in your browser's localStorage — no account required.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={clearAll} className="btn-secondary">
            <Trash2 className="h-4 w-4" /> Clear API keys
          </button>
          <button onClick={clearLocalData} className="btn-danger">
            <Trash2 className="h-4 w-4" /> Reset all local data
          </button>
        </div>
      </div>

      <div className="panel p-5">
        <h2 className="font-display text-xl">About this build</h2>
        <ul className="mt-2 space-y-1 text-sm text-ink-600">
          <li>• Frontend: Next.js 14 (App Router) · TypeScript · Tailwind</li>
          <li>• AI: Google Gemini 2.5 Flash (multimodal) via the official SDK</li>
          <li>• No server database — everything persists in your browser only</li>
          <li>• Free-tier safe: graceful mock fallback when no key is set</li>
        </ul>
      </div>
    </div>
  );
}
