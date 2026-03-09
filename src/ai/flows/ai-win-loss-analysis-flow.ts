'use server';
/**
 * @fileOverview A Genkit flow for analyzing win/loss patterns in the sales funnel.
 *
 * - aiWinLossAnalysis - A function that analyzes historical lead data for strategic insights.
 * - AiWinLossAnalysisInput - The input type for the aiWinLossAnalysis function.
 * - AiWinLossAnalysisOutput - The return type for the aiWinLossAnalysis function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const LeadDataSchema = z.object({
  clientName: z.string(),
  assetType: z.string(),
  status: z.string(),
  lossReason: z.string().optional(),
  estimatedFee: z.number().optional(),
  source: z.string(),
});

const AiWinLossAnalysisInputSchema = z.object({
  historicalLeads: z.array(LeadDataSchema).describe('A list of recent leads with their outcomes.'),
  timePeriod: z.string().describe('The time period being analyzed (e.g., "Q1 2024").'),
});
export type AiWinLossAnalysisInput = z.infer<typeof AiWinLossAnalysisInputSchema>;

const AiWinLossAnalysisOutputSchema = z.object({
  conversionRate: z.number().describe('Overall conversion rate percentage.'),
  topWinningFactors: z.array(z.string()).describe('List of factors contributing to won leads.'),
  primaryLossReasons: z.array(z.object({
    reason: z.string(),
    frequency: z.number(),
    impact: z.string(),
  })).describe('Common reasons for lost leads and their business impact.'),
  strategicRecommendations: z.string().describe('AI-generated strategic advice to improve win rates.'),
});
export type AiWinLossAnalysisOutput = z.infer<typeof AiWinLossAnalysisOutputSchema>;

export async function aiWinLossAnalysis(input: AiWinLossAnalysisInput): Promise<AiWinLossAnalysisOutput> {
  return aiWinLossAnalysisFlow(input);
}

const aiWinLossAnalysisPrompt = ai.definePrompt({
  name: 'aiWinLossAnalysisPrompt',
  input: { schema: AiWinLossAnalysisInputSchema },
  output: { schema: AiWinLossAnalysisOutputSchema },
  prompt: `You are a strategic business analyst for a professional valuation firm. Analyze the following lead data for the period: {{{timePeriod}}}.

### Lead Data:
{{#each historicalLeads}}
- Client: {{clientName}}, Asset: {{assetType}}, Status: {{status}}, Reason: {{lossReason}}, Source: {{source}}
{{/each}}

### Instructions:
1. Calculate the conversion rate.
2. Identify patterns in "Won" vs "Lost" leads.
3. Determine if certain asset types or sources are more successful.
4. Provide actionable strategic recommendations to the BD Team.

Generate a detailed analysis adhering to the provided JSON schema.`,
});

const aiWinLossAnalysisFlow = ai.defineFlow(
  {
    name: 'aiWinLossAnalysisFlow',
    inputSchema: AiWinLossAnalysisInputSchema,
    outputSchema: AiWinLossAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await aiWinLossAnalysisPrompt(input);
    return output!;
  }
);
