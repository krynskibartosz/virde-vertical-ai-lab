import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Virdel — Le futur du logiciel de construction',
  description:
    'Expérience éditoriale et architecturale interactive présentant la vision long terme de Virdel : relier la réalité physique du bâtiment aux opérations, au savoir constructif et à la décision assistée.',
  openGraph: {
    title: 'Virdel — Le futur du logiciel de construction',
    description:
      'Relier la réalité physique du bâtiment à la réalité opérationnelle des entreprises de construction.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Virdel — Le futur du logiciel de construction',
    description:
      'Relier la réalité physique du bâtiment à la réalité opérationnelle des entreprises de construction.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${bricolage.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans antialiased selection:bg-[#C84B24]/20 selection:text-[#111418]"
      >
        {children}
      </body>
    </html>
  );
}
