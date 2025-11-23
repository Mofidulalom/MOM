import { GoogleGenAI, Type } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const summarizeMOM = async (momContent: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "AI Configuration Missing.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Please provide a concise summary of the following meeting minutes. Focus on key decisions and outcomes.\n\n${momContent}`,
      config: {
        systemInstruction: "You are an executive assistant. Summarize text professionally using bullet points.",
      }
    });
    return response.text || "Could not generate summary.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating summary.";
  }
};

export interface SuggestedTask {
  title: string;
  description: string;
  dueDateSuggestion: string;
}

export const extractTasksFromMOM = async (momContent: string): Promise<SuggestedTask[]> => {
  const ai = getAiClient();
  if (!ai) return [];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the following meeting minutes and extract actionable tasks. Return them as a list. Today's date is ${new Date().toISOString().split('T')[0]}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Short title of the task" },
              description: { type: Type.STRING, description: "Detailed description of what needs to be done" },
              dueDateSuggestion: { type: Type.STRING, description: "Suggested due date (YYYY-MM-DD) based on context or 3 days from now if unspecified" }
            },
            required: ["title", "description", "dueDateSuggestion"]
          }
        },
        systemInstruction: `You are a project manager. Extract clear, actionable tasks from the text.`,
      }
    });

    const jsonStr = response.text;
    if (!jsonStr) return [];
    return JSON.parse(jsonStr) as SuggestedTask[];
  } catch (error) {
    console.error("Gemini Task Extraction Error:", error);
    return [];
  }
};