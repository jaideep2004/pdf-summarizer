'use server';

import { summarizePdf, type SummarizePdfInput } from '@/ai/flows/summarize-pdf';
import { qaPdf, type QaPdfInput } from '@/ai/flows/qa-pdf';
import { z } from 'zod';

const SummaryActionInputSchema = z.object({
  pdfDataUri: z.string(),
});

export async function generateSummaryAction(
  input: SummarizePdfInput
): Promise<{ summary?: string; error?: string }> {
  try {
    const validatedInput = SummaryActionInputSchema.parse(input);
    const result = await summarizePdf(validatedInput);
    return { summary: result.summary };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `Failed to generate summary. ${errorMessage}` };
  }
}

const QAActionInputSchema = z.object({
    pdfDataUri: z.string(),
    question: z.string(),
});

export async function askQuestionAction(
    input: QaPdfInput
): Promise<{ answer?: string; error?: string }> {
    try {
        const validatedInput = QAActionInputSchema.parse(input);
        const result = await qaPdf(validatedInput);
        return { answer: result.answer };
    } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
        return { error: `Failed to get answer. ${errorMessage}` };
    }
}
