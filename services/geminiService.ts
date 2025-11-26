

import { CoffeeBean, Equipment, Recipe, BrewMethod, RoastLevel, BrewLog } from '../types';

// Frontend client for the serverless Gemini function.
// All real Gemini calls (and the secret API key) live in `netlify/functions/gemini.js`.

const FUNCTIONS_BASE =
  // Optional override if you ever host functions somewhere else
  (import.meta as any).env?.VITE_FUNCTIONS_BASE || '';

async function callGeminiFunction<T>(payload: unknown): Promise<T> {
  const res = await fetch(`${FUNCTIONS_BASE}/.netlify/functions/gemini`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Gemini function error (${res.status}): ${text || res.statusText}`);
  }

  return res.json() as Promise<T>;
}

export const identifyBean = async (imageInput: string): Promise<Partial<CoffeeBean>> => {
  try {
    return await callGeminiFunction<Partial<CoffeeBean>>({
      action: 'identifyBean',
      imageInput,
    });
  } catch (error) {
    console.error("Error identifying bean via function:", error);
    throw error;
  }
};

export const enhanceImage = async (
  imageInput: string,
  customPrompt?: string,
  origin?: string
): Promise<string> => {
  try {
    return await callGeminiFunction<string>({
      action: 'enhanceImage',
      imageInput,
      customPrompt,
      origin,
    });
  } catch (error) {
    console.error("Error enhancing image via function:", error);
    throw error;
  }
};

export const identifyEquipment = async (imageInput: string): Promise<Partial<Equipment>> => {
  try {
    return await callGeminiFunction<Partial<Equipment>>({
      action: 'identifyEquipment',
      imageInput,
    });
  } catch (error) {
    console.error("Error identifying equipment via function:", error);
    throw error;
  }
};

export const generateRecipe = async (
  bean: CoffeeBean,
  equipment: Equipment[],
  pastLogs: BrewLog[] = [],
  drinkStyle: string = 'Standard'
): Promise<Recipe> => {
  try {
    const recipe = await callGeminiFunction<Recipe>({
      action: 'generateRecipe',
      bean,
      equipment,
      pastLogs,
      drinkStyle,
    });

    // Ensure style is set if AI missed it
    recipe.style = recipe.style || drinkStyle;
    return recipe;
  } catch (error) {
    console.error("Error generating recipe via function:", error);
    throw error;
  }
};