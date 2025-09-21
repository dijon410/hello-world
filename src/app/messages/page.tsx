
'use client';

import { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageSquare, Send, User } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';


type Message = {
    role: 'user' | 'seller';
    content: string;
    timestamp: string;
};

type Conversation = {
    id: string;
    sellerName: string;
    sellerAvatar: string;
    bookTitle: string;
    messages: Message[];
}

const sellerAvatar = PlaceHolderImages.find(img => img.imageHint.includes('person portrait'))?.imageUrl || '';

const conversationsData: Conversation[] = [
    {
        id: 'convo-alex',
        sellerName: 'Alex Smith',
        sellerAvatar,
        bookTitle: 'START CONCURRENT & DIST...',
        messages: [
            { role: 'seller', content: "Hey! Yes, the book is still available. It's in great condition, like new.", timestamp: '10:02 AM' },
            { role: 'user', content: "Awesome! Would you be willing to go any lower on the price? Maybe $65?", timestamp: '10:05 AM' },
            { role: 'seller', content: "Hmm, I'm pretty firm on $75 since it's basically brand new. I can throw in my notes from the class though.", timestamp: '10:06 AM' },
            { role: 'user', content: "Deal! That sounds great. When and where can we meet?", timestamp: '10:08 AM' },
            { role: 'seller', content: "I can be at the PMU tomorrow around 1pm. Does that work for you?", timestamp: '10:10 AM' },
        ],
    },
    {
        id: 'convo-jane',
        sellerName: 'Jane Doe',
        sellerAvatar: 'https://picsum.photos/seed/person2/100/100',
        bookTitle: 'Persuasion',
        messages: [
            { role: 'user', content: "Hi, is 'Persuasion' still for sale?", timestamp: 'Yesterday' },
            { role: 'seller', content: "It is! Are you interested?", timestamp: 'Yesterday' },
            { role: 'user', content: "Yes! The listing says there's some writing in it. Is it a lot?", timestamp: 'Yesterday' },
            { role: 'seller', content: "Just some light pencil notes in a few chapters. I can erase them for you if you'd like.", timestamp: 'Yesterday' },
            { role: 'user', content: "No, that's okay! I'll take it. Can we meet at the WALC library this evening?", timestamp: 'Today 9:15 AM' },
        ],
    },
    {
        id: 'convo-sam',
        sellerName: 'Sam Jones',
        sellerAvatar: 'https://picsum.photos/seed/person3/100/100',
        bookTitle: 'A First Look at Comm...',
        messages: [
            { role: 'seller', content: "Hey, saw you were interested in the Communications textbook.", timestamp: '3 days ago' },
            { role: 'user', content: "Hi Sam, I am. Is the $45.50 price negotiable?", timestamp: '3 days ago' },
            { role: 'seller', content: "I could do $40 cash.", timestamp: '2 days ago' },
            { role: 'user', content: "That works for me. Are you on campus this week?", timestamp: 'Yesterday' },
        ],
    }
];


export default function MessagesPage() {
    const [selectedConversation, setSelectedConversation] = useState<Conversation>(conversationsData[0]);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Scroll to the bottom of the chat on new messages
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [selectedConversation]);


    return (
        <div className="container mx-auto px-4 py-8 md:py-12">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <MessageSquare className="mr-4 h-6 w-6" />
                        Messages
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {/* Conversations List */}
                        <div className="col-span-1 border-r pr-4">
                            <h3 className="mb-4 text-lg font-semibold">Conversations</h3>
                            <div className="space-y-2">
                                {conversationsData.map((convo) => (
                                     <div key={convo.id} onClick={() => setSelectedConversation(convo)} className={cn("cursor-pointer rounded-lg p-3", selectedConversation.id === convo.id ? 'bg-accent' : 'hover:bg-accent/50')}>
                                        <div className="flex items-center gap-3">
                                            <Avatar>
                                                <AvatarImage src={convo.sellerAvatar} alt={convo.sellerName} />
                                                <AvatarFallback>{convo.sellerName.substring(0,2)}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-semibold text-accent-foreground">
                                                    {convo.sellerName}
                                                </p>
                                                <p className="truncate text-sm text-muted-foreground">
                                                    Re: {convo.bookTitle}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Chat Window */}
                        <div className="col-span-2">
                            <h3 className="mb-4 text-lg font-semibold">
                                Conversation with {selectedConversation.sellerName}
                            </h3>
                            <div className="flex h-[60vh] flex-col rounded-lg border bg-card">
                                <div ref={chatContainerRef} className="flex-grow space-y-4 overflow-y-auto p-4">
                                    {selectedConversation.messages.map((msg, index) => (
                                        <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                            {msg.role === 'seller' && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={selectedConversation.sellerAvatar} alt={selectedConversation.sellerName} />
                                                    <AvatarFallback>{selectedConversation.sellerName.substring(0,2)}</AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div className={`max-w-xs rounded-lg p-3 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                                                <p className="text-sm">{msg.content}</p>
                                                <p className={`mt-1 text-right text-xs ${msg.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground/70'}`}>
                                                    {msg.timestamp}
                                                </p>
                                            </div>
                                            {msg.role === 'user' && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarFallback>ME</AvatarFallback>
                                                </Avatar>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex items-center gap-2 border-t p-4">
                                    <Input
                                        placeholder="Messaging is disabled for this demo."
                                        disabled={true}
                                    />
                                    <Button type="submit" disabled={true}>
                                        <Send className="h-4 w-4" />
                                        <span className="sr-only">Send</span>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
