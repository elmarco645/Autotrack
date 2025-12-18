
import { GoogleGenAI } from "@google/genai";
import { VehicleRecord } from "../types";

export const getVehicleInsight = async (vehicle: VehicleRecord): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Analyze this vehicle record for AutoTrack System:
      Type: ${vehicle.type}
      Model: ${vehicle.model}
      Year: ${vehicle.year}
      Color: ${vehicle.color}
      Damages: ${vehicle.history.damages.join(', ') || 'None'}
      Fixes: ${vehicle.history.fixes.join(', ') || 'None'}
      Legal Issues: ${vehicle.history.legalIssues.join(', ') || 'None'}

      Please provide a 2-paragraph summary:
      1. A risk assessment for a potential buyer or insurer.
      2. A maintenance recommendation based on its history and age.
      Keep it professional and concise.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No insights available at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating AI insights. Please check your network or API key.";
  }
};
