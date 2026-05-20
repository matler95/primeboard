import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import { AppProvider } from '@/context/AppContext';
import { Topbar } from '@/components/Navigation/Topbar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-title',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Primeboard — Premium Health & Performance Tracker',
  description: 'An intelligent, unified personal dashboard featuring custom To-Dos, progressive overload gym logging, supplement scheduling, dehydration-aware water tracking, and smart health metrics integrations.',
  viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="antialiased min-h-screen bg-[#050506] text-[#FAFAFA] selection:bg-orange-500/30 selection:text-white">
        <AppProvider>
          {/* Drifting radial background glows */}
          <div className="bg-glows">
            <div className="glow-orange" />
            <div className="glow-grey" />
          </div>
          
          {/* Main Layout Container */}
          <div className="flex flex-col min-h-screen relative z-10">
            <Topbar />
            <main className="flex-1 w-full max-w-[1100px] mx-auto px-4 md:px-6 py-6 md:py-8">
              {children}
            </main>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
