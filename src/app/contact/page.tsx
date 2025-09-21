
'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, Mail, MapPin, Contact as ContactIcon, Send, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { sendContactMessage } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Send className="mr-2 h-4 w-4" />
      )}
      Send Message
    </Button>
  );
}


export default function ContactPage() {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, isPending] = useActionState(sendContactMessage, { message: undefined });

  useEffect(() => {
    if (state?.message) {
      toast({
        title: 'Success!',
        description: state.message,
      });
      // Reset the form after successful submission
      formRef.current?.reset();
    }
  }, [state, toast]);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center">
            <ContactIcon className="mr-4 h-6 w-6" />
            Contact Us
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">
            Have questions or need help? Reach out to us through any of the methods below.
          </p>
          <div className="space-y-4">
            <div className="flex items-center">
              <Phone className="mr-4 h-5 w-5 text-primary" />
              <span className="text-lg font-medium">+1 (123) 456-7890</span>
            </div>
            <div className="flex items-center">
              <Mail className="mr-4 h-5 w-5 text-primary" />
              <a href="mailto:boilerbooklistings@purdue.edu" className="text-lg font-medium hover:underline">
                boilerbooklistings@purdue.edu
              </a>
            </div>
            <div className="flex items-start">
              <MapPin className="mr-4 mt-1 h-5 w-5 text-primary" />
              <div className="text-lg font-medium">
                <p>123 Boilermaker St.</p>
                <p>West Lafayette, IN 47907</p>
              </div>
            </div>
          </div>

          <Separator />

          <div>
             <h3 className="text-xl font-semibold mb-2">Give us Feedback</h3>
             <p className="text-muted-foreground mb-4">
                Questions, comments, or concerns? Fill out the form below and we will get back to you with a response as soon as possible!
            </p>
            <form ref={formRef} action={formAction} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Your Name</Label>
                  <Input id="name" name="name" placeholder="First Last" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Your Email</Label>
                  <Input id="email" name="email" type="email" placeholder="emailid@purdue.edu" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Leave your feedback below</Label>
                <Textarea id="message" name="message" placeholder="Question, comment, concern?..." required />
              </div>
               <SubmitButton />
            </form>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
