
'use client';

import { useRef, forwardRef, useImperativeHandle, useState, useTransition } from 'react';
import { createListing } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DollarSign, Loader2 } from 'lucide-react';
import { Textarea } from './ui/textarea';
import type { Listing } from '@/lib/types';


interface SellBookDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    isbn: string | null;
    onListingCreated?: (newListing: Listing) => void;
}

export interface SellBookDialogRef {
  reset: () => void;
}

type FieldErrors = Record<string, string[] | undefined>;

export const SellBookDialog = forwardRef<SellBookDialogRef, SellBookDialogProps>(
  ({ open, onOpenChange, isbn, onListingCreated }, ref) => {
    const formRef = useRef<HTMLFormElement>(null);
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    
    useImperativeHandle(ref, () => ({
      reset() {
        formRef.current?.reset();
        setFieldErrors({});
      },
    }));

    const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);

        startTransition(async () => {
            const result = await createListing(formData);

            if (result.error) {
                if (result.fieldErrors) {
                    setFieldErrors(result.fieldErrors);
                } else {
                    toast({
                        variant: 'destructive',
                        title: 'An error occurred',
                        description: result.error,
                    });
                }
            } else if (result.newListing) {
                if (onListingCreated) {
                    onListingCreated(result.newListing);
                }
                onOpenChange(false); // Close the dialog on success
            }
        });
    };

    const handleOpenChange = (isOpen: boolean) => {
      if (!isOpen) {
          formRef.current?.reset();
          setFieldErrors({});
      }
      onOpenChange(isOpen);
    };
    
    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent className="sm:max-w-[425px]" onPointerDownOutside={(e) => {
            if (e.target.closest('[data-radix-toast-announce-exclude]')) {
              e.preventDefault();
            }
          }}>
            <DialogHeader>
              <DialogTitle>Sell Your Textbook</DialogTitle>
              <DialogDescription>
                Enter your textbook details to create a listing.
              </DialogDescription>
            </DialogHeader>
            <form 
              onSubmit={handleFormSubmit}
              ref={formRef} 
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="isbn">ISBN</Label>
                <Input id="isbn" name="isbn" placeholder="e.g., 9780134093413" defaultValue={isbn || ''} required />
                {fieldErrors?.isbn && <p className="text-sm font-medium text-destructive">{fieldErrors.isbn[0]}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="price" name="price" type="number" step="0.01" placeholder="e.g., 75.00" className="pl-9" required />
                </div>
                {fieldErrors?.price && <p className="text-sm font-medium text-destructive">{fieldErrors.price[0]}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="condition">Condition</Label>
                <Select name="condition" defaultValue="Used - Good">
                    <SelectTrigger id="condition">
                      <SelectValue placeholder="Select a condition" />
                    </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">New</SelectItem>
                    <SelectItem value="Used - Like New">Used - Like New</SelectItem>
                    <SelectItem value="Used - Good">Used - Good</SelectItem>
                    <SelectItem value="Used - Fair">Used - Fair</SelectItem>
                  </SelectContent>
                </Select>
                {fieldErrors?.condition && <p className="text-sm font-medium text-destructive">{fieldErrors.condition[0]}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea id="notes" name="notes" placeholder="e.g., 'No highlighting, includes access code.'" />
                {fieldErrors?.notes && <p className="text-sm font-medium text-destructive">{fieldErrors.notes[0]}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact">Contact Email</Label>
                <Input id="contact" name="contact" type="email" placeholder="your-purdue-email@purdue.edu" required />
                {fieldErrors?.contact && <p className="text-sm font-medium text-destructive">{fieldErrors.contact[0]}</p>}
              </div>
              
              <DialogFooter>
                  <DialogClose asChild>
                      <Button variant="ghost" type="button">Cancel</Button>
                  </DialogClose>
                  <Button type="submit" disabled={isPending}>
                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Listing
                  </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
    );
  }
);
SellBookDialog.displayName = 'SellBookDialog';
