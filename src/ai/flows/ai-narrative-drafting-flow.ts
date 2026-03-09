'use server';
/**
 * @fileOverview This file implements a Genkit flow for AI-assisted narrative drafting in valuation reports.
 *
 * - aiNarrativeDrafting - A function that generates an initial draft of a report narrative section.
 * - AiNarrativeDraftingInput - The input type for the aiNarrativeDrafting function.
 * - AiNarrativeDraftingOutput - The return type for the aiNarrativeDrafting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiNarrativeDraftingInputSchema = z.object({
  sectionTitle: z
    .string()
    .describe(
      'The title of the report section to be drafted (e.g., "Asset Description", "Market Analysis", "Valuation Methodology").'
    ),
  assignmentData: z
    .object({})
    .passthrough()
    .describe(
      'Structured data related to the assignment, such as asset type, purpose of valuation, location, client name, etc.'
    ),
  extractedDetails: z
    .string()
    .optional()
    .describe(
      'Any relevant extracted information or raw text from documents that should be incorporated into the narrative.'
    ),
  templateContent: z
    .string()
    .optional()
    .describe(
      'Content or guidelines from a selected template to influence the drafting style and structure.'
    ),
});
export type AiNarrativeDraftingInput = z.infer<
  typeof AiNarrativeDraftingInputSchema
>;

const AiNarrativeDraftingOutputSchema = z.object({
  draftedNarrative: z
    .string()
    .describe('The AI-generated initial draft of the report narrative section.'),
});
export type AiNarrativeDraftingOutput = z.infer<
  typeof AiNarrativeDraftingOutputSchema
>;

export async function aiNarrativeDrafting(
  input: AiNarrativeDraftingInput
): Promise<AiNarrativeDraftingOutput> {
  return aiNarrativeDraftingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiNarrativeDraftingPrompt',
  input: {schema: AiNarrativeDraftingInputSchema},
  output: {schema: AiNarrativeDraftingOutputSchema},
  prompt: `You are an expert valuation professional with extensive experience in drafting detailed and regulatory-compliant reports.
Your task is to generate an initial draft for a specific section of a valuation report.

### Section Title:
{{{sectionTitle}}}

### Assignment Data:
Use the following structured data to inform your draft. Pay close attention to details like asset type, purpose, and relevant specifics.
{{#each assignmentData}}
- {{ @key }}: {{ this }}
{{/each}}

### Extracted Details (if available):
{{#if extractedDetails}}
Integrate the following extracted information naturally into the narrative, ensuring factual accuracy.
"""
{{{extractedDetails}}}
"""
{{else}}
No specific extracted details provided.
{{/if}}

### Template Content/Guidelines (if available):
{{#if templateContent}}
Adhere to the style, structure, and content guidelines provided in this template or reference material:
"""
{{{templateContent}}}
"""
{{else}}
No specific template content or guidelines provided. Draft in a standard professional valuation report style.
{{/if}}


Generate a clear, concise, and professional narrative for the '{{{sectionTitle}}}' section, suitable as a starting point for human review and refinement. Ensure the tone is formal and objective. Focus strictly on drafting the narrative content for this specific section, without including placeholders for other sections or a full report structure.`,
});

const aiNarrativeDraftingFlow = ai.defineFlow(
  {
    name: 'aiNarrativeDraftingFlow',
    inputSchema: AiNarrativeDraftingInputSchema,
    outputSchema: AiNarrativeDraftingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
