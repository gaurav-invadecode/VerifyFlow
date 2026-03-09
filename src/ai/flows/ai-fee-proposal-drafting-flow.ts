
'use server';
/**
 * @fileOverview This file implements a Genkit flow for drafting preliminary fee proposals.
 *
 * - aiFeeProposalDrafting - A function that generates a preliminary fee proposal draft.
 * - AiFeeProposalDraftingInput - The input type for the aiFeeProposalDrafting function.
 * - AiFeeProposalDraftingOutput - The return type for the aiFeeProposalDrafting function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiFeeProposalDraftingInputSchema = z.object({
  clientRequirements: z.string().describe('Detailed description of the client\'s needs and project scope.'),
  assetType: z.string().describe('The type of asset to be valued (e.g., Commercial Real Estate, Machinery, Business Equity).'),
  clientName: z.string().optional().describe('The name of the client, if available. Used for personalization.'),
});
export type AiFeeProposalDraftingInput = z.infer<typeof AiFeeProposalDraftingInputSchema>;

const AiFeeProposalDraftingOutputSchema = z.object({
  proposalTitle: z.string().describe('The title of the fee proposal, e.g., "Fee Proposal for Valuation Services".'),
  introduction: z.string().describe('A brief introductory paragraph to the proposal.'),
  scopeDetails: z.string().describe('Detailed description of the services included in the scope.'),
  serviceBreakdown: z.array(z.object({
    serviceName: z.string().describe('The name of the specific service (e.g., Site Inspection, Data Analysis).'),
    description: z.string().describe('A brief description of the service.'),
    estimatedCharge: z.string().describe('Estimated charge for the service (e.g., "₹1,500", "TBD", "Per Hour").'),
  })).describe('A list of services with their descriptions and estimated charges.'),
  estimatedTotal: z.string().describe('The estimated total charge for all services (e.g., "₹10,000 - ₹12,000").'),
  termsAndConditionsSummary: z.string().describe('A summary of key terms and conditions applicable to the proposal.'),
  validityPeriod: z.string().describe('The period for which the proposal is valid (e.g., "30 days from date of issue").'),
});
export type AiFeeProposalDraftingOutput = z.infer<typeof AiFeeProposalDraftingOutputSchema>;

export async function aiFeeProposalDrafting(input: AiFeeProposalDraftingInput): Promise<AiFeeProposalDraftingOutput> {
  return aiFeeProposalDraftingFlow(input);
}

const aiFeeProposalDraftingPrompt = ai.definePrompt({
  name: 'aiFeeProposalDraftingPrompt',
  input: { schema: AiFeeProposalDraftingInputSchema },
  output: { schema: AiFeeProposalDraftingOutputSchema },
  prompt: `You are an AI assistant acting as a professional valuation firm based in India. Your task is to draft a preliminary fee proposal for valuation services.
Based on the client's initial requirements and the asset type, generate a detailed fee proposal. This proposal should be structured professionally and include a title, an introduction, clear scope details, a breakdown of individual services with estimated charges, an estimated total, a summary of key terms and conditions, and the proposal's validity period.

All currency values must be in Indian Rupees (₹).

Client Name: {{{clientName}}}
Client Requirements: {{{clientRequirements}}}
Asset Type: {{{assetType}}}

When generating estimated charges, use reasonable placeholders if specific pricing is not provided. Always use a clear and formal tone.
Please ensure the output strictly adheres to the provided JSON schema.`,
});

const aiFeeProposalDraftingFlow = ai.defineFlow(
  {
    name: 'aiFeeProposalDraftingFlow',
    inputSchema: AiFeeProposalDraftingInputSchema,
    outputSchema: AiFeeProposalDraftingOutputSchema,
  },
  async (input) => {
    const { output } = await aiFeeProposalDraftingPrompt(input);
    return output!;
  }
);
