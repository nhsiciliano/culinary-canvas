"use server";

import { generateRecipesFromPhoto, Recipe } from "@/ai/flows/generate-recipe";

interface ActionResult {
  recipes: Recipe[];
  error: string | null;
}

export async function generateRecipesAction(photoDataUris: string[]): Promise<ActionResult> {
  try {
    if (!photoDataUris || photoDataUris.length === 0) {
      return { recipes: [], error: "No images provided." };
    }
    const result = await generateRecipesFromPhoto({ photoDataUris });
    if (!result.recipes || result.recipes.length === 0) {
      return { recipes: [], error: "Could not generate any recipes from these images. Try different ones!" };
    }
    return { recipes: result.recipes, error: null };
  } catch (e) {
    console.error(e);
    // Return a user-friendly error message
    return { recipes: [], error: "An unexpected error occurred while generating recipes. Please try again later." };
  }
}
