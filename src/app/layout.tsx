// src/app/layout.tsx
import type { Metadata } from 'next';
import {
  Plus_Jakarta_Sans,
  Montserrat,
  Playfair_Display,
  Oswald,
  Space_Mono,
  Great_Vibes,
} from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['500', '600', '700', '800'],
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['700', '800', '900'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  style: ['normal', 'italic'],
  weight: ['700', '800', '900'],
});

const oswald = Oswald({
  subsets: ['latin'],
  variable: '--font-oswald',
  weight: ['700'],
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['700'],
});

const greatVibes = Great_Vibes({
  subsets: ['latin'],
  variable: '--font-script',
  weight: ['400'],
});

export const metadata: Metadata = {
  title: 'AfterCaptions — AI Video Captions Studio',
  description: 'Studio-grade kinetic captions for Reels, Shorts & Real Estate.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${montserrat.variable} ${playfair.variable} ${oswald.variable} ${spaceMono.variable} ${greatVibes.variable}`}
    >
      <body className="font-[var(--font-jakarta)] antialiased bg-[#F8F8FF] text-[#121218]">
        {children}
      </body>
    </html>
  );
}