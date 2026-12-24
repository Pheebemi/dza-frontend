import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

// Both families are subset to include Jenjo's letters and tone marks (see app/fonts).
const unbounded = localFont({
  src: './fonts/Unbounded.woff2',
  weight: '500 900',
  variable: '--font-unbounded',
  display: 'swap',
});
const jenjoText = localFont({
  src: [
    { path: './fonts/JenjoText-Regular.woff2', weight: '400' },
    { path: './fonts/JenjoText-Bold.woff2', weight: '700' },
  ],
  variable: '--font-jenjo-text',
  display: 'swap',
});

export const viewport: Viewport = { themeColor: '#1b44d8' };

const siteUrl = 'https://ai.pheedev.online';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Jenjo AI — Learn the Jenjo Language',
    template: '%s | Jenjo AI',
  },
  description:
    'Jenjo AI helps you learn Jenjo, the language of the Dza people of Taraba State, Nigeria, through interactive lessons powered by AI.',
  keywords: [
    'Jenjo',
    'Jenjo AI',
    'Dza people',
    'Taraba State',
    'Nigerian languages',
    'learn Jenjo',
    'language learning',
    'endangered languages',
  ],
  authors: [{ name: 'Lemuel Emmanuel' }],
  creator: 'Lemuel Emmanuel',
  publisher: 'Jenjo AI',
  applicationName: 'Jenjo AI',
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Jenjo AI',
    title: 'Jenjo AI — Learn the Jenjo Language',
    description:
      'Learn Jenjo, the language of the Dza people of Taraba State, Nigeria, through interactive lessons powered by AI.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jenjo AI — Learn the Jenjo Language',
    description:
      'Learn Jenjo, the language of the Dza people of Taraba State, Nigeria, through interactive lessons powered by AI.',
  },
  verification: {
    google: 'bRt5egSDeIAzEE3xAZw6zm7SNstUstVm3XvelTlDVJ8',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${unbounded.variable} ${jenjoText.variable}`}>
      <body className="min-h-screen">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
