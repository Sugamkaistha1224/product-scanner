import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ProductAnalysis, SafetyLevel } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    productName: { type: Type.STRING },
    brandName: { type: Type.STRING },
    category: { type: Type.STRING },
    manufacturingDate: { type: Type.STRING },
    expiryDate: { type: Type.STRING },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          safety: { type: Type.STRING, description: "Safe, Harmful, or Beneficial" },
          description: { type: Type.STRING }
        }
      }
    },
    safetyLevel: { type: Type.STRING, enum: ["SAFE", "MODERATE", "UNSAFE", "UNKNOWN"] },
    safetyReason: { type: Type.STRING },
    isAuthentic: { type: Type.BOOLEAN },
    isUseful: { type: Type.BOOLEAN },
    fssai: { type: Type.STRING },
    alternatives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          brand: { type: Type.STRING },
          reason: { type: Type.STRING }
        }
      }
    }
  },
  required: ["productName", "brandName", "category", "ingredients", "safetyLevel", "safetyReason", "alternatives"]
};

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

export const analyzeProductImage = async (base64Images: string[]): Promise<ProductAnalysis> => {
  try {
    const parts = base64Images.map(img => ({
      inlineData: {
        mimeType: "image/jpeg",
        data: img.replace(/^data:image\/(png|jpg|jpeg|webp);base64,/, "")
      }
    }));

    parts.push({
      // @ts-ignore - text part is valid in contents
      text: `Analyze these product images deeply. These may be multiple angles of the same product (360 view). 
            Identify the product, brand, and category. 
            Extract the ingredient list via OCR and analyze each ingredient for health/safety.
            Look for manufacturing/expiry dates and FSSAI codes (if Indian context).
            Determine a safety level (SAFE, MODERATE, UNSAFE).
            Suggest better alternatives if the product is unsafe or moderate.`
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: parts as any // Casting to avoid strict type issues with the mixed array, SDK supports this
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are an expert product safety analyst and nutritionist. Be strict about harmful chemicals and expired products.",
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as Omit<ProductAnalysis, 'id' | 'timestamp'>;
      return {
        ...data,
        id: generateId(),
        timestamp: Date.now()
      };
    }
    throw new Error("The AI model returned an empty response. Please try again.");

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze image. Ensure the image is clear and contains product details.");
  }
};

export const analyzeProductText = async (input: string, mode: 'BARCODE' | 'FSSAI' | 'LINK'): Promise<ProductAnalysis> => {
  try {
    let prompt = "";
    if (mode === 'BARCODE') {
      prompt = `I have a product with Barcode/QR content: "${input}". Identify this product and perform a full safety analysis.`;
    } else if (mode === 'FSSAI') {
      prompt = `I have a product with FSSAI License Number: "${input}". Identify the manufacturer/product associated with this and analyze safety.`;
    } else if (mode === 'LINK') {
      prompt = `Analyze the product found at this link or description: "${input}". Extract details, price (estimate), and safety analysis.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are an expert product safety analyst. If you cannot find exact specific batch data, analyze the general product type and brand reputation.",
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as Omit<ProductAnalysis, 'id' | 'timestamp'>;
      return {
        ...data,
        id: generateId(),
        timestamp: Date.now()
      };
    }
    throw new Error("No response text from Gemini");

  } catch (error) {
    console.error("Gemini Text Analysis Error:", error);
    throw new Error("Unable to fetch product details. Please check the input and try again.");
  }
};
