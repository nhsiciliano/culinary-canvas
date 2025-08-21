'use server';

/**
 * @fileOverview Generates a list of possible recipes from a photo of ingredients.
 *
 * - generateRecipesFromPhoto - A function that handles the recipe generation process.
 * - GenerateRecipesFromPhotoInput - The input type for the generateRecipesFromPhoto function.
 * - GenerateRecipesFromPhotoOutput - The return type for the generateRecipesFromPhoto function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRecipesFromPhotoInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of ingredients, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' /* e.g. data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w+E4gCwAgAcJEAAAAAAAAAA//w/wQDQRgJwAAAABJRU5ErkJggg== */
    ),
});
export type GenerateRecipesFromPhotoInput = z.infer<typeof GenerateRecipesFromPhotoInputSchema>;

const GenerateRecipesFromPhotoOutputSchema = z.object({
  recipes: z
    .array(z.string())
    .describe('A list of possible recipes that can be made with the ingredients in the photo.'),
});
export type GenerateRecipesFromPhotoOutput = z.infer<typeof GenerateRecipesFromPhotoOutputSchema>;

export async function generateRecipesFromPhoto(
  input: GenerateRecipesFromPhotoInput
): Promise<GenerateRecipesFromPhotoOutput> {
  return generateRecipesFromPhotoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRecipesFromPhotoPrompt',
  input: {schema: GenerateRecipesFromPhotoInputSchema},
  output: {schema: GenerateRecipesFromPhotoOutputSchema},
  prompt: `You are a recipe expert. Given a photo of ingredients, you will respond with a list of recipes that can be made with those ingredients.

  Photo: {{media url=photoDataUri}}
  Recipes:`,
});

const generateRecipesFromPhotoFlow = ai.defineFlow(
  {
    name: 'generateRecipesFromPhotoFlow',
    inputSchema: GenerateRecipesFromPhotoInputSchema,
    outputSchema: GenerateRecipesFromPhotoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
