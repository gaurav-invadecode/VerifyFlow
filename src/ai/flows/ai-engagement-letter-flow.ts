'use server';
/**
 * @fileOverview A Genkit flow for drafting formal engagement letters once a lead is won.
 *
 * - aiEngagementLetterDrafting - A function that generates a professional engagement letter.
 * - AiEngagementLetterInput - The input type for the function.
 * - AiEngagementLetterOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiEngagementLetterInputSchema = z.object({
  clientName: z.string().describe('The name of the client entity.'),
  assetTitle: z.string().describe('The title of the valuation assignment.'),
  scopeDescription: z.string().describe('The finalized scope of work.'),
  agreedFee: z.string().describe('The final agreed fee amount.'),
  regulatoryBody: z.string().describe('The standards to follow (e.g., IBBI, RICS).'),
});
export type AiEngagementLetterInput = z.infer<typeof AiEngagementLetterInputSchema>;

const AiEngagementLetterOutputSchema = z.object({
  letterContent: z.string().describe('The full text of the professional engagement letter.'),
  mandatoryClausesIncluded: z.array(z.string()).describe('List of key regulatory clauses added.'),
});
export type AiEngagementLetterOutput = z.infer<typeof AiEngagementLetterOutputSchema>;

export async function aiEngagementLetterDrafting(input: AiEngagementLetterInput): Promise<AiEngagementLetterOutput> {
  return aiEngagementLetterFlow(input);
}

const aiEngagementLetterPrompt = ai.definePrompt({
  name: 'aiEngagementLetterPrompt',
  input: { schema: AiEngagementLetterInputSchema },
  output: { schema: AiEngagementLetterOutputSchema },
  prompt: `You are a Legal Compliance Officer for a top-tier valuation firm. Your task is to draft a formal Engagement Letter (EL) for a new assignment.

### Assignment Details:
- Client: {{{clientName}}}
- Subject: {{{assetTitle}}}
- Scope: {{{scopeDescription}}}
- Agreed Fee: {{{agreedFee}}}
- Standards: {{{regulatoryBody}}}

### Instructions:
1. Use a highly formal, professional tone.
2. Include standard sections: Introduction, Scope of Work, Fee and Expenses, Timeline, Confidentiality, and Governing Law.
3. Ensure clauses specific to {{{regulatoryBody}}} are explicitly mentioned.
4. The letter should be ready for client signature.

Generate the engagement letter text and list the mandatory clauses included for verification.`,
});

const aiEngagementLetterFlow = ai.defineFlow(
  {
    name: 'aiEngagementLetterFlow',
    inputSchema: AiEngagementLetterInputSchema,
    outputSchema: AiEngagementLetterOutputSchema,
  },
  async (input) => {
    const { output } = await aiEngagementLetterPrompt(input);
    return output!;
  }
);
