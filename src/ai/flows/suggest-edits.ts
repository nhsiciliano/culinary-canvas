// This is a server action.
'use server';

/**
 * @fileOverview Suggests edits to a list of ingredients.
 *
 * - suggestEditsToIngredients - A function that suggests edits to a list of ingredients.
 * - SuggestEditsToIngredientsInput - The input type for the suggestEditsToIngredients function.
 * - SuggestEditsToIngredientsOutput - The return type for the suggestEditsToIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestEditsToIngredientsInputSchema = z.object({
  ingredients: z.array(z.string()).describe('The list of ingredients to suggest edits for.'),
});
export type SuggestEditsToIngredientsInput = z.infer<typeof SuggestEditsToIngredientsInputSchema>;

const SuggestEditsToIngredientsOutputSchema = z.object({
  editedIngredients: z.array(z.string()).describe('The list of suggested edits to the ingredients.'),
});
export type SuggestEditsToIngredientsOutput = z.infer<typeof SuggestEditsToIngredientsOutputSchema>;

export async function suggestEditsToIngredients(input: SuggestEditsToIngredientsInput): Promise<SuggestEditsToIngredientsOutput> {
  return suggestEditsToIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestEditsToIngredientsPrompt',
  input: {schema: SuggestEditsToIngredientsInputSchema},
  output: {schema: SuggestEditsToIngredientsOutputSchema},
  prompt: `You are a recipe assistant. Given a list of ingredients, you will suggest edits to the list such as correcting misidentified items or adding quantities.

Ingredients:
{{#each ingredients}}- {{this}}\n{{/each}}

Edits:
`,
});

const suggestEditsToIngredientsFlow = ai.defineFlow(
  {
    name: 'suggestEditsToIngredientsFlow',
    inputSchema: SuggestEditsToIngredientsInputSchema,
    outputSchema: SuggestEditsToIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
