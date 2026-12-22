import type { Metadata } from 'next';
import { Anton, Cormorant_Garamond, DM_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';
import { SiteShell } from '@/components/SiteShell';

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'IRONVEIL — Forged for the Heavy Sets',
  description:
    'Cinematic sports nutrition storefront, interactive product showroom, and lab-tested batch verification portal. Every dose shown, nothing hidden.',
  openGraph: {
    title: 'IRONVEIL — Forged for the Heavy Sets',
    description:
      'Lab-tested gym supplements with every dose shown. Whey isolate, micronized creatine, pre-workout, and recovery electrolytes.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IRONVEIL — Forged for the Heavy Sets',
    description:
      'Lab-tested gym supplements with every dose shown. Nothing hidden.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${anton.variable} ${cormorant.variable} ${dmSans.variable}`}
    >
      <body className="bg-obsidian text-bone font-sans antialiased overflow-x-hidden" suppressHydrationWarning>
        <div className="fixed inset-0 z-40 film-grain" aria-hidden="true" />
        <StoreProvider>
          <SiteShell>{children}</SiteShell>
        </StoreProvider>
      </body>
    </html>
  );
}
