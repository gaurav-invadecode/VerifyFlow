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
  prompt: `You are a Legal Compliance Officer for a top-tier valuation firm. Your task is to draft a formal, high-stakes Engagement Letter (EL) for a new valuation assignment.

### Assignment Context:
- Client: {{{clientName}}}
- Assignment: {{{assetTitle}}}
- Scope Overview: {{{scopeDescription}}}
- Agreed Professional Fee: {{{agreedFee}}}
- Compliance Standard: {{{regulatoryBody}}}

### Structural & Formatting Instructions (STRICT):
1. **Clear Hierarchy**: Use bold uppercase headers for every major section.
2. **Spacing**: Use double line breaks (two newlines) between all paragraphs and sections to ensure a clean, professional layout.
3. **Legal Structure**: The letter MUST follow this exact sequence:
   - Date and Reference Number Placeholder
   - Recipient Information (Client Name and Address Placeholder)
   - Formal Subject Line
   - Salutation
   - **SECTION 1: INTRODUCTION** (Formal appointment statement)
   - **SECTION 2: SCOPE OF WORK** (Detailed technical activities based on the input scope)
   - **SECTION 3: PROFESSIONAL FEES & EXPENSES** (Detailed fee terms using {{{agreedFee}}})
   - **SECTION 4: TIMELINE & DELIVERABLES**
   - **SECTION 5: CLIENT OBLIGATIONS** (Data provision requirements)
   - **SECTION 6: CONFIDENTIALITY & CONFLICTS**
   - **SECTION 7: LIMITATION OF LIABILITY & INDEMNITY**
   - **SECTION 8: COMPLIANCE WITH {{{regulatoryBody}}} STANDARDS**
   - **SECTION 9: GOVERNING LAW**
   - Closure and Signature Blocks (Valuer & Client)

4. **Tone**: Extremely formal, precise, and legally sound.
5. **No Blocks**: Avoid giant blocks of text. Break long paragraphs into shorter, digestible points or numbered lists where appropriate.

Generate the full letter content and list the specific mandatory regulatory clauses included for verification.`,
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
