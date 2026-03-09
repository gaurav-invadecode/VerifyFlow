'use server';
/**
 * @fileOverview An AI agent for validating report integrity before e-Sign injection.
 *
 * - validateReportForSigning - Checks if the report meets all regulatory requirements for digital signature.
 * - AiEsignValidationInput - The input type for the function.
 * - AiEsignValidationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiEsignValidationInputSchema = z.object({
  reportContent: z.string().describe('The full technical narrative of the report.'),
  assignmentMetadata: z.object({
    assetType: z.string(),
    valuationDate: z.string(),
    clientName: z.string(),
    jobId: z.string(),
  }),
  regulatoryBody: z.string().describe('The governing standard (e.g., IBBI, RICS).'),
});
export type AiEsignValidationInput = z.infer<typeof AiEsignValidationInputSchema>;

const AiEsignValidationOutputSchema = z.object({
  isReady: z.boolean().describe('True if the report is compliant and ready for e-Mudhra signing.'),
  complianceScore: z.number().min(0).max(100),
  missingElements: z.array(z.string()).describe('List of critical disclosures or data points missing.'),
  integrityCheckHash: z.string().describe('The calculated SHA-256 hash placeholder for the audit trail.'),
  signingPrompt: z.string().describe('A brief technical summary to show the signer before they authorize.'),
});
export type AiEsignValidationOutput = z.infer<typeof AiEsignValidationOutputSchema>;

export async function validateReportForSigning(input: AiEsignValidationInput): Promise<AiEsignValidationOutput> {
  return aiEsignValidationFlow(input);
}

const aiEsignValidationPrompt = ai.definePrompt({
  name: 'aiEsignValidationPrompt',
  input: { schema: AiEsignValidationInputSchema },
  output: { schema: AiEsignValidationOutputSchema },
  prompt: `You are a Technical Audit AI for a professional valuation firm. Your task is to perform a final integrity check on a report before it is sent to the e-Mudhra gateway for Aadhaar-based digital signature.

### Report Context:
- Client: {{{assignmentMetadata.clientName}}}
- Asset: {{{assignmentMetadata.assetType}}}
- Standard: {{{regulatoryBody}}}
- Job ID: {{{assignmentMetadata.jobId}}}

### Content:
"""
{{{reportContent}}}
"""

### Instructions:
1. **Disclosures**: Verify if "Limiting Conditions," "Independence Statement," and "Valuation Conclusion" are explicitly mentioned.
2. **Consistency**: Ensure the Job ID in metadata matches any ID mentioned in the text.
3. **Regulatory Check**: For IBBI standards, check for the presence of the valuer's registration number placeholder.
4. **Readiness**: If critical elements are missing, set isReady to false.

Generate a compliance report and integrity hash.`,
});

const aiEsignValidationFlow = ai.defineFlow(
  {
    name: 'aiEsignValidationFlow',
    inputSchema: AiEsignValidationInputSchema,
    outputSchema: AiEsignValidationOutputSchema,
  },
  async (input) => {
    const { output } = await aiEsignValidationPrompt(input);
    return output!;
  }
);
