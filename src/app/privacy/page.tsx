
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield } from 'lucide-react';

export default function PrivacyPage() {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    setFormattedDate(new Date().toLocaleDateString());
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="mr-4 h-6 w-6" />
            Privacy Policy
          </CardTitle>
        </CardHeader>
        <CardContent className="prose dark:prose-invert max-w-none">
          <h2>1. Introduction</h2>
          <p>
            Welcome to Boiler Book Listings. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our application.
          </p>
          
          <h2>2. Information We Collect</h2>
          <p>
            We may collect personal information that you voluntarily provide to us, such as your name, email address, and any contact information you provide when listing a book or contacting a seller. We also collect non-personal information, such as the course schedule image you upload, to provide our services.
          </p>

          <h2>3. Use of Your Information</h2>
          <p>
            We use the information we collect to:
          </p>
          <ul>
            <li>Provide, operate, and maintain our services.</li>
            <li>Connect you with other students to buy or sell textbooks.</li>
            <li>Respond to your comments, questions, and requests.</li>
            <li>Improve our application and user experience.</li>
          </ul>

          <h2>4. Sharing Your Information</h2>
          <p>
            We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. Your contact information is only shared within the application to facilitate the buying and selling process between users.
          </p>
          
          <h2>5. Data Security</h2>
          <p>
            We implement a variety of security measures to maintain the safety of your personal information. However, no electronic storage or transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
          </p>

           <h2>6. Changes to This Privacy Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page. You are advised to review this Privacy Policy periodically for any changes.
          </p>

          <p className="text-sm text-muted-foreground mt-6">
            Last updated: {formattedDate}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
