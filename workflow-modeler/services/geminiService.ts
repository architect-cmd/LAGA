
import { Chat, GenerateContentResponse, GoogleGenAI, Part, Tool } from "@google/genai";

const getGenAI = () => {
    const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
    if (!apiKey) {
        throw new Error("VITE_GOOGLE_API_KEY environment variable not set");
    }
    return new GoogleGenAI({ apiKey });
}

export const analyzeTaskWithGemini = async (taskText: string, model: 'gemini-3-pro-preview' | 'gemini-flash-latest') => {
    try {
        const ai = getGenAI();
        const prompt = model === 'gemini-3-pro-preview'
            ? `You are an expert project manager. Analyze the following task and provide a detailed breakdown of sub-steps, potential challenges, and recommended resources. Task: "${taskText}"`
            : `Briefly outline the first 3 steps to complete this task: "${taskText}"`;

        const config = model === 'gemini-3-pro-preview' ? { thinkingConfig: { thinkingBudget: 32768 } } : {};

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: config,
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing task:", error);
        return "Error: Could not analyze the task.";
    }
};

export const createChat = () => {
    const ai = getGenAI();
    return ai.chats.create({
      model: 'gemini-flash-latest',
    });
};

export const sendMessageToChat = async (chat: Chat, message: string, useGrounding: 'none' | 'search' | 'maps', location: GeolocationPosition | null) => {
    try {
        let tools: Tool[] = [];
        let toolConfig = {};

        if (useGrounding === 'search') {
            tools.push({ googleSearch: {} });
        } else if (useGrounding === 'maps' && location) {
            tools.push({ googleMaps: {} });
            toolConfig = {
                retrievalConfig: {
                    latLng: {
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                    }
                }
            };
        }

        const response: GenerateContentResponse = await chat.sendMessage({ message, config: { tools, toolConfig } });

        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const groundingData = groundingChunks.map(chunk => {
            if (chunk.web) return { title: chunk.web.title, uri: chunk.web.uri };
            if (chunk.maps) return { title: chunk.maps.title, uri: chunk.maps.uri };
            return null;
        }).filter(Boolean) as { title: string; uri: string }[];

        return { text: response.text, grounding: groundingData };

    } catch (error) {
        console.error("Error sending message:", error);
        return { text: "Sorry, I encountered an error. Please try again.", grounding: [] };
    }
};


export const convertTimeToMinutes = async (time: string) => {
    try {
        const ai = getGenAI();
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Convert the time duration '${time}' into total minutes. Provide a step-by-step explanation of the calculation. Only return the final number of minutes and the explanation, nothing else.`,
        });
        return response.text;
    } catch (error) {
        console.error("Error converting time:", error);
        return "Error: Could not convert time.";
    }
};

export const processFileWithGemini = async (file: File, prompt: string) => {
    const fileToPart = (file: File): Promise<Part> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result !== 'string') {
                    return reject(new Error("Failed to read file"));
                }
                const base64Data = reader.result.split(',')[1];
                resolve({
                    inlineData: {
                        mimeType: file.type,
                        data: base64Data
                    }
                });
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    try {
        const ai = getGenAI();
        const filePart = await fileToPart(file);

        let model = 'gemini-flash-latest';
        let contents: any = { parts: [ { text: prompt }, filePart ] };

        if (file.type.startsWith('video/')) {
            model = 'gemini-3-pro-preview';
            // Actual video understanding is more complex and might require a different API endpoint or method
            // a text-based analysis is used as a placeholder
            contents = `The user uploaded a video named "${file.name}". Assuming this video is related to a legal case, analyze the potential key information that could be extracted, such as speakers, key arguments, and evidence presented. Prompt: "${prompt}"`;
        } else if (file.type.startsWith('audio/')) {
             contents = { parts: [ { text: "Transcribe this audio." }, filePart ] };
        } else if (file.type.startsWith('image/')) {
            contents = { parts: [ { text: prompt }, filePart ] };
        }

        const response = await ai.models.generateContent({
            model,
            contents,
        });

        return response.text;
    } catch (error) {
        console.error("Error processing file:", error);
        return `Error processing ${file.type}. Please try again.`;
    }
};
