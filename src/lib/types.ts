import { z } from 'zod';

export interface Textbook {
  isbn: string;
  title: string;
  author: string;
  edition: string;
  coverImageUrlId: string;
  coverImageUrl: string;
  status: 'Required' | 'Optional' | 'Choice' | 'Recommended' | 'None';
  amazonLink?: string;
  ebayLink?: string;
}

export interface Listing {
  id:string;
  textbookIsbn: string;
  sellerName: string;
  price: number;
  condition: 'New' | 'Used - Like New' | 'Used - Good' | 'Used - Fair';
  contactInfo: string;
  notes?: string;
  offers?: number;
  createdAt?: number;
}

export interface ListingWithTextbook extends Listing {
  textbook: Textbook;
  crn: string;
  courseCode: string;
}
