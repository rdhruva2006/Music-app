import './globals.css';
import { AuthProvider } from '@/lib/AuthContext';
import { Navbar } from '@/components/Navbar';

export const metadata = {
  title: 'SoundMetrics - Music Catalog Insights Platform',
  description: 'Search music catalogs, save favorites, analyze music metrics, and discover AI recommendations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
