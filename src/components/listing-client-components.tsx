

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { removeListing } from '@/app/actions';
import { type Listing, type Textbook } from '@/lib/types';
import { DollarSign, Clock, MessageCircle, Trash2 } from 'lucide-react';

type ListingWithTextbookDetails = Listing & { textbook: Textbook | null };


export function ListingCard({ 
    listing, 
    onListingRemoved 
}: { 
    listing: ListingWithTextbookDetails,
    onListingRemoved: (listingId: string) => void,
}) {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    if (listing.createdAt) {
      const date = new Date(listing.createdAt);
      // Format to local date and time
      setFormattedDate(date.toLocaleDateString(undefined, { month: '2-digit', day: '2-digit', year: '2-digit'}) + ', ' + date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit'}));
    }
  }, [listing.createdAt]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg cursor-pointer">
          <div className="relative h-48 w-full bg-muted">
            {listing.textbook && (
                 <Image
                    src={listing.textbook.coverImageUrl}
                    alt={listing.textbook.title}
                    fill
                    className="object-cover"
                    data-ai-hint="book cover"
                />
            )}
          </div>
          <CardContent className="p-4 flex-grow flex flex-col">
             <h3 className="text-lg font-semibold font-headline flex-grow">
              {listing.textbook?.title || `Book for ISBN: ${listing.textbookIsbn}`}
            </h3>
             {listing.textbook && <p className="mt-1 text-sm text-muted-foreground">
              by {listing.textbook.author}
            </p>}
            <div className="mt-4 flex items-center justify-between">
              <p className="flex items-center text-2xl font-bold">
                <DollarSign className="mr-1 h-5 w-5" />
                {listing.price.toFixed(2)}
              </p>
              <Badge variant="secondary">{listing.condition}</Badge>
            </div>
            {listing.notes && (
              <p className="mt-2 text-sm italic text-muted-foreground">"{listing.notes}"</p>
            )}
            <div className="flex items-center justify-between mt-4">
              {listing.createdAt && (
                <div className="flex items-center text-xs text-muted-foreground">
                  <Clock className="mr-1.5 h-3 w-3" />
                  <span>{formattedDate}</span>
                </div>
              )}
               <Button variant="outline" size="sm" className="ml-auto">View Details</Button>
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
          <MyListingDetailDialog listing={listing} onListingRemoved={onListingRemoved} />
      </DialogContent>
    </Dialog>
  )
}

function RemoveListingForm({listingId, onRemoved}: {listingId: string, onRemoved: () => void}) {
    const handleRemove = async () => {
        const formData = new FormData();
        formData.append('listingId', listingId);
        await removeListing(formData);
        onRemoved();
    }
    return (
        <form action={handleRemove}>
            <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" /> Remove Listing
            </Button>
        </form>
    )
}

export function MyListingDetailDialog({ 
    listing, 
    onListingRemoved 
}: { 
    listing: ListingWithTextbookDetails,
    onListingRemoved: (listingId: string) => void,
}) {
    const [formattedDate, setFormattedDate] = useState('');
    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
      if (listing.createdAt) {
        const date = new Date(listing.createdAt);
        // Format to a more readable local date and time string for the dialog
        setFormattedDate(date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short'}));
      }
    }, [listing.createdAt]);

    if (!listing.textbook) return null;
    
    const handleRemoved = () => {
        onListingRemoved(listing.id);
        // We might want to close the dialog after removing the listing.
        // This is tricky because DialogClose is the canonical way.
        // For now, the parent will unmount this component, closing it.
    }

    return (
        <>
            <DialogHeader>
                <DialogTitle className="text-2xl font-headline">{listing.textbook.title}</DialogTitle>
                <DialogDescription>
                    Your listing for <span className="font-semibold">{listing.textbook.title}</span> by {listing.textbook.author}.
                </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Your Listing Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <p><strong>Price:</strong> ${listing.price.toFixed(2)}</p>
                            <p><strong>Condition:</strong> {listing.condition}</p>
                            {listing.notes && <p><strong>Notes:</strong> "{listing.notes}"</p>}
                            <p><strong>Contact:</strong> {listing.contactInfo}</p>
                             {listing.createdAt && <p><strong>Listed On:</strong> {formattedDate}</p>}
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center text-lg">
                                <MessageCircle className="mr-2 h-5 w-5" />
                                Offers
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold">{listing.offers || 0}</p>
                            <p className="text-sm text-muted-foreground">Interested buyers</p>
                        </CardContent>
                    </Card>

                </div>
                <div className="relative">
                     <Image
                        src={listing.textbook.coverImageUrl}
                        alt={`Cover of ${listing.textbook.title}`}
                        width={400}
                        height={600}
                        className="w-full rounded-lg object-contain shadow-md"
                    />
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Close</Button>
                </DialogClose>
                <RemoveListingForm listingId={listing.id} onRemoved={handleRemoved} />
            </DialogFooter>
        </>
    );
}
