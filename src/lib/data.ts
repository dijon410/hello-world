

import Papa from 'papaparse';

// This file is now only responsible for fetching and parsing the CSV data.
// All functions that query this data have been moved to src/app/actions.ts
// to ensure they are only ever executed on the server, resolving a build error.

let allTextbooksCache: any[] | null = null;

export async function fetchAndParseCsv() {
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

        return new Promise<any[]>((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    if (results.errors.length > 0) {
                        console.error("Errors during PapaParse:", results.errors);
                    }
                    console.log(`Successfully parsed ${results.data.length} records with PapaParse.`);
                    allTextbooksCache = results.data;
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
