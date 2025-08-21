"use server";

import { generateRecipesFromPhoto } from "@/ai/flows/generate-recipe";

interface ActionResult {
  recipes: string[];
  error: string | null;
}

export async function generateRecipesAction(photoDataUri: string): Promise<ActionResult> {
  try {
    if (!photoDataUri) {
      return { recipes: [], error: "No image provided." };
    }
    const result = await generateRecipesFromPhoto({ photoDataUri });
    if (!result.recipes || result.recipes.length === 0) {
      return { recipes: [], error: "Could not generate any recipes from this image. Try a different one!" };
    }
    return { recipes: result.recipes, error: null };
  } catch (e) {
    console.error(e);
    // Return a user-friendly error message
    return { recipes: [], error: "An unexpected error occurred while generating recipes. Please try again later." };
  }
}
