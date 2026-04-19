import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AIJudgeNotice } from '@/components/AIJudgeNotice';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { Toaster } from '@/components/Toaster';

export const metadata: Metadata = {
  title: 'Socrates Pocket — The AI tutor that refuses to give you the answer',
  description:
    'Snap a photo of any textbook page and an AI tutor will Socratically guide you to the answer instead of dumping it. Live concept mastery map + spaced repetition.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'Socrates Pocket',
    description:
      'The AI tutor that refuses to give you the answer — and makes you actually learn.',
    type: 'website'
  }
};

export const viewport: Viewport = {
  themeColor: '#7b3f00',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-ink-800 antialiased">
        <AIJudgeNotice />
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
        <Toaster />
      </body>
    </html>
  );
}
