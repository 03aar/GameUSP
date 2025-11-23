import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const getGeminiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeGameConcept = async (
  description: string,
  images: string[] // base64 strings
): Promise<AnalysisResult> => {
  const ai = getGeminiClient();
  
  const prompt = `
    Analyze the provided game description and screenshots (if any). 
    Your goal is to identify what makes this 3D first-person game unique and standout in the current market.
    Focus on:
    1. Unique Visual Style or Art Direction.
    2. Innovative Gameplay Mechanics implies or described.
    3. Atmosphere and Immersion.
    4. Comparison to giants like CoD, Doom, or Halo - why is this different?

    Be critical but constructive. Sell the game's strengths.
  `;

  const parts: any[] = [{ text: prompt }];

  // Add description if present
  if (description) {
    parts.push({ text: `Game Description: ${description}` });
  }

  // Add images
  images.forEach((base64) => {
    // Ensure we strip the data prefix if present for the API, 
    // though typically the client handles base64 data directly if we structure it right.
    // The prompt logic below assumes pure base64 data or handled by the library.
    // We'll use inlineData format.
    const cleanBase64 = base64.includes('base64,') ? base64.split('base64,')[1] : base64;
    
    parts.push({
      inlineData: {
        mimeType: 'image/png', // Assuming PNG/JPEG, the API is flexible with standard image types
        data: cleanBase64
      }
    });
  });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tagline: {
            type: Type.STRING,
            description: "A punchy, marketing-style tagline for the game (max 10 words)."
          },
          summary: {
            type: Type.STRING,
            description: "A 2-3 sentence summary of the game's unique identity."
          },
          features: {
            type: Type.ARRAY,
            description: "List of 3-5 standout features.",
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                category: { 
                  type: Type.STRING,
                  enum: ['Visuals', 'Gameplay', 'Atmosphere', 'Narrative', 'Innovation']
                }
              },
              required: ['title', 'description', 'category']
            }
          },
          marketPosition: {
            type: Type.STRING,
            description: "Where this game sits in the market (e.g., 'A niche tactical shooter for hardcore fans' or 'A casual arcade blaster')."
          }
        },
        required: ['tagline', 'summary', 'features', 'marketPosition']
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response generated from Gemini.");
  }

  return JSON.parse(text) as AnalysisResult;
};
