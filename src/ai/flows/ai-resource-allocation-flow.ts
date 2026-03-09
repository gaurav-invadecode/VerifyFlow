'use server';
/**
 * @fileOverview A Genkit flow for AI-driven engineer assignment recommendations based on workload and expertise.
 *
 * - aiResourceAllocationRecommendation - A function that suggests the best engineer for a job.
 * - AiResourceAllocationInput - The input type for the aiResourceAllocationRecommendation function.
 * - AiResourceAllocationOutput - The return type for the aiResourceAllocationRecommendation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EngineerProfileSchema = z.object({
  userId: z.string(),
  name: z.string(),
  role: z.string(),
  currentWorkload: z.number().describe('Number of active assignments.'),
  expertise: z.array(z.string()).describe('List of asset types or service lines.'),
});

const AiResourceAllocationInputSchema = z.object({
  assignmentDetails: z.object({
    title: z.string(),
    assetType: z.string(),
    urgency: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  }),
  availableEngineers: z.array(EngineerProfileSchema),
});
export type AiResourceAllocationInput = z.infer<typeof AiResourceAllocationInputSchema>;

const AiResourceAllocationOutputSchema = z.object({
  recommendedEngineerId: z.string().describe('The ID of the suggested engineer.'),
  recommendationReason: z.string().describe('Detailed logic for why this engineer was chosen.'),
  alternativeEngineerId: z.string().optional().describe('A backup option if the primary is unavailable.'),
  riskAssessment: z.string().describe('Potential risks like workload saturation or skill gaps.'),
});
export type AiResourceAllocationOutput = z.infer<typeof AiResourceAllocationOutputSchema>;

export async function aiResourceAllocationRecommendation(input: AiResourceAllocationInput): Promise<AiResourceAllocationOutput> {
  return aiResourceAllocationFlow(input);
}

const aiResourceAllocationPrompt = ai.definePrompt({
  name: 'aiResourceAllocationPrompt',
  input: { schema: AiResourceAllocationInputSchema },
  output: { schema: AiResourceAllocationOutputSchema },
  prompt: `You are an Operations Manager for a high-stakes valuation firm. Your goal is to assign the best possible engineer to a new job to ensure regulatory compliance and efficiency.

### Assignment:
- Title: {{{assignmentDetails.title}}}
- Asset Type: {{{assignmentDetails.assetType}}}
- Urgency: {{{assignmentDetails.urgency}}}

### Available Engineers:
{{#each availableEngineers}}
- {{name}} (ID: {{userId}}): Role: {{role}}, Workload: {{currentWorkload}}, Expertise: {{#each expertise}}{{this}}, {{/each}}
{{/each}}

### Instructions:
1. Match the engineer's expertise to the asset type.
2. Prioritize engineers with lower workloads unless expertise is critical.
3. For "CRITICAL" urgency, prioritize senior roles even if workload is higher.
4. Provide a clear reason for your recommendation.

Output a JSON recommendation based on the schema.`,
});

const aiResourceAllocationFlow = ai.defineFlow(
  {
    name: 'aiResourceAllocationFlow',
    inputSchema: AiResourceAllocationInputSchema,
    outputSchema: AiResourceAllocationOutputSchema,
  },
  async (input) => {
    const { output } = await aiResourceAllocationPrompt(input);
    return output!;
  }
);
