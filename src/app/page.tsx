
'use client';

import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { BookOpen, Search, Info } from 'lucide-react';
import { type ListingWithTextbook, type Listing } from '@/lib/types';
import ScheduleUploadForm from '@/components/schedule-upload-form';
import TextbookListings from '@/components/textbook-listings';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useSellBookDialog } from '@/hooks/use-sell-book-dialog';


export default function Home() {
  const [listings, setListings] = useState<ListingWithTextbook[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundCrns, setFoundCrns] = useState<string[]>([]);
  const [matchedCrns, setMatchedCrns] = useState<string[]>([]);

  const onListingCreated = useCallback((newListing: Listing) => {
      // When a book is sold via the dialog, update the listings on this page.
      if (!newListing) return;

      setListings(currentListings => {
        // Find the placeholder for the book that was just sold
        const placeholderIndex = currentListings.findIndex(
          l => l.id.startsWith('placeholder-') && l.textbookIsbn === newListing.textbookIsbn
        );

        if (placeholderIndex !== -1) {
          const textbook = currentListings[placeholderIndex].textbook;
          const courseCode = currentListings[placeholderIndex].courseCode;
          const crn = currentListings[placeholderIndex].crn;

          const newListingWithDetails: ListingWithTextbook = {
            ...newListing,
            textbook,
            courseCode,
            crn,
          };
          
          // Replace the placeholder with the new listing
          const updatedListings = [...currentListings];
          updatedListings[placeholderIndex] = newListingWithDetails;
          return updatedListings;

        }
        
        return currentListings;
      });
  }, []);

  useSellBookDialog({ onListingCreated });

  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-students');

  const handleResults = (res: {listings?: ListingWithTextbook[], error?: string | null, foundCrns?: string[], matchedCrns?: string[]}) => {
    setListings(res.listings || []);
    setError(res.error || null);
    setFoundCrns(res.foundCrns || []);
    setMatchedCrns(res.matchedCrns || []);
  }

  const hasAnyBooks = listings.length > 0;
  const hasCrnInfo = foundCrns.length > 0;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <section className="mb-16 rounded-lg bg-card p-8 shadow-md">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <div className="order-2 md:order-1">
            <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Turn Your Syllabus into Savings
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Upload a screenshot of your class schedule. We'll find the books
              you need from students on campus.
            </p>
            <ScheduleUploadForm
              onResults={handleResults}
              onLoading={setIsLoading}
            />
          </div>
          <div className="order-1 md:order-2">
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                width={600}
                height={400}
                className="rounded-lg object-cover shadow-lg"
                data-ai-hint={heroImage.imageHint}
                priority
              />
            )}
          </div>
        </div>
      </section>

      <section id="results">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-12 text-center">
            <Search className="h-12 w-12 animate-pulse text-muted-foreground" />
            <h3 className="mt-4 text-xl font-semibold text-foreground">
              Searching for textbooks...
            </h3>
            <p className="text-muted-foreground">
              Our AI is scanning your schedule and finding matching books.
            </p>
          </div>
        ) : error && !hasAnyBooks ? (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-destructive/50 bg-card p-12 text-center">
             <BookOpen className="h-12 w-12 text-destructive" />
            <h3 className="mt-4 text-xl font-semibold text-destructive">
              {error}
            </h3>
            <p className="text-muted-foreground">
              Please try uploading your schedule again.
            </p>
          </div>
        ) : hasAnyBooks || hasCrnInfo ? (
           <div className='space-y-8'>
            {error && hasAnyBooks && (
              <Alert className="bg-blue-50 border-blue-200 text-blue-800">
                <Info className="h-4 w-4 !text-blue-600" />
                <AlertTitle>Note</AlertTitle>
                <AlertDescription>
                  {error}
                </AlertDescription>
              </Alert>
            )}
            { hasAnyBooks && <TextbookListings studentListings={listings} />}
           </div>
        ) : (
          !error && ( // Only show placeholder if there's no error
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold text-foreground">
                Your textbook listings will appear here!
              </h3>
              <p className="text-muted-foreground">
                Upload your schedule to get started!
              </p>
            </div>
          )
        )}
      </section>
    </div>
  );
}
