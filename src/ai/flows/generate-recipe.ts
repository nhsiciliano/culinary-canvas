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
  photoDataUris: z
    .array(z.string())
    .describe(
      'A list of photos of ingredients, as data URIs that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type GenerateRecipesFromPhotoInput = z.infer<typeof GenerateRecipesFromPhotoInputSchema>;

const RecipeSchema = z.object({
  title: z.string().describe('The title of the recipe.'),
  ingredients: z.array(z.string()).describe('A list of ingredients for the recipe.'),
  instructions: z.array(z.string()).describe('A list of step-by-step instructions for the recipe.'),
});

const GenerateRecipesFromPhotoOutputSchema = z.object({
  recipes: z
    .array(RecipeSchema)
    .describe('A list of possible recipes that can be made with the ingredients in the photos.'),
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
  prompt: `You are a recipe expert. Given a list of photos of ingredients, you will respond with a list of recipes that can be made with those ingredients.

  {{#each photoDataUris}}
  Photo: {{media url=this}}
  {{/each}}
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
