'use server';
/**
 * @fileOverview An AI agent for extracting structured data from client documents.
 *
 * - extractDocumentData - A function that handles the AI-assisted document data extraction process.
 * - AiDocumentExtractionInput - The input type for the extractDocumentData function.
 * - AiDocumentExtractionOutput - The return type for the extractDocumentData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiDocumentExtractionInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A client document (e.g., property deed, financial statement) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  documentType: z
    .string()
    .describe(
      "The type of the document being uploaded (e.g., 'Property Deed', 'Company Financials', 'Asset Specification'). This helps the AI focus on relevant data points."
    ),
  extractionPurpose: z
    .string()
    .describe(
      "A brief description of what data points are most important to extract for this specific document and assignment context."
    ),
});
export type AiDocumentExtractionInput = z.infer<typeof AiDocumentExtractionInputSchema>;

const AiDocumentExtractionOutputSchema = z.object({
  ownerName: z.string().optional().describe('The name of the owner as extracted from the document.').nullable(),
  propertyAddress: z.string().optional().describe('The physical address of the property if applicable.').nullable(),
  legalDescription: z.string().optional().describe('The legal description of the property.').nullable(),
  documentDate: z.string().optional().describe('The main date associated with the document (e.g., date of issue, date of record).').nullable(),
  totalAssets: z.number().optional().describe('Total assets if the document is a financial statement.').nullable(),
  netIncome: z.number().optional().describe('Net income if the document is a financial statement.').nullable(),
  assetSpecifications: z.record(z.string(), z.any()).optional().describe('Key-value pairs describing asset specifications if applicable (e.g., model, serial number, capacity).').nullable(),
  additionalExtractedData: z
    .record(z.string(), z.any())
    .optional()
    .describe(
      'Any additional key-value pairs of extracted data not covered by the predefined fields, based on the document type and extraction purpose.'
    ).nullable(),
  summary: z
    .string()
    .describe("A brief summary of the document's content and the key information extracted."),
  aiConfidence: z
    .number()
    .min(0)
    .max(1)
    .optional()
    .describe("An optional confidence score (0-1) indicating the AI's certainty about the overall extraction accuracy.").nullable(),
});
export type AiDocumentExtractionOutput = z.infer<typeof AiDocumentExtractionOutputSchema>;

export async function extractDocumentData(input: AiDocumentExtractionInput): Promise<AiDocumentExtractionOutput> {
  return aiDocumentExtractionFlow(input);
}

const aiDocumentExtractionPrompt = ai.definePrompt({
  name: 'aiDocumentExtractionPrompt',
  input: { schema: AiDocumentExtractionInputSchema },
  output: { schema: AiDocumentExtractionOutputSchema },
  prompt: `You are an expert data extraction AI assistant for valuation and advisory assignments. Your task is to accurately extract key information from client documents.

Extract the requested data points from the provided document and structure them into the specified JSON format. If a data point is not found or not applicable, it should be omitted or set to null.

Document Type: {{{documentType}}}
Extraction Purpose: {{{extractionPurpose}}}

Document:
{{media url=documentDataUri}}
`,
});

const aiDocumentExtractionFlow = ai.defineFlow(
  {
    name: 'aiDocumentExtractionFlow',
    inputSchema: AiDocumentExtractionInputSchema,
    outputSchema: AiDocumentExtractionOutputSchema,
  },
  async (input) => {
    const { output } = await aiDocumentExtractionPrompt(input);
    return output!;
  }
);
