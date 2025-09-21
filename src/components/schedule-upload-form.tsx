'use client';

import { useEffect, useState, useActionState } from 'react';
import { Upload, Loader2, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { findTextbooksFromSchedule } from '@/app/actions';
import { type ListingWithTextbook } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface ScheduleUploadFormProps {
  onResults: (results: { listings?: ListingWithTextbook[], error?: string | null, foundCrns?: string[], matchedCrns?: string[] }) => void;
  onLoading: (isLoading: boolean) => void;
}

export default function ScheduleUploadForm({
  onResults,
  onLoading,
}: ScheduleUploadFormProps) {
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const { toast } = useToast();

  const initialState = { error: undefined, listings: undefined, foundCrns: undefined, matchedCrns: undefined };
  const [state, formAction, isPending] = useActionState(
    findTextbooksFromSchedule,
    initialState
  );

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setImageDataUrl(loadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    onLoading(isPending);
    if (!isPending && state) {
      onResults(state);

      const hasStudentListings = (state.listings || []).some(l => !l.id.startsWith('placeholder-'));

      if (state.error && !state.listings?.length) {
        // Error toast only if there are no results to show
        toast({
            variant: 'destructive',
            title: 'An error occurred',
            description: state.error,
        });
      } else if (state.listings && state.listings.length > 0) {
        // Success toast only on successful fetch of real listings
        toast({
            title: "Success!",
            description: `Found ${state.listings?.length} of your required textbooks.`,
        });
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, isPending]);
  

  return (
    <form
      action={formAction}
      className="mt-6 flex flex-col items-start gap-4 sm:flex-row"
    >
      <input
        type="hidden"
        name="scheduleImage"
        value={imageDataUrl}
        readOnly
      />
      <div className="relative w-full sm:w-auto sm:flex-grow">
        <label
          htmlFor="schedule-upload"
          className="flex h-12 w-full cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-primary/50 bg-background px-4 py-2 text-foreground transition-colors hover:bg-primary/10"
        >
          <Upload className="mr-2 h-5 w-5" />
          <span>{fileName || 'Choose schedule screenshot'}</span>
        </label>
        <Input
          id="schedule-upload"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
          required
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="w-full sm:w-auto"
        disabled={isPending || !imageDataUrl}
      >
        {isPending ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Search className="mr-2 h-5 w-5" />
        )}
        Find Books
      </Button>
    </form>
  );
}
