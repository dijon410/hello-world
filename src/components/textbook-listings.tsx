
'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { type ListingWithTextbook, type Listing, type Textbook } from '@/lib/types';
import { Mail, Search, DollarSign, Hash, Edit3, ShoppingCart, ExternalLink, BookPlus } from 'lucide-react';
import { getListingsByIsbn } from '@/app/actions';
import { useSellBookDialog } from '@/hooks/use-sell-book-dialog';

interface TextbookListingsProps {
  studentListings: ListingWithTextbook[];
}

export default function TextbookListings({
  studentListings,
}: TextbookListingsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredListings = useMemo(() => {
    if (!searchTerm) {
      return studentListings;
    }
    return studentListings.filter(
      (listing) =>
        listing.textbook.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.textbook.isbn.includes(searchTerm)
    );
  }, [studentListings, searchTerm]);

  const hasListings = useMemo(() => {
    return studentListings.some(listing => !listing.id.startsWith('placeholder-'));
  }, [studentListings]);


  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center">
        <h2 className="text-3xl font-bold tracking-tight font-headline">
         { hasListings ? 'Available Textbooks' : 'Required Textbooks' }
        </h2>
        <div className="relative ml-auto w-full md:w-1/3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by title or ISBN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>
      
      {filteredListings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">No listings match your search.</p>
      )}
    </div>
  );
}

function ListingCard({ listing }: { listing: ListingWithTextbook }) {
  const coverImage = listing.textbook.coverImageUrl;
  const isPlaceholder = listing.id.startsWith('placeholder-');
  const { openDialog } = useSellBookDialog();
  
  const handleSellClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent dialog trigger from firing
    openDialog(listing.textbook.isbn);
  };

  const cardContent = (
     <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg h-full">
        <CardHeader className="p-0">
            {coverImage && (
            <Image
                src={coverImage}
                alt={`Cover of ${listing.textbook.title}`}
                width={300}
                height={400}
                className="h-64 w-full object-cover"
                data-ai-hint="book cover"
            />
            )}
        </CardHeader>
        <CardContent className="flex-grow p-4 flex flex-col">
            <div className='mb-2'>
                <Badge variant="outline">{listing.courseCode}</Badge>
            </div>
            <CardTitle className="mb-2 text-lg font-headline leading-tight flex-grow">
              {listing.textbook.title}
            </CardTitle>
            
            <div className="mt-auto pt-4 flex flex-col justify-end">
                {isPlaceholder ? (
                   null
                ) : (
                    <div>
                        <div className="flex items-center justify-between">
                            <p className="flex items-center text-2xl font-bold text-foreground">
                                <DollarSign className="h-5 w-5 mr-1" />
                                {listing.price.toFixed(2)}
                            </p>
                            <Badge variant="secondary">{listing.condition}</Badge>
                        </div>
                    </div>
                )}
            </div>
        </CardContent>
          <div className="p-4 pt-0">
            {isPlaceholder ? (
                 <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={handleSellClick}
                >
                    <BookPlus className="mr-2 h-4 w-4" />
                    Be the first to list this book!
                </Button>
            ) : (
                <Button variant="outline" className="w-full">
                    View Details
                </Button>
            )}
        </div>
      </Card>
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="h-full cursor-pointer">{cardContent}</div>
      </DialogTrigger>
      <DialogContent className="max-w-4xl">
        <TextbookDetailDialog book={listing.textbook} />
      </DialogContent>
    </Dialog>
  );
}


function TextbookDetailDialog({ book }: { book: Textbook }) {
    const [studentListings, setStudentListings] = useState<Listing[]>([]);
    
    // Fetch listings for this specific book when the dialog opens
    useEffect(() => {
        async function fetchListings() {
            const listings = await getListingsByIsbn(book.isbn);
            setStudentListings(listings);
        }
        fetchListings();
    }, [book.isbn]);


    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4">
            <div className="col-span-1">
                <Image
                    src={book.coverImageUrl}
                    alt={`Cover of ${book.title}`}
                    width={400}
                    height={600}
                    className="w-full rounded-lg object-contain shadow-md"
                />
            </div>
            <div className="col-span-2 space-y-6">
                <div>
                  {book.status && book.status !== "None" && <Badge variant="default" className="mb-2">{book.status}</Badge>}
                  <DialogTitle className="mb-1 text-3xl font-headline">{book.title}</DialogTitle>
                  <DialogDescription className="text-lg">by {book.author}</DialogDescription>

                  <div className="mt-6 space-y-3 text-sm text-foreground">
                        <div className="flex items-center gap-4">
                          <Hash className="h-4 w-4 text-muted-foreground" />
                          <span><span className="font-semibold">ISBN:</span> {book.isbn}</span>
                      </div>
                      <div className="flex items-center gap-4">
                          <Edit3 className="h-4 w-4 text-muted-foreground" />
                          <span><span className="font-semibold">Edition:</span> {book.edition}</span>
                      </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-4">
                      {book.amazonLink && (
                          <Button asChild variant="outline">
                              <Link href={book.amazonLink} target="_blank" rel="noopener noreferrer">
                                  Buy on Amazon <ExternalLink className="ml-2 h-4 w-4" />
                              </Link>
                          </Button>
                      )}
                      {book.ebayLink && (
                          <Button asChild variant="outline">
                              <Link href={book.ebayLink} target="_blank" rel="noopener noreferrer">
                                  Find on eBay <ExternalLink className="ml-2 h-4 w-4" />
                              </Link>
                          </Button>
                      )}
                  </div>
                </div>

                {studentListings.length > 0 && (
                    <div className="border-t pt-6">
                        <h3 className="flex items-center text-xl font-semibold mb-4">
                            <ShoppingCart className="mr-3 h-6 w-6" /> Student Marketplace Listings
                        </h3>
                         <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {studentListings.map(listing => (
                                <Card key={listing.id} className="p-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-2xl font-bold">${listing.price.toFixed(2)}</p>
                                        <Badge variant="secondary">{listing.condition}</Badge>
                                    </div>
                                    <p className="mt-2 text-sm text-muted-foreground">Seller: {listing.sellerName}</p>
                                    {listing.notes && <p className="mt-2 text-sm italic">"{listing.notes}"</p>}
                                    <ContactSellerDialog listing={listing} />
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function ContactSellerDialog({ listing }: { listing: Listing }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="mt-4 w-full bg-accent text-accent-foreground hover:bg-accent/90">
          <Mail className="mr-2 h-4 w-4" />
          Contact Seller
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Contact {listing.sellerName}</DialogTitle>
          <DialogDescription>
            Reach out to the seller to arrange a meetup and purchase this textbook.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p>You can contact {listing.sellerName} via email:</p>
          <a
            href={`mailto:${listing.contactInfo}`}
            className="font-medium text-primary underline"
          >
            {listing.contactInfo}
          </a>
          <p className="mt-4 text-sm text-muted-foreground">
            Remember to meet in a safe, public place on campus.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
