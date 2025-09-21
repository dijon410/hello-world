
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function TermsPage() {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    setFormattedDate(new Date().toLocaleDateString());
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-4 h-6 w-6" />
            Terms of Use
          </CardTitle>
        </CardHeader>
        <CardContent className="prose dark:prose-invert max-w-none">
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using Boiler Book Listings (the "Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by these terms, please do not use this Service.
          </p>
          
          <h2>2. Description of Service</h2>
          <p>
            Boiler Book Listings is a platform that allows students to find and list used textbooks. We use AI to extract textbook requirements from your class schedule and match you with listings from other students. We are a facilitator and are not involved in the actual transaction between buyers and sellers.
          </p>

          <h2>3. User Conduct</h2>
          <p>
            You agree to use the Service only for lawful purposes. You are solely responsible for the information you post and for your interactions with other users. You agree to:
          </p>
          <ul>
            <li>Provide accurate information in your listings.</li>
            <li>Communicate respectfully with other users.</li>
            <li>Meet in safe, public locations for transactions.</li>
            <li>Not use the service for any fraudulent or illegal activities.</li>
          </ul>

          <h2>4. Disclaimer of Warranties</h2>
          <p>
            The Service is provided on an "as is" and "as available" basis. Boiler Book Listings makes no warranties, expressed or implied, and hereby disclaims all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property.
          </p>
          
          <h2>5. Limitation of Liability</h2>
          <p>
            In no event shall Boiler Book Listings or its developers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on our website, even if we have been notified orally or in writing of the possibility of such damage.
          </p>
          
           <p className="text-sm text-muted-foreground mt-6">
            Last updated: {formattedDate}
          </p>

        </CardContent>
      </Card>
    </div>
  );
}
