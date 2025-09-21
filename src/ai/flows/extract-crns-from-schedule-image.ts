'use server';

/**
 * @fileOverview Extracts course reference numbers (CRNs) from a schedule image.
 *
 * - extractCrnsFromScheduleImage - A function that extracts CRNs from a schedule image.
 * - ExtractCrnsFromScheduleImageInput - The input type for the function.
 * - ExtractCrnsFromScheduleImageOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractCrnsFromScheduleImageInputSchema = z.object({
  scheduleImage: z
    .string()
    .describe(
      "A screenshot of the class schedule, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractCrnsFromScheduleImageInput = z.infer<typeof ExtractCrnsFromScheduleImageInputSchema>;

const ExtractCrnsFromScheduleImageOutputSchema = z.object({
  crns: z
    .array(z.string().describe('A 5-digit Course Reference Number (CRN).'))
    .describe('An array of course reference numbers extracted from the schedule image.'),
});
export type ExtractCrnsFromScheduleImageOutput = z.infer<typeof ExtractCrnsFromScheduleImageOutputSchema>;

export async function extractCrnsFromScheduleImage(
  input: ExtractCrnsFromScheduleImageInput
): Promise<ExtractCrnsFromScheduleImageOutput> {
  return extractCrnsFromScheduleImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractCrnsFromScheduleImagePrompt',
  input: {schema: ExtractCrnsFromScheduleImageInputSchema},
  output: {schema: ExtractCrnsFromScheduleImageOutputSchema},
  prompt: `You are an AI assistant designed to extract course information from a class schedule image.

  Your ONLY task is to identify and extract the 5-digit Course Reference Numbers (CRNs) from the schedule.
  Look for a column labeled 'CRN' or similar and extract all the 5-digit numbers from it.
  
  Return the extracted information as a JSON object with a single key "crns" which is an array of strings.
  
  Here is the schedule image:
  {{media url=scheduleImage}}`,
});

const extractCrnsFromScheduleImageFlow = ai.defineFlow(
  {
    name: 'extractCrnsFromScheduleImageFlow',
    inputSchema: ExtractCrnsFromScheduleImageInputSchema,
    outputSchema: ExtractCrnsFromScheduleImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
