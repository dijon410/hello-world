
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, List, MessageSquare, BookPlus, Contact, Search } from 'lucide-react';
import { Logo } from './logo';
import { Button } from '@/components/ui/button';
import { useSellBookDialog } from '@/hooks/use-sell-book-dialog';
import { cn } from '@/lib/utils';

export default function Header() {
  const { openDialog } = useSellBookDialog();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo className="h-6 w-6" />
            <span className="hidden font-bold sm:inline-block font-headline">
              <span className="font-bold">
                <span className="text-3xl">B</span>oiler{' '}
                <span className="text-3xl">B</span>ook{' '}
                <span className="text-3xl">L</span>istings
              </span>
            </span>
          </Link>
          <nav className="hidden items-center space-x-2 md:flex">
            <Button
              variant="ghost"
              asChild
              className={cn(
                'text-base',
                pathname === '/' && 'bg-accent text-accent-foreground'
              )}
            >
              <Link href="/">
                <Home className="mr-2 h-4 w-4" /> Home
              </Link>
            </Button>
            <Button
              variant="ghost"
              asChild
              className={cn(
                'text-base',
                pathname === '/my-listings' && 'bg-accent text-accent-foreground'
              )}
            >
              <Link href="/my-listings">
                <List className="mr-2 h-4 w-4" /> My Listings
              </Link>
            </Button>
            <Button
              variant="ghost"
              asChild
              className={cn(
                'text-base',
                pathname === '/messages' && 'bg-accent text-accent-foreground'
              )}
            >
              <Link href="/messages">
                <MessageSquare className="mr-2 h-4 w-4" /> Messages
              </Link>
            </Button>
            <Button
              variant="ghost"
              asChild
              className={cn(
                'text-base',
                pathname === '/contact' && 'bg-accent text-accent-foreground'
              )}
            >
              <Link href="/contact">
                <Contact className="mr-2 h-4 w-4" /> Contact
              </Link>
            </Button>
            <Button
              variant="ghost"
              asChild
              className={cn(
                'text-base',
                pathname === '/search' && 'bg-accent text-accent-foreground'
              )}
            >
              <Link href="/search">
                <Search className="mr-2 h-4 w-4" /> Search
              </Link>
            </Button>
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end">
          <Button onClick={() => openDialog()}>
            <BookPlus className="mr-2 h-4 w-4" />
            Sell a Book
          </Button>
        </div>
      </div>
    </header>
  );
}
