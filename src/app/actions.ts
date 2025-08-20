'use server';

import { summarizePdf, type SummarizePdfInput } from '@/ai/flows/summarize-pdf';
import { z } from 'zod';

const ActionInputSchema = z.object({
  pdfDataUri: z.string(),
});

export async function generateSummaryAction(
  input: SummarizePdfInput
): Promise<{ summary?: string; error?: string }> {
  try {
    const validatedInput = ActionInputSchema.parse(input);
    const result = await summarizePdf(validatedInput);
    return { summary: result.summary };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `Failed to generate summary. ${errorMessage}` };
  }
}
