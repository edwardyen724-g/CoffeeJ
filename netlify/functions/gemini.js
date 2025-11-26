import { GoogleGenAI, Type, Schema } from "@google/genai";

// Initialize Gemini with a server-side API key (never exposed to the browser)
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn(
    "[gemini] GEMINI_API_KEY is not set. All Gemini requests will fail until this env var is configured."
  );
}

const ai = new GoogleGenAI({ apiKey });

// ----- Schemas (mirrored from src/services/geminiService.ts) -----

const RoastLevel = {
  LIGHT: "Light",
  MEDIUM: "Medium",
  DARK: "Dark",
};

const BrewMethod = {
  V60: "V60",
  AEROPRESS: "Aeropress",
  FRENCH_PRESS: "French Press",
  CHEMEX: "Chemex",
  ESPRESSO: "Espresso",
  MOKA_POT: "Moka Pot",
  KALITA_WAVE: "Kalita Wave",
};

const beanSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Name of the coffee bean" },
    roaster: { type: Type.STRING, description: "Name of the roaster" },
    origin: { type: Type.STRING, description: "Country or region of origin" },
    roastLevel: {
      type: Type.STRING,
      enum: Object.values(RoastLevel),
      description: "Roast level of the bean",
    },
    process: {
      type: Type.STRING,
      description: "Processing method (Washed, Natural, Honey, etc.)",
    },
    roastDate: {
      type: Type.STRING,
      description:
        "Roast date if visible on the bag (YYYY-MM-DD format)",
    },
    tastingNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of tasting notes detected",
    },
  },
  required: ["name", "roaster", "origin", "roastLevel", "tastingNotes"],
};

const equipmentSchema = {
  type: Type.OBJECT,
  properties: {
    name: {
      type: Type.STRING,
      description: "Name of the equipment (e.g. Hario V60)",
    },
    type: {
      type: Type.STRING,
      enum: ["Brewer", "Grinder", "Kettle", "Scale", "Machine"],
      description: "Type of equipment",
    },
  },
  required: ["name", "type"],
};

const recipeSchema = {
  type: Type.OBJECT,
  properties: {
    method: {
      type: Type.STRING,
      enum: Object.values(BrewMethod),
      description: "Recommended brew method based on equipment",
    },
    style: {
      type: Type.STRING,
      description: "The specific style of drink being made (e.g. Iced Latte)",
    },
    coffeeAmount: {
      type: Type.NUMBER,
      description: "Amount of coffee in grams",
    },
    waterAmount: {
      type: Type.NUMBER,
      description: "Amount of water in grams",
    },
    temperature: {
      type: Type.NUMBER,
      description: "Water temperature in Celsius",
    },
    grindSize: {
      type: Type.STRING,
      description: "Description of grind size",
    },
    description: {
      type: Type.STRING,
      description: "Short description of why this recipe was chosen",
    },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          time: {
            type: Type.NUMBER,
            description:
              "CUMULATIVE time in seconds from start of brew when this step ends",
          },
          instruction: {
            type: Type.STRING,
            description: "What to do",
          },
          waterAmount: {
            type: Type.NUMBER,
            description:
              "Target cumulative water weight at end of step",
          },
        },
        required: ["time", "instruction"],
      },
    },
  },
  required: [
    "method",
    "coffeeAmount",
    "waterAmount",
    "temperature",
    "grindSize",
    "steps",
    "description",
    "style",
  ],
};

// ----- Helpers -----

async function normalizeImageInput(input) {
  // 1. Remote URL (Http/Https)
  if (typeof input === "string" && input.startsWith("http")) {
    const fetch = (await import("node-fetch")).default;
    const response = await fetch(input);
    if (!response.ok) throw new Error("Failed to fetch image");
    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    // Assume jpeg if we don't know; callers can override if needed
    return { data: base64, mimeType: "image/jpeg" };
  }

  // 2. Data URL
  if (typeof input === "string" && input.includes("base64,")) {
    const parts = input.split(",");
    const mimeType = parts[0].split(":")[1].split(";")[0];
    const data = parts[1];
    return { data, mimeType };
  }

  // 3. Raw Base64 (assume JPEG if no header info available)
  return { data: input, mimeType: "image/jpeg" };
}

async function doIdentifyBean(imageInput) {
  const { data, mimeType } = await normalizeImageInput(imageInput);

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        { inlineData: { mimeType, data } },
        {
          text: "Analyze this coffee bag. Extract the bean details including roast date if visible. If information is missing, infer reasonable defaults based on the visible brand or style.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: beanSchema,
      temperature: 0.4,
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text);
}

async function doEnhanceImage(imageInput, customPrompt, origin) {
  const { data, mimeType } = await normalizeImageInput(imageInput);

  let prompt = customPrompt;
  if (!prompt || !String(prompt).trim()) {
    if (origin && origin !== "Unknown") {
      prompt = `Place this coffee bag in a beautiful, photorealistic setting inspired by the region of ${origin}. Use soft, natural lighting and background elements (like local landscapes, flora, textiles, or architecture) that reflect ${origin}, but keep the coffee bag as the clear central focus. Ensure text on the bag remains legible. High-end product photography style.`;
    } else {
      prompt =
        "Transform this image into a professional product photography shot of the coffee bag. Center the bag and place it on a clean, minimal surface (like a warm wooden table or a matte stone counter). Improve the lighting to be soft, cinematic, and appetizing. Ensure the text and branding on the bag remains perfectly legible. Remove any clutter or people from the background. The goal is a high-end, 'Editor's Choice' aesthetic.";
    }
  }

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data,
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }

  throw new Error("No image generated by AI");
}

async function doIdentifyEquipment(imageInput) {
  const { data, mimeType } = await normalizeImageInput(imageInput);

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        { inlineData: { mimeType, data } },
        { text: "Identify this coffee brewing equipment." },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: equipmentSchema,
      temperature: 0.4,
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text);
}

async function doGenerateRecipe(bean, equipment, pastLogs = [], drinkStyle = "Standard") {
  const equipmentList = (equipment || [])
    .map((e) => `${e.name} (${e.type})`)
    .join(", ");

  const primaryBrewer = (equipment || []).find(
    (e) => e.type === "Brewer" || e.type === "Machine"
  );
  const brewerConstraint = primaryBrewer
    ? `PRIMARY BREWING TOOL: ${primaryBrewer.name}. You MUST use this specific tool for the recipe steps.`
    : "Select the best available brewer from the list.";

  let historyContext = "";
  if (Array.isArray(pastLogs) && pastLogs.length > 0) {
    const recentLogs = [...pastLogs]
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      .slice(0, 3);

    const historySummary = recentLogs
      .map((log) => {
        return `
          - Date: ${new Date(log.date).toLocaleDateString()}
          - Style: ${log.recipe.style || log.recipe.method}
          - Grind: ${log.recipe.grindSize}, Temp: ${log.recipe.temperature}C, Ratio: ${log.recipe.coffeeAmount}g:${log.recipe.waterAmount}g
          - User Rating: ${log.rating}/5
          - User Feedback: "${log.notes}"
        `;
      })
      .join("\n");

    historyContext = `
        The user has brewed this bean before. Use the following history to IMPROVE the recipe. 
        If they rated it low (below 4) or mentioned bitterness, adjust grind coarser or lower temp.
        If they mentioned it was sour or weak, adjust grind finer or increase temp/agitation.
        
        Recent History:
        ${historySummary}
      `;
  }

  const daysSinceRoast =
    bean && bean.roastDate
      ? Math.floor(
          (new Date().getTime() -
            new Date(bean.roastDate).getTime()) /
            (1000 * 3600 * 24)
        ) + " days"
      : "Unknown";

  const prompt = `
      Act as a world-class barista. Create a precise, step-by-step coffee brewing recipe.

      CONTEXT:
      - Bean: ${bean.name} (Roaster: ${bean.roaster}, Roast: ${bean.roastLevel}, Process: ${bean.process})
      - Days since roast: ${daysSinceRoast}
      - Available Equipment: ${equipmentList}
      
      TARGET DRINK STYLE: ${drinkStyle}

      REQUIREMENTS:
      - ${brewerConstraint}
      - If the style is milk-based (Latte, Cappuccino, etc.) AND the equipment supports it (Machine, or separate frother inferred), include steps for steaming/frothing milk and pouring.
      - If the style is Iced (Japanese Iced, Iced Latte), explicitly mention ice preparation in steps (e.g. "Add 150g ice to server").
      - For Espresso-based drinks, "waterAmount" should reflect the espresso yield, not the total drink volume.

      HISTORY & ADAPTATION:
      ${historyContext}
      
      INSTRUCTIONS:
      1. Choose the closest 'method' enum from [V60, Aeropress, French Press, Chemex, Espresso, Moka Pot, Kalita Wave].
      2. Define specific parameters (Grind size, Temp, Ratio).
      3. Generate Steps:
         - Steps must be actionable and timed using CUMULATIVE time.
         - Example: Step 1 (Bloom) ends at 30s. Step 2 (Pour) takes 30s more, so it ends at 60s. Step 3 (Drawdown) takes 60s more, so it ends at 120s.
         - Instructions should mention the specific tool mechanics.
         - Include a "Bloom" step for fresh beans (if applicable).
      4. Description: Explain why this recipe suits this bean and style.
      
      Return purely JSON.
    `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: recipeSchema,
      temperature: 0.7,
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  const recipe = JSON.parse(text);
  recipe.id = recipe.id || (globalThis.crypto?.randomUUID?.() ?? undefined);
  recipe.style = recipe.style || drinkStyle;
  return recipe;
}

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "GEMINI_API_KEY is not configured on the server",
      }),
    };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { action } = body;

    if (!action) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing action" }),
      };
    }

    let result;

    switch (action) {
      case "identifyBean":
        result = await doIdentifyBean(body.imageInput);
        break;
      case "enhanceImage":
        result = await doEnhanceImage(
          body.imageInput,
          body.customPrompt,
          body.origin
        );
        break;
      case "identifyEquipment":
        result = await doIdentifyEquipment(body.imageInput);
        break;
      case "generateRecipe":
        result = await doGenerateRecipe(
          body.bean,
          body.equipment,
          body.pastLogs,
          body.drinkStyle
        );
        break;
      default:
        return {
          statusCode: 400,
          body: JSON.stringify({ error: "Unknown action" }),
        };
    }

    return {
      statusCode: 200,
      body: JSON.stringify(result),
    };
  } catch (error) {
    console.error("[gemini] Error handling request:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: String(error.message || error) }),
    };
  }
};


