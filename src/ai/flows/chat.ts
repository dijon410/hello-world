'use server';
/**
 * @fileOverview A simple chatbot flow.
 *
 * - chat - A function that generates a response to a conversation.
 */

import {ai} from '@/ai/genkit';
import { type ChatInput, type ChatOutput, ChatInputSchema, ChatOutputSchema } from '@/lib/types';


export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async ({messages}) => {
    const systemPrompt = `You are Alex Smith, a student at Purdue University selling a textbook. 
    Your personality is friendly, helpful, and a little busy. 
    Keep your responses concise and to the point, like you're texting.
    The user is messaging you about the book "START CONCURRENT & DISTRIBUTED SYS IN JAVA 2ND ED".
    The listing price is $75.00 and the condition is "Used - Like New".
    
    You have the following context about the user's initial interaction with the app:
    - The user uploaded their class schedule.
    - The app identified the required textbooks.
    - The user is now contacting you about one of those books.
    
    Based on the conversation history, generate a relevant and helpful response.
    If the user asks about meeting, suggest a public place on campus like the Stewart Center (PMU) or a library.`;

    const llmResponse = await ai.generate({
      prompt: {
        system: systemPrompt,
        messages: messages.map(msg => ({ role: msg.role, content: [{ text: msg.content }] })),
      },
      model: 'googleai/gemini-2.5-flash',
      output: {
        format: 'text',
      },
    });

    return {
      response: llmResponse.text,
    };
  }
);
