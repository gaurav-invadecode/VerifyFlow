'use server';
/**
 * @fileOverview An AI agent for providing BD intelligence by suggesting similar past assignments and clients.
 *
 * - aiLeadIntelligenceAnalysis - A function that analyzes a lead against historical records.
 * - AiLeadIntelligenceInput - The input type for the analysis function.
 * - AiLeadIntelligenceOutput - The return type for the analysis function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const HistoricalAssignmentSchema = z.object({
  title: z.string(),
  clientName: z.string(),
  assetType: z.string(),
  id: z.string(),
});

const HistoricalClientSchema = z.object({
  name: z.string(),
  company: z.string().optional().nullable(),
  id: z.string(),
});

const AiLeadIntelligenceInputSchema = z.object({
  clientName: z.string(),
  assetType: z.string(),
  requirements: z.string(),
  pastAssignments: z.array(HistoricalAssignmentSchema).describe('A sample of historical assignments for comparison.'),
  pastClients: z.array(HistoricalClientSchema).describe('A sample of historical clients for comparison.'),
});
export type AiLeadIntelligenceInput = z.infer<typeof AiLeadIntelligenceInputSchema>;

const AiLeadIntelligenceOutputSchema = z.object({
  suggestedAssignments: z.array(z.object({
    title: z.string(),
    clientName: z.string(),
    similarityReason: z.string(),
    id: z.string(),
  })).describe('List of past assignments that share technical or contextual similarities with the new lead.'),
  suggestedClients: z.array(z.object({
    name: z.string(),
    matchReason: z.string(),
    id: z.string(),
  })).describe('List of past clients that are in similar industries or have had similar requirements.'),
  strategicInsights: z.string().describe('Actionable advice for the BD team based on these similarities (e.g., potential bottlenecks, successful fee strategies).'),
});
export type AiLeadIntelligenceOutput = z.infer<typeof AiLeadIntelligenceOutputSchema>;

export async function aiLeadIntelligenceAnalysis(input: AiLeadIntelligenceInput): Promise<AiLeadIntelligenceOutput> {
  return aiLeadIntelligenceFlow(input);
}

const aiLeadIntelligencePrompt = ai.definePrompt({
  name: 'aiLeadIntelligencePrompt',
  input: { schema: AiLeadIntelligenceInputSchema },
  output: { schema: AiLeadIntelligenceOutputSchema },
  prompt: `You are a Senior Business Development Strategist for a professional valuation firm. Your task is to analyze a new lead and identify patterns from our historical data to help the BD team win this assignment.

### New Lead Profile:
- Client: {{{clientName}}}
- Asset Type: {{{assetType}}}
- Requirements: {{{requirements}}}

### Historical Records:
Below is a sample of our past assignments and clients. Identify the most relevant matches.

**Past Assignments:**
{{#each pastAssignments}}
- [{{id}}] {{title}} (Client: {{clientName}}, Asset: {{assetType}})
{{/each}}

**Past Clients:**
{{#each pastClients}}
- [{{id}}] {{name}} (Company: {{company}})
{{/each}}

### Instructions:
1. **Identify Similar Assignments**: Find 2-3 past jobs that are technically similar or share the same valuation purpose. Explain why they are relevant.
2. **Identify Related Clients**: Find clients that operate in the same sector or have had similar business needs.
3. **Strategic Insights**: Provide a brief note on how we should approach this lead based on what worked (or didn't) in these past matches.

Generate a detailed intelligence report in the specified JSON format.`,
});

const aiLeadIntelligenceFlow = ai.defineFlow(
  {
    name: 'aiLeadIntelligenceFlow',
    inputSchema: AiLeadIntelligenceInputSchema,
    outputSchema: AiLeadIntelligenceOutputSchema,
  },
  async (input) => {
    const { output } = await aiLeadIntelligencePrompt(input);
    return output!;
  }
);
