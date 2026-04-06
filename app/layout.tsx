import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/AppContext';

export const metadata: Metadata = {
  title: 'Gmail Unsubscribe Helper',
  description: 'Clean your inbox in minutes',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-gray-100 min-h-screen antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
