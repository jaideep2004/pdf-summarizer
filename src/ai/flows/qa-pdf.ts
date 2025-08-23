'use server';

/**
 * @fileOverview A PDF Q&A AI agent.
 *
 * - qaPdf - A function that handles the PDF Q&A process.
 * - QaPdfInput - The input type for the qaPdf function.
 * - QaPdfOutput - The return type for the qaPdf function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QaPdfInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      'A PDF document as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
  question: z.string().describe('The question to ask about the PDF document.'),
});
export type QaPdfInput = z.infer<typeof QaPdfInputSchema>;

const QaPdfOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about the PDF document.'),
});
export type QaPdfOutput = z.infer<typeof QaPdfOutputSchema>;

export async function qaPdf(input: QaPdfInput): Promise<QaPdfOutput> {
  return qaPdfFlow(input);
}

const prompt = ai.definePrompt({
  name: 'qaPdfPrompt',
  input: {schema: QaPdfInputSchema},
  output: {schema: QaPdfOutputSchema},
  prompt: `You are an expert at answering questions about documents.

  Please answer the following question based on the provided PDF document.
  PDF Document: {{media url=pdfDataUri}}
  Question: {{{question}}}
  `,
});

const qaPdfFlow = ai.defineFlow(
  {
    name: 'qaPdfFlow',
    inputSchema: QaPdfInputSchema,
    outputSchema: QaPdfOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
