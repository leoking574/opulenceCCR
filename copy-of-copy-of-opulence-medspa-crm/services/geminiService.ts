
import { GoogleGenAI } from "@google/genai";

// AI clinical and marketing analysis service
export const generateMarketingContent = async (
  segmentName: string,
  tone: string,
  keyPoints: string
): Promise<string> => {
  try {
    // Initializing GoogleGenAI inside the function to ensure up-to-date API key usage
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      Act as an expert aesthetic medicine copywriter for "Opulence Wellness & MedSpa".
      We utilize high-conversion BoomerangFX strategies.
      
      Terminology:
      - Aerolase Neo = "Laser Botox" (for skin tightening focus)
      - BioRePeel = "Zero-Peel Glass Skin"
      - VI Peel = "Medical Grade Resurfacing"
      
      Current Audience: "${segmentName}".
      Desired Tone: ${tone}.
      Highlights: ${keyPoints}.
      
      Strategy:
      - For "Chemical Peel Prospects": Educate on the difference between a relaxing facial and a corrective peel. Use phrases like "Shed the Sun Damage" and "Reveal Your Best Skin."
      - For "Facial Enthusiasts": Focus on the value of monthly maintenance and the "Glow Club" membership.
      
      Output subject line and body.
    `;

    // Calling generateContent directly with the model and contents as per guidelines
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    // Directly accessing .text property (not a method)
    return response.text || "AI generation failed.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "An error occurred. Check your API key.";
  }
};

export const analyzeClientHistory = async (clientData: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      Analyze this medspa patient history and suggest high-value upgrades.
      Focus on moving them from Basic Facials to Chemical Peels or Laser Rejuvenation.
      Suggest specific memberships (Glow Club, Radiance, VIP) based on their spend.
      
      Data: ${clientData}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });

    return response.text || "No insights available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Insight analysis failed.";
  }
};

export const generateDashboardInsights = async (metrics: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      Analyze these medspa weekly metrics. Identify revenue opportunities in Chemical Peels and Facial retention.
      Metrics: ${metrics}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Metrics analysis unavailable.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Dashboard analysis failed.";
  }
};
