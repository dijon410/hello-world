
// src/lib/listings-db.ts
'use server';

// import { db } from './firebase';
// import { ref, get, set, push, query, orderByChild, equalTo, remove } from 'firebase/database';
import { type Listing } from './types';
import localListings from './listings.json';

// In a real app, you might want more sophisticated caching.
// For this demo, we'll keep it simple and refetch when needed,
// relying on revalidatePath/revalidateTag for on-demand updates.

let allListings: Listing[] = [...localListings.listings];


/**
 * Fetches all listings from the local data.
 * @returns A promise that resolves to an array of all listings.
 */
export async function getAllListings(): Promise<Listing[]> {
    // In a file-based system, we would read the file here.
    // For this demo, we'll use an in-memory array that's reset on server restart.
    return Promise.resolve(allListings.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
}

/**
 * Adds a new listing to the local data.
 * @param newListing - The new listing object to add (without an ID).
 * @returns A promise that resolves to the newly created listing with its ID.
 */
export async function addListing(newListing: Omit<Listing, 'id'>): Promise<Listing> {
    const newId = `listing-${Date.now()}-${Math.random()}`;
    const listingWithId: Listing = {
        ...newListing,
        id: newId,
    };
    allListings.unshift(listingWithId); // Add to the beginning of the array
    // In a real file-based system, we would write back to the file here.
    return Promise.resolve(listingWithId);
}

/**
 * Removes a specific listing by its ID from local data.
 * @param listingId - The ID of the listing to remove.
 */
export async function deleteListing(listingId: string): Promise<void> {
    allListings = allListings.filter(l => l.id !== listingId);
    return Promise.resolve();
}


/**
 * Fetches listings for a specific textbook ISBN from local data.
 * @param isbn - The ISBN of the textbook.
 * @returns A promise that resolves to an array of listings for that ISBN.
 */
export async function getListingsByIsbn(isbn: string): Promise<Listing[]> {
    const listings = await getAllListings();
    return listings.filter(listing => listing.textbookIsbn === isbn);
}


/**
 * Removes all listings created by the user with sellerName 'Me'.
 * This is a demo-specific function. In a real app, you'd use user IDs.
 */
export async function deleteAllMyListings(): Promise<void> {
    allListings = allListings.filter(l => l.sellerName !== 'Me');
    return Promise.resolve();
}
