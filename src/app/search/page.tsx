
'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Loader2, BookOpen } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { searchAction } from '@/app/actions';
import TextbookListings from '@/components/textbook-listings';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg">
      {pending ? (
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
      ) : (
        <Search className="mr-2 h-5 w-5" />
      )}
      Search
    </Button>
  );
}


export default function SearchPage() {
  const [state, formAction, isPending] = useActionState(searchAction, { message: undefined, results: undefined });

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <section className="mb-12 max-w-2xl mx-auto">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center">
                    <Search className="mr-4 h-6 w-6" />
                    Search for Textbooks
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground mb-4">
                    Enter a Book Title, Author, ISBN, or 5-digit CRN to find required textbooks and student listings.
                </p>
                <form action={formAction} className="flex items-center gap-4">
                    <Input
                        id="query"
                        name="query"
                        placeholder="e.g., 'Concurrent Systems', 'Lea', or 9781626710092"
                        required
                        className="h-12 text-base"
                    />
                    <SubmitButton />
                </form>
            </CardContent>
        </Card>
      </section>

      <section id="results">
        {isPending ? (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-12 text-center">
            <Search className="h-12 w-12 animate-pulse text-muted-foreground" />
            <h3 className="mt-4 text-xl font-semibold text-foreground">
              Searching...
            </h3>
          </div>
        ) : state?.results && state.results.length > 0 ? (
          <TextbookListings studentListings={state.results} />
        ) : state?.message ? (
            <Alert variant="destructive" className="max-w-2xl mx-auto">
                <BookOpen className="h-4 w-4" />
                <AlertTitle>No Results</AlertTitle>
                <AlertDescription>
                    {state.message}
                </AlertDescription>
            </Alert>
        ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold text-foreground">
                Your search results will appear here.
              </h3>
              <p className="text-muted-foreground">
                Enter a search term above to get started.
              </p>
            </div>
        )}
      </section>
    </div>
  );
}
