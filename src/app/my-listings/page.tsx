

'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { List, BookOpen, Trash2 } from 'lucide-react';
import { getAllListings } from '@/lib/listings-db';
import { getTextbookByIsbn } from '@/app/actions';
import { type Textbook, type Listing } from '@/lib/types';
import { ListingCard } from '@/components/listing-client-components';
import { Button } from '@/components/ui/button';
import { removeAllListings } from '@/app/actions';
import { useSellBookDialog } from '@/hooks/use-sell-book-dialog';


type ListingWithTextbookDetails = Listing & { textbook: Textbook | null };


function RemoveAllButton({ onRemoved }: { onRemoved: () => void }) {
    const handleRemove = async () => {
        await removeAllListings();
        onRemoved();
    };

    return (
        <form action={handleRemove}>
            <Button variant="destructive" size="sm">
                <Trash2 className="mr-2 h-4 w-4" />
                Remove All My Listings
            </Button>
        </form>
    )
}


export default function MyListingsPage() {
    const [myListings, setMyListings] = useState<ListingWithTextbookDetails[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const onListingCreated = useCallback(async (newListing: Listing) => {
        const textbook = await getTextbookByIsbn(newListing.textbookIsbn);
        const newListingWithDetails: ListingWithTextbookDetails = {
            ...newListing,
            textbook,
        };
        setMyListings(currentListings => [newListingWithDetails, ...currentListings]);
    }, []);

    useSellBookDialog({ onListingCreated });
    
    useEffect(() => {
        async function getMyListings() {
            setIsLoading(true);
            const allListings = await getAllListings();
            // In a real app, this would filter by the logged-in user's ID
            const myDemoListings = allListings.filter(l => l.sellerName === 'Me');
            
            if (myDemoListings.length === 0) {
                setMyListings([]);
                setIsLoading(false);
                return;
            }
            
            const listingsWithDetails: ListingWithTextbookDetails[] = [];

            for (const listing of myDemoListings) {
                const textbook = await getTextbookByIsbn(listing.textbookIsbn);
                listingsWithDetails.push({ ...listing, textbook });
            }

            setMyListings(listingsWithDetails.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
            setIsLoading(false);
        }

        getMyListings();
    }, []);

    const handleAllListingsRemoved = () => {
        setMyListings([]);
    };
    
    const handleListingRemoved = (listingId: string) => {
        setMyListings(currentListings => currentListings.filter(l => l.id !== listingId));
    };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
                <List className="mr-4 h-6 w-6" />
                My Textbook Listings
            </CardTitle>
            {myListings.length > 0 && <RemoveAllButton onRemoved={handleAllListingsRemoved} />}
          </div>
        </CardHeader>
        <CardContent>
          { isLoading ? (
             <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-12 text-center">
              <BookOpen className="h-12 w-12 animate-pulse text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold text-foreground">
                Loading your listings...
              </h3>
            </div>
          ) : myListings.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {myListings.map(listing => (
                <ListingCard key={listing.id} listing={listing} onListingRemoved={handleListingRemoved} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold text-foreground">
                You haven't listed any books yet.
              </h3>
              <p className="mt-2 text-muted-foreground">
                Click the "Sell a Book" button to create your first listing.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
