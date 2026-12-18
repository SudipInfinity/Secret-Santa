import { Fraunces, Inter } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const description =
  'Draw names, set the rules and share private reveal links for your Secret Santa gift exchange.';

export const metadata = {
  title: '🎄 Secret Santa',
  description,
  manifest: '/manifest.json',
  icons: {
    icon: '/Secret-Santa-faviocn.png',
    apple: '/Secret-Santa-faviocn.png',
  },
  openGraph: {
    title: '🎄 Secret Santa',
    description,
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: '🎄 Secret Santa',
    description,
  },
};

export const viewport = {
  themeColor: '#fdf6e8',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
