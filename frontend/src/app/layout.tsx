import type { Metadata } from 'next';
import { Archivo_Black, DM_Sans, Fira_Code } from 'next/font/google';
import './globals.css';

const display = Archivo_Black({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = Fira_Code({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Bulwark | On-chain AI compliance gate for DAO proposals',
  description:
    'Bulwark screens DAO proposals against a fixed, published risk taxonomy. An injection-resistant AI auditor decides CLEAR, FLAGGED, or BLOCKED under GenLayer validator consensus, and only CLEAR proposals reach the registry.',
  openGraph: {
    title: 'Bulwark',
    description:
      'On-chain AI compliance gate for DAO proposals, settled by GenLayer validator consensus.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
