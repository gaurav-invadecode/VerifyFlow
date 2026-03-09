'use server';
/**
 * @fileOverview A Genkit flow for performing AI-assisted preliminary compliance checks on drafted reports.
 *
 * - aiRegulatoryComplianceReview - A function that handles the compliance review process.
 * - AiRegulatoryComplianceReviewInput - The input type for the aiRegulatoryComplianceReview function.
 * - AiRegulatoryComplianceReviewOutput - The return type for the aiRegulatoryComplianceReview function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiRegulatoryComplianceReviewInputSchema = z.object({
  reportContent: z.string().describe('The full content of the drafted report.'),
  regulatoryGuidelines: z
    .string()
    .describe('Relevant regulatory guidelines for the report, provided as text.'),
  internalComplianceRules: z
    .string()
    .describe('Internal compliance rules that the report must adhere to, provided as text.'),
});
export type AiRegulatoryComplianceReviewInput = z.infer<
  typeof AiRegulatoryComplianceReviewInputSchema
>;

const ComplianceIssueSchema = z.object({
  issueDescription:
    z.string().describe('A description of the potential non-conformity or missing disclosure.'),
  relevantRule:
    z.string().describe('The specific regulatory guideline or internal compliance rule that was violated or not met.'),
  severity: z
    .enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'])
    .describe('The severity of the compliance issue.'),
  suggestedAction: z.string().describe('A suggested action to resolve the compliance issue.'),
});

const AiRegulatoryComplianceReviewOutputSchema = z.object({
  complianceIssues: z
    .array(ComplianceIssueSchema)
    .describe('A list of identified potential non-conformities or missing disclosures.'),
  summary: z.string().describe('A brief summary of the overall compliance check results.'),
});
export type AiRegulatoryComplianceReviewOutput = z.infer<
  typeof AiRegulatoryComplianceReviewOutputSchema
>;

export async function aiRegulatoryComplianceReview(
  input: AiRegulatoryComplianceReviewInput
): Promise<AiRegulatoryComplianceReviewOutput> {
  return aiRegulatoryComplianceReviewFlow(input);
}

const complianceReviewPrompt = ai.definePrompt({
  name: 'complianceReviewPrompt',
  input: {schema: AiRegulatoryComplianceReviewInputSchema},
  output: {schema: AiRegulatoryComplianceReviewOutputSchema},
  prompt: `You are an expert compliance officer for a professional services firm, specialized in reviewing valuation and advisory reports. Your task is to perform a preliminary check of a drafted report against provided regulatory guidelines and internal compliance rules.

Identify any potential non-conformities, missing disclosures, or areas that require further attention to meet strict professional and legal standards. Your output must be structured as a list of issues, each with a description, the relevant rule, a severity level, and a suggested action. Also provide a brief overall summary.

**Report Content:**
{{{reportContent}}}

**Regulatory Guidelines:**
{{{regulatoryGuidelines}}}

**Internal Compliance Rules:**
{{{internalComplianceRules}}}

Please analyze the report content against both the regulatory guidelines and internal compliance rules.`,
});

const aiRegulatoryComplianceReviewFlow = ai.defineFlow(
  {
    name: 'aiRegulatoryComplianceReviewFlow',
    inputSchema: AiRegulatoryComplianceReviewInputSchema,
    outputSchema: AiRegulatoryComplianceReviewOutputSchema,
  },
  async input => {
    const {output} = await complianceReviewPrompt(input);
    return output!;
  }
);
