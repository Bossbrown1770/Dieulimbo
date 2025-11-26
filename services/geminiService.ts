import { GoogleGenAI } from "@google/genai";
import { AspectRatio, ImageResolution } from "../types";

// Helper to get the AI client with the user-selected key
const getAiClient = async (): Promise<GoogleGenAI> => {
  if ((window as any).aistudio && (window as any).aistudio.hasSelectedApiKey) {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
    }
  } else {
      // Fallback or development environment handling if window.aistudio is missing
      console.warn("window.aistudio not found, assuming process.env.API_KEY is available or handled elsewhere.");
  }
  
  // Always create a new instance to ensure the latest key is used
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateVeoVideo = async (
  prompt: string,
  imageBase64: string | null,
  aspectRatio: AspectRatio
): Promise<string> => {
  const ai = await getAiClient();

  // Config for Veo
  const config = {
    numberOfVideos: 1,
    resolution: '720p',
    aspectRatio: aspectRatio,
  };

  let operation;

  if (imageBase64) {
    // Image-to-Video
    operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt || "Animate this image", // Prompt is optional but good practice
      image: {
        imageBytes: imageBase64,
        mimeType: 'image/jpeg', // Assuming JPEG for simplicity, can detect from file
      },
      config: config,
    });
  } else {
    // Text-to-Video (if we wanted to support it, but req is "animate images")
     throw new Error("Image is required for animation.");
  }

  // Poll for completion
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) {
    throw new Error("No video URI returned from API.");
  }

  // Append API key for download
  return `${videoUri}&key=${process.env.API_KEY}`;
};

export const generateProImage = async (
  prompt: string,
  resolution: ImageResolution
): Promise<string> => {
  const ai = await getAiClient();

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        imageSize: resolution,
        aspectRatio: '1:1', // Defaulting to square, could be exposed
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated.");
};

// Helper for file to base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};