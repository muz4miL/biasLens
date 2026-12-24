import type { Metadata } from 'next';
import { Schibsted_Grotesk, Newsreader } from 'next/font/google';
import './globals.css';

const ui = Schibsted_Grotesk({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
});

const serif = Newsreader({
  subsets: ['latin'],
  variable: '--font-serif',
  style: ['normal', 'italic'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BiasLens — Does AI treat you differently?',
  description:
    'Send the same application to an AI model, changing only one attribute, and compare how it responds. An educational tool for exploring AI behaviour.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
