import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SoupData, TurnResponse, GameConfig, BgmConfig, Hint } from "../types";

// Initialize Gemini Client
// The API key is injected via vite.config.ts 'define' which replaces process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TEXT_MODEL = "gemini-2.5-flash";
const IMAGE_MODEL = "gemini-2.5-flash-image";

/**
 * Generates the specific Homepage Background (Ritual Altar).
 */
export const generateHomepageBackground = async (): Promise<string | undefined> => {
  try {
    const prompt = `
      Dark fantasy Oil Painting, Masterpiece.
      Scene: A mysterious stone altar table in a pitch black void.
      Details:
      1. An ancient, weathered yellow parchment paper lies in the center of the altar.
      2. Dark red bloodstains form complex magical array lines and runes on the stone surface around the paper.
      3. A feather quill pen is suspended in mid-air above the paper, as if held by a ghost, writing on it.
      4. Faint ink words are emerging on the parchment.
      5. A single, focused beam of holy or eerie light cuts through the darkness, illuminating only the parchment and the floating pen.
      Atmosphere: Cthulhu, Mystery, Horror, Baroque, Chiaroscuro lighting, heavy oil texture.
    `;
    
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
            aspectRatio: "9:16",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  } catch (error) {
    console.error("Failed to generate homepage bg:", error);
    return undefined;
  }
};

/**
 * Generates random keywords/themes.
 */
export const generateThemes = async (): Promise<string[]> => {
  const prompt = `
    Generate 8 diverse, dark, mysterious keywords for a "Turtle Soup" (Lateral Thinking Mystery).
    Examples: "Revenge", "Mirror", "Elevator", "Mistake", "Sound", "Twin".
    Return ONLY a JSON array of strings. Language: Chinese (Simplified).
  `;

  const responseSchema: Schema = {
    type: Type.ARRAY,
    items: { type: Type.STRING },
  };

  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 1.1, 
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as string[];
    }
    return ["复仇", "误会", "声音", "意外", "双胞胎", "镜子"]; 
  } catch (error) {
    console.error("Failed to generate themes:", error);
    return ["迷失", "宝藏", "深夜", "信件"]; 
  }
};

/**
 * Initializes a new game based on configuration.
 */
export const generateNewSoup = async (config: GameConfig): Promise<SoupData> => {
  let difficultyPrompt = "";

  if (config.difficulty === 'EASY') {
    difficultyPrompt = "Difficulty: Easy. Logic is straightforward.";
  } else if (config.difficulty === 'HARD') {
    difficultyPrompt = "Difficulty: Hard. Obscure lateral thinking required.";
  } else {
    difficultyPrompt = "Difficulty: Normal.";
  }

  const keywordPrompt = config.keywords.length > 0 
    ? `Required Themes (Combine these): ${config.keywords.join(" + ")}.`
    : "Themes: Pick a random interesting theme.";

  const prompt = `
    You are an expert Dungeon Master for the game "Turtle Soup".
    Please generate a new mystery puzzle.
    
    ${difficultyPrompt}
    ${keywordPrompt}
    
    You must output a JSON object:
    1. "title": A catchy title.
    2. "fullStory": The hidden truth (Soup Bottom).
    3. "currentSurface": The initial vague scenario (Soup Surface).
    4. "hints": A list of 3 strings (Hints).
    5. "visualPrompt": A concise English description for a classical OIL PAINTING representing this story. Focus on chiaroscuro, texture, and mood.
    6. "artStyle": A specific art style string (e.g., "Baroque Oil Painting", "Charcoal Sketch", "Impressionist Oil", "Gothic Realism").
    7. "bgmConfig": Generative ambient soundtrack config.
       - "mood": string.
       - "baseFreq": number (50-200).
       - "waveform": "sine" | "triangle" | "sawtooth" | "square".
       - "wobbleSpeed": number (0.1 - 2).
       - "roughness": number (0 - 100).
       - "tempo": number (40 - 120).
       - "scale": "minor" | "major" | "diminished" | "whole-tone".

    Language: Chinese (Simplified) for story parts, English for visualPrompt.
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      fullStory: { type: Type.STRING },
      currentSurface: { type: Type.STRING },
      hints: { type: Type.ARRAY, items: { type: Type.STRING } },
      visualPrompt: { type: Type.STRING },
      artStyle: { type: Type.STRING },
      bgmConfig: {
        type: Type.OBJECT,
        properties: {
          mood: { type: Type.STRING },
          baseFreq: { type: Type.NUMBER },
          waveform: { type: Type.STRING, enum: ['sine', 'triangle', 'sawtooth', 'square'] },
          wobbleSpeed: { type: Type.NUMBER },
          roughness: { type: Type.NUMBER },
          tempo: { type: Type.NUMBER },
          scale: { type: Type.STRING, enum: ['minor', 'major', 'diminished', 'whole-tone'] }
        },
        required: ["mood", "baseFreq", "waveform", "wobbleSpeed", "roughness", "tempo", "scale"]
      }
    },
    required: ["title", "fullStory", "currentSurface", "hints", "visualPrompt", "artStyle", "bgmConfig"],
  };

  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 1.0,
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      
      // Map simplified hints
      const hintsWithState = data.hints.map((h: string) => ({
          content: h,
          isUnlocked: false
      }));

      return {
        ...data,
        hints: hintsWithState,
        id: (Date.now() + Math.random()).toString(),
        keywords: config.keywords,
        difficulty: config.difficulty
      } as SoupData;
    }
    throw new Error("No content generated");
  } catch (error) {
    console.error("Failed to generate soup:", error);
    throw error;
  }
};

/**
 * Generates an oil painting image.
 */
export const generateSoupImage = async (visualPrompt: string, artStyle: string): Promise<string | undefined> => {
  try {
    const prompt = `Artistic ${artStyle}. ${visualPrompt}. Heavy texture, visible brushstrokes, dramatic lighting, masterpiece.`;
    
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
            aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  } catch (error) {
    console.error("Failed to generate image:", error);
    return undefined;
  }
};

/**
 * Processes a user's question.
 */
export const processGameTurn = async (
  soupData: SoupData,
  userQuestion: string,
  historySummary: string
): Promise<TurnResponse> => {
  const prompt = `
    You are the DM for a Turtle Soup game.
    
    [The Truth]: ${soupData.fullStory}
    [Current Surface]: ${soupData.currentSurface}
    [History]: ${historySummary}
    
    [Question]: ${userQuestion}

    Task:
    1. Answer "Yes", "No", or "Irrelevant".
    2. If the user deduces NEW info (and answer is Yes), update the Surface.
    3. If the core mystery is solved, set isSolved to true.

    Output JSON:
    {
      "answer": "Yes" | "No" | "Irrelevant" | "Won",
      "comment": "Short DM comment.",
      "updatedSurface": "Updated scenario text.",
      "isSolved": boolean
    }
    
    Language: Chinese (Simplified).
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      answer: { type: Type.STRING, enum: ["Yes", "No", "Irrelevant", "Won"] },
      comment: { type: Type.STRING },
      updatedSurface: { type: Type.STRING },
      isSolved: { type: Type.BOOLEAN },
    },
    required: ["answer", "comment", "updatedSurface", "isSolved"],
  };

  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as TurnResponse;
    }
    throw new Error("No response generated");
  } catch (error) {
    console.error("Failed to process turn:", error);
    throw error;
  }
};