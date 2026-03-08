import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateImage(prompt: string, referenceImageBase64?: string): Promise<string> {
  const model = "gemini-2.5-flash-image";
  
  const parts: any[] = [{ text: prompt }];
  
  if (referenceImageBase64) {
    parts.unshift({
      inlineData: {
        data: referenceImageBase64.split(',')[1] || referenceImageBase64,
        mimeType: "image/png"
      }
    });
  }

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
}
