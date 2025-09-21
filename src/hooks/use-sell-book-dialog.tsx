
'use client';

import { SellBookDialog } from '@/components/sell-book-dialog';
import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { Listing } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface SellBookDialogContextType {
  openDialog: (isbn?: string) => void;
  onListingCreated?: (newListing: Listing) => void;
}

const SellBookDialogContext = createContext<SellBookDialogContextType | undefined>(undefined);

export function useSellBookDialog(options?: { onListingCreated?: (newListing: Listing) => void }) {
  const context = useContext(SellBookDialogContext);
  if (!context) {
    throw new Error('useSellBookDialog must be used within a SellBookDialogProvider');
  }

  // This effect will register the onListingCreated callback from the component using the hook
  // with the provider's context.
  useEffect(() => {
    if (options?.onListingCreated) {
      context.onListingCreated = options.onListingCreated;
    }
    // Cleanup function to remove the callback when the component unmounts
    return () => {
      if (options?.onListingCreated) {
        context.onListingCreated = undefined;
      }
    };
  }, [options?.onListingCreated, context]);


  return context;
}

export function SellBookDialogProvider({ children }: { children: React.ReactNode }) {
  const [dialogState, setDialogState] = useState<{ open: boolean; isbn: string | null; key: number }>({
    open: false,
    isbn: null,
    key: 0,
  });

  const { toast } = useToast();
  // Use a ref to hold the callback. This allows the callback to be updated without
  // re-creating the context value, which would cause unnecessary re-renders.
  const onListingCreatedRef = useRef<((newListing: Listing) => void) | undefined>();

  const openDialog = useCallback((isbn?: string) => {
    setDialogState((prevState) => ({ 
      open: true, 
      isbn: isbn || null,
      // Incrementing the key forces React to re-mount the dialog, clearing its state.
      key: prevState.key + 1 
    }));
  }, []);

  const handleOpenChange = useCallback((open: boolean) => {
    setDialogState((prevState) => ({ ...prevState, open }));
    if (!open) {
      // Also clear ISBN when dialog closes
      setDialogState((prevState) => ({ ...prevState, isbn: null }));
    }
  }, []);

  const handleListingCreated = useCallback((newListing: Listing) => {
    toast({
      title: 'Success!',
      description: 'Your textbook has been listed.',
    });
    
    // If a callback has been registered, call it.
    if (onListingCreatedRef.current) {
      onListingCreatedRef.current(newListing);
    }
  }, [toast]);

  // The context value now includes a setter for the callback ref.
  const contextValue = {
    openDialog,
    set onListingCreated(callback: ((newListing: Listing) => void) | undefined) {
      onListingCreatedRef.current = callback;
    },
    get onListingCreated() {
      return onListingCreatedRef.current;
    }
  };

  return (
    <SellBookDialogContext.Provider value={contextValue}>
      {children}
      <SellBookDialog
        key={dialogState.key}
        open={dialogState.open}
        onOpenChange={handleOpenChange}
        isbn={dialogState.isbn}
        onListingCreated={handleListingCreated}
      />
    </SellBookDialogContext.Provider>
  );
}
