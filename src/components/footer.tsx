
import Link from 'next/link';
import { Phone, Mail, MapPin } from 'lucide-react';
import { Logo } from './logo';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-card text-card-foreground border-t mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-3 md:text-left">
          <div className="space-y-4 md:col-span-1">
            <Link href="/" className="flex items-center justify-center space-x-2 md:justify-start">
              <Logo className="h-8 w-8" />
              <span className="font-bold font-headline text-foreground text-xl">
                Boiler Book Listings
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Connecting Purdue students to buy and sell textbooks.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Contact Info</h3>
            <ul className="space-y-1 text-sm">
              <li className="flex items-center justify-center md:justify-start">
                <Phone className="mr-2 h-4 w-4" />
                <span>+1 (123) 456-7890</span>
              </li>
              <li className="flex items-center justify-center md:justify-start">
                <Mail className="mr-2 h-4 w-4" />
                <a href="mailto:boilerbooklistings@purdue.edu" className="hover:underline">
                  boilerbooklistings@purdue.edu
                </a>
              </li>
              <li className="flex items-center justify-center md:justify-start">
                <MapPin className="mr-2 h-4 w-4" />
                <span>123 Boilermaker St., West Lafayette, IN 47907</span>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
             <h3 className="text-lg font-semibold">Legal</h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link href="/privacy" className="hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:underline">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-4 text-center text-sm text-muted-foreground">
          <p>&copy; {year} Boiler Book Listings. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
