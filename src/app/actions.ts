

'use server';

import { z } from 'zod';
import { extractCrnsFromScheduleImage } from '@/ai/flows/extract-crns-from-schedule-image';
import { addListing, deleteAllMyListings, deleteListing, getAllListings, getListingsByIsbn as dbGetListingsByIsbn } from '@/lib/listings-db';
import { Listing, ListingWithTextbook, Textbook } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import Papa from 'papaparse';
import { PlaceHolderImages } from '@/lib/placeholder-images';


type FindTextbooksState = {
  listings?: ListingWithTextbook[];
  error?: string;
  foundCrns?: string[];
  matchedCrns?: string[];
};

export async function findTextbooksFromSchedule(
  prevState: FindTextbooksState,
  formData: FormData
): Promise<FindTextbooksState> {
  const scheduleImage = formData.get('scheduleImage') as string | null;

  if (!scheduleImage) {
    return { error: 'No schedule image provided.' };
  }

  try {
    const { crns: extractedCrns } = await extractCrnsFromScheduleImage({
      scheduleImage,
    });
    
    if (!extractedCrns || extractedCrns.length === 0) {
      return { 
        error: 'Could not find any CRNs in the image. Please try a different screenshot.',
        foundCrns: [],
        matchedCrns: [],
      };
    }

    console.log(`[actions.ts] Extracted CRNs: ${extractedCrns.join(', ')}`);

    const { requiredTextbooks, matchedCrns } = await getRequiredTextbooksForCrns(extractedCrns);
    
    if (!requiredTextbooks || requiredTextbooks.length === 0) {
        console.error(`[actions.ts] No required textbooks returned for CRNs: ${extractedCrns.join(', ')}`);
        return { 
            error: `We found courses for CRNs (${extractedCrns.join(', ')}), but couldn't find any required textbooks for them in our database. This may be because the books are not required or not yet in our system.`,
            foundCrns: extractedCrns,
            matchedCrns: matchedCrns,
        };
    }
    
    // Fetch all current listings from the database
    const allListings = await getAllListings();
    const listingsByIsbn = new Map(allListings.map(l => [l.textbookIsbn, l]));

    // Build the final list of student listings to return
    const listingsWithTextbookData: ListingWithTextbook[] = requiredTextbooks.map(book => {
      const existingListing = listingsByIsbn.get(book.isbn);

      if (existingListing) {
        // A student is selling this book, use their listing info
        return {
          ...existingListing,
          textbook: book,
          crn: book.crn,
          courseCode: book.courseCode,
        };
      } else {
        // No one is selling this book yet, create a placeholder to display the book info
        return {
          id: `placeholder-${book.isbn}-${book.crn}`,
          textbookIsbn: book.isbn,
          sellerName: 'No sellers yet',
          price: 0,
          condition: 'New', // Placeholder
          contactInfo: '',
          notes: 'Be the first to list this book!',
          textbook: book,
          crn: book.crn,
          courseCode: book.courseCode,
        };
      }
    });

    const hasRealListings = listingsWithTextbookData.some(l => !l.id.startsWith('placeholder-'));
    
    revalidatePath('/');
    
    let errorMessage: string | undefined = undefined;
    if (!hasRealListings) {
        errorMessage = "We found your required textbooks, but there are currently no student listings for them.";
    }


    return { 
        listings: listingsWithTextbookData,
        error: errorMessage,
        foundCrns: extractedCrns,
        matchedCrns: matchedCrns,
    };

  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred while processing the image.' };
  }
}

const CreateListingSchema = z.object({
  isbn: z.string().min(1, { message: 'ISBN is required.' }),
  price: z.coerce.number().positive('Price must be a positive number.'),
  condition: z.enum(['New', 'Used - Like New', 'Used - Good', 'Used - Fair']),
  contact: z.string().email('Please enter a valid email.'),
  notes: z.string().optional(),
});

type CreateListingState = {
    error?: string;
    fieldErrors?: Record<string, string[] | undefined>;
    newListing?: Listing;
}

export async function createListing(formData: FormData): Promise<CreateListingState> {
    const validatedFields = CreateListingSchema.safeParse({
        isbn: formData.get('isbn'),
        price: formData.get('price'),
        condition: formData.get('condition'),
        contact: formData.get('contact'),
        notes: formData.get('notes'),
    });

    if (!validatedFields.success) {
        return {
            error: 'Please correct the errors below.',
            fieldErrors: validatedFields.error.flatten().fieldErrors,
        }
    }
    
    const { isbn } = validatedFields.data;
    const book = await getTextbookByIsbn(isbn);

    if (!book) {
      return {
        error: "We couldn't find a textbook with that ISBN in our database. Please double-check your input."
      }
    }
    
    const newListingData: Omit<Listing, 'id'> = {
      textbookIsbn: book.isbn,
      sellerName: "Me", 
      price: validatedFields.data.price,
      condition: validatedFields.data.condition,
      contactInfo: validatedFields.data.contact,
      notes: validatedFields.data.notes,
      createdAt: Date.now(),
    };

    const newListing = await addListing(newListingData);
    
    revalidatePath('/my-listings');
    revalidatePath('/');
    
    return { 
        newListing: newListing,
    };
}


export async function removeListing(formData: FormData) {
    const listingId = formData.get('listingId') as string;

    if (!listingId) {
        return;
    }
    
    await deleteListing(listingId);
    
    revalidatePath('/my-listings');
}


type ContactFormState = {
    message?: string;
};

export async function sendContactMessage(prevState: ContactFormState, formData: FormData): Promise<ContactFormState> {
    console.log('Received contact form submission:');
    console.log('Name:', formData.get('name'));
    console.log('Email:', formData.get('email'));
    console.log('Message:', formData.get('message'));

    return { message: 'Message Sent!' };
}

export async function removeAllListings() {
    await deleteAllMyListings();
    revalidatePath('/my-listings');
}

type SearchState = {
  results?: ListingWithTextbook[];
  message?: string;
  query?: string;
}

async function mapTextbooksToListings(textbooks: (Textbook & { crn?: string, courseCode?: string})[]): Promise<ListingWithTextbook[]> {
    const allListings = await getAllListings();
    const listingsByIsbn = new Map(allListings.map(l => [l.textbookIsbn, l]));

    return textbooks.map(book => {
        const existingListing = listingsByIsbn.get(book.isbn);
        const crn = book.crn || 'N/A';
        const courseCode = book.courseCode || 'N/A';

        if (existingListing) {
            return {
                ...existingListing,
                textbook: book,
                crn,
                courseCode,
            };
        } else {
            return {
                id: `placeholder-${book.isbn}-${crn}`,
                textbookIsbn: book.isbn,
                sellerName: 'No sellers yet',
                price: 0,
                condition: 'New',
                contactInfo: '',
                notes: 'Be the first to list this book!',
                textbook: book,
                crn,
                courseCode,
            };
        }
    });
}

export async function searchAction(prevState: SearchState, formData: FormData): Promise<SearchState> {
    const query = formData.get('query') as string;
    if (!query) {
        return { message: 'Please enter a search term.' };
    }

    const trimmedQuery = query.trim();
    
    // 1. Check if the query is a 5-digit CRN
    if (/^\d{5}$/.test(trimmedQuery)) {
        const { requiredTextbooks } = await getRequiredTextbooksForCrns([trimmedQuery]);
        if (requiredTextbooks.length > 0) {
            return { 
                results: await mapTextbooksToListings(requiredTextbooks),
                query: trimmedQuery,
            };
        } else {
            return { message: `No required textbooks found for CRN: ${trimmedQuery}`, query: trimmedQuery };
        }
    }

    // 2. Check if the query is an ISBN
    const isbnRegex = /^(?=(?:\D*\d){10}(?:(?:\D*\d){3})?$)[\d-]+$/;
    if (isbnRegex.test(trimmedQuery)) {
        const textbook = await getTextbookByIsbn(trimmedQuery.replace(/-/g, ''));
        if (textbook) {
            return { 
                results: await mapTextbooksToListings([textbook]),
                query: trimmedQuery,
            };
        }
    }

    // 3. If not a CRN or ISBN, perform a general text search
    const textbooks = await searchTextbooksByQuery(trimmedQuery);
    if (textbooks.length > 0) {
        return { 
            results: await mapTextbooksToListings(textbooks),
            query: trimmedQuery,
        };
    }

    // 4. If no results found after all checks
    return { message: `No results found for "${trimmedQuery}"`, query: trimmedQuery };
}


// Server-only data fetching functions moved from lib/data.ts

let allTextbooksCache: any[] | null = null;

async function getAllTextbooks(): Promise<any[]> {
    if (allTextbooksCache) {
        return allTextbooksCache;
    }
    
    try {
        console.log('Fetching textbook data from CSV for the first time...');
        const csvUrl = 'https://firebasestorage.googleapis.com/v0/b/studio-1898514489-83d54.firebasestorage.app/o/CRN%20Database%20EXCEL%20-%20Sheet1.csv?alt=media&token=ff585a9f-890b-430e-a820-d1c7730e4339';
        
        const fetch = (await import('node-fetch')).default;
        
        const response = await fetch(csvUrl, { next: { revalidate: 3600 } } as any); 
        
        if (!response.ok) {
            throw new Error(`Failed to fetch CSV: ${response.statusText}`);
        }
        
        const csvText = await response.text();

        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    if (results.errors.length > 0) {
                        console.error("Errors during PapaParse:", results.errors);
                    }
                    console.log(`Successfully parsed ${results.data.length} records with PapaParse.`);
                    allTextbooksCache = results.data as any[];
                    resolve(allTextbooksCache);
                },
                error: (error: any) => {
                    console.error("Error parsing CSV with PapaParse:", error);
                    reject(error);
                }
            });
        });

    } catch (error) {
        console.error("Error fetching or parsing textbook CSV:", error);
        return [];
    }
}

export async function getTextbookByIsbn(isbn: string): Promise<Textbook | null> {
  const allTextbooks = await getAllTextbooks();
  if (!allTextbooks || allTextbooks.length === 0) {
    return null;
  }
  
  const bookInfo = allTextbooks.find(book => {
    return book && book.ISBN && String(book.ISBN).trim() === String(isbn).trim();
  });


  if (!bookInfo) {
      console.log(`No textbook found with ISBN: ${isbn}`);
      return null;
  }
    
    const defaultPlaceholderImage = PlaceHolderImages.find(img => img.id === 'textbook-1') || PlaceHolderImages[0];
    const imageUrl = bookInfo['Access Token'] || bookInfo.coverImageUrl || defaultPlaceholderImage.imageUrl;
    const title = bookInfo.Title ? String(bookInfo.Title).trim() : 'Title not available';

    return {
        isbn: String(bookInfo.ISBN),
        title: title,
        author: bookInfo.AUTHOR || 'Author not available',
        edition: String(bookInfo.EDITION) || 'NA',
        status: (bookInfo.STATUS as Textbook['status']) || 'None',
        coverImageUrl: imageUrl,
        coverImageUrlId: `db-${bookInfo.ISBN}`,
        amazonLink: bookInfo.AMAZON,
        ebayLink: bookInfo.EBAY,
    };
}


export async function searchTextbooksByQuery(query: string): Promise<Textbook[]> {
    const allTextbooksFromDb = await getAllTextbooks();
    if (!allTextbooksFromDb || allTextbooksFromDb.length === 0) {
        return [];
    }

    const lowercasedQuery = query.toLowerCase();
    const addedIsbns = new Set<string>();
    const results: Textbook[] = [];

    for (const bookInfo of allTextbooksFromDb) {
        const title = String(bookInfo.Title || '').toLowerCase();
        const isbn = String(bookInfo.ISBN || '');
        const author = String(bookInfo.AUTHOR || '').toLowerCase();

        if ((title.includes(lowercasedQuery) || isbn.includes(query) || author.includes(lowercasedQuery)) && bookInfo.Title && bookInfo.Title !== 'N/A') {
            const bookIsbn = String(bookInfo.ISBN).trim();
            if (bookIsbn && !addedIsbns.has(bookIsbn)) {
                const defaultPlaceholderImage = PlaceHolderImages.find(img => img.id === 'textbook-1') || PlaceHolderImages[0];
                const imageUrl = bookInfo['Access Token'] || bookInfo.coverImageUrl || defaultPlaceholderImage.imageUrl;

                results.push({
                    isbn: bookIsbn,
                    title: String(bookInfo.Title).trim(),
                    author: bookInfo.AUTHOR || 'Author not available',
                    edition: String(bookInfo.EDITION) || 'N/A',
                    status: (bookInfo.STATUS as Textbook['status']) || 'None',
                    coverImageUrl: imageUrl,
                    coverImageUrlId: `db-${bookIsbn}`,
                    amazonLink: bookInfo.AMAZON,
                    ebayLink: bookInfo.EBAY,
                });
                addedIsbns.add(bookIsbn);
            }
        }
    }

    return results;
}

export async function getListingsByIsbn(isbn: string): Promise<Listing[]> {
    return dbGetListingsByIsbn(isbn);
}
export async function getRequiredTextbooksForCrns(crns: string[]): Promise<{ requiredTextbooks: (Textbook & {crn: string, courseCode: string})[], matchedCrns: string[] }> {
  if (crns.length === 0) {
    return { requiredTextbooks: [], matchedCrns: [] };
  }

  const allTextbooksFromDb = await getAllTextbooks();
  if (!allTextbooksFromDb || allTextbooksFromDb.length === 0) {
    return { requiredTextbooks: [], matchedCrns: [] };
  }
  
  const requiredTextbooks: (Textbook & { crn: string; courseCode: string })[] = [];
  const matchedCrns: string[] = [];
  const addedIsbns = new Set<string>();
  const defaultPlaceholderImage = PlaceHolderImages.find(img => img.id === 'textbook-1') || PlaceHolderImages[0];
  
  for (const userCrn of crns) {
      for (const bookInfo of allTextbooksFromDb) {
          if (bookInfo && typeof bookInfo.Course === 'string' && bookInfo.Course.includes(userCrn)) {
              
              const bookIsbn = bookInfo.ISBN ? String(bookInfo.ISBN).trim() : null;

              if (bookIsbn && bookIsbn !== 'N/A' && bookInfo.Title && bookInfo.Title !== 'N/A') {
                  
                  // This check prevents adding the same book from multiple CRNs
                  if (addedIsbns.has(bookIsbn)) {
                     const existingBook = requiredTextbooks.find(b => b.isbn === bookIsbn);
                      if (existingBook) {
                          // Append the new course code/crn if it's not already there
                          if (!existingBook.courseCode.includes(userCrn)) {
                              existingBook.courseCode += `, ${userCrn}`;
                          }
                      }
                     continue;
                  }
                  
                  addedIsbns.add(bookIsbn);
                  
                  const imageUrl = bookInfo['Access Token'] || bookInfo.coverImageUrl || defaultPlaceholderImage.imageUrl;
                  
                  requiredTextbooks.push({
                      crn: userCrn,
                      courseCode: bookInfo.Course,
                      isbn: bookIsbn,
                      title: String(bookInfo.Title).trim(),
                      author: bookInfo.AUTHOR || 'Author not available',
                      edition: String(bookInfo.EDITION) || 'N/A',
                      status: (bookInfo.STATUS as Textbook['status']) || 'None',
                      coverImageUrl: imageUrl,
                      coverImageUrlId: `db-${bookIsbn}`,
                      amazonLink: bookInfo.AMAZON,
                      ebayLink: bookInfo.EBAY,
                  });
                  
                  if (!matchedCrns.includes(userCrn)) {
                      matchedCrns.push(userCrn);
                  }
              }
          }
      }
  }
  
  console.log(`[getRequiredTextbooksForCrns] Finished search. Found ${requiredTextbooks.length} required textbooks. Matched CRNs: ${matchedCrns.join(', ')}`);
  return { requiredTextbooks, matchedCrns };
}
    

