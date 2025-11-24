import { GoogleGenerativeAI } from "@google/generative-ai";

// AI Model Constants as per user request
export const AI_MODELS = {
  COMPLEX: 'gemini-3-pro-preview',
  STANDARD: 'gemini-flash-latest',
  FAST: 'gemini-flash-lite-latest',
};

// Initialize Google Generative AI
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;

let genAI = null;
if (API_KEY) {
  genAI = new GoogleGenerativeAI(API_KEY);
} else {
  console.warn("Missing VITE_GOOGLE_API_KEY in environment variables. AI features will be simulated.");
}

// Function to call Google Generative AI
export const runAI = async (modelName, prompt, context = {}) => {
  console.log(`[AI] Calling ${modelName}...`);
  console.log(`[AI] Prompt: ${prompt.substring(0, 50)}...`);

  // If no API key, fallback to simulation
  if (!genAI) {
    console.log("[AI] No API Key - Simulating response");
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      success: true,
      model: modelName,
      output: `[SIMULATED] Response from ${modelName}. (Configure VITE_GOOGLE_API_KEY to use real AI)`,
      timestamp: new Date().toISOString()
    };
  }

  try {
    // Get the model
    const model = genAI.getGenerativeModel({ model: modelName });

    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      model: modelName,
      output: text,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("[AI] Error calling Google API:", error);
    return {
      success: false,
      model: modelName,
      error: error.message || String(error),
      output: `Error: ${error.message}`,
      timestamp: new Date().toISOString()
    };
  }
};
