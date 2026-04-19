import { SettingsPanel } from '@/components/SettingsPanel';

export const metadata = { title: 'Settings · Socrates Pocket' };

export default function SettingsPage() {
  return (
    <div className="container max-w-3xl py-8">
      <h1 className="heading-display text-3xl">Settings</h1>
      <p className="text-ink-600">
        Bring your own keys. Everything is stored only in your browser's local storage —
        we never send your keys to our servers, never log them, never share them.
      </p>
      <div className="mt-6">
        <SettingsPanel />
      </div>
    </div>
  );
}
