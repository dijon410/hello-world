

'use client';

import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { Toaster } from "@/components/ui/toaster"
import { SellBookDialogProvider } from '@/hooks/use-sell-book-dialog';

// Note: Metadata is not supported in client components. 
// This will be a client component because we need to use the provider.
// export const metadata: Metadata = {
//   title: 'Boiler Book Listings',
//   description: 'Find and sell used textbooks for your Purdue classes.',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <title>Boiler Book Listings</title>
        <meta name="description" content="Find and sell used textbooks for your Purdue classes." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          'h-full font-body antialiased',
        )}
        suppressHydrationWarning
      >
        <SellBookDialogProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
          <Toaster />
        </SellBookDialogProvider>
      </body>
    </html>
  );
}
