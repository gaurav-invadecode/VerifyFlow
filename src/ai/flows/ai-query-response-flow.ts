
'use server';
/**
 * @fileOverview A Genkit flow for drafting technical responses to client and regulatory queries.
 *
 * - aiQueryResponse - A function that generates a professional response draft for a query.
 * - AiQueryResponseInput - The input type for the aiQueryResponse function.
 * - AiQueryResponseOutput - The return type for the aiQueryResponse function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiQueryResponseInputSchema = z.object({
  queryText: z.string().describe('The raw text of the query received from the client or regulator.'),
  queryCategory: z.string().describe('The category of the query (e.g., Technical, Regulatory, Financial).'),
  assignmentContext: z.string().describe('Key details about the assignment and the valuation findings.'),
  tonePreference: z.string().optional().default('Formal and Technical').describe('The desired tone for the response.'),
});
export type AiQueryResponseInput = z.infer<typeof AiQueryResponseInputSchema>;

const AiQueryResponseOutputSchema = z.object({
  responseDraft: z.string().describe('The AI-generated draft of the technical response.'),
  reasoning: z.string().describe('The logic behind the proposed response, citing standards if applicable.'),
  suggestedAttachments: z.array(z.string()).describe('List of documents or data points that should be attached to support this response.'),
});
export type AiQueryResponseOutput = z.infer<typeof AiQueryResponseOutputSchema>;

export async function aiQueryResponse(input: AiQueryResponseInput): Promise<AiQueryResponseOutput> {
  return aiQueryResponseFlow(input);
}

const aiQueryResponsePrompt = ai.definePrompt({
  name: 'aiQueryResponsePrompt',
  input: { schema: AiQueryResponseInputSchema },
  output: { schema: AiQueryResponseOutputSchema },
  prompt: `You are an expert valuation professional and compliance officer. Your task is to draft a precise, technical, and professional response to a query related to a recently dispatched valuation report.

### Context:
Assignment Details: {{{assignmentContext}}}
Query Category: {{{queryCategory}}}
Desired Tone: {{{tonePreference}}}

### Query:
"""
{{{queryText}}}
"""

### Instructions:
1. Address the technical aspects of the query objectively.
2. Reference international or national valuation standards (IVS, IBBI, RICS) if the query challenges methodology.
3. Keep the response professional and avoid defensive language.
4. If information is missing to provide a full answer, state what is needed.

Generate the response draft, your reasoning for this draft, and any supporting documents that should be included.`,
});

const aiQueryResponseFlow = ai.defineFlow(
  {
    name: 'aiQueryResponseFlow',
    inputSchema: AiQueryResponseInputSchema,
    outputSchema: AiQueryResponseOutputSchema,
  },
  async (input) => {
    const { output } = await aiQueryResponsePrompt(input);
    return output!;
  }
);
