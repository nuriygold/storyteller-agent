import { useState, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';

export type StoryNode = 
  | { type: 'text', content: string }
  | { type: 'image', url: string, caption?: string }
  | { type: 'audio', url: string };

export function useStoryteller() {
  const [nodes, setNodes] = useState<StoryNode[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Converts a browser File object to a base64 string
  const fileToGenerativePart = async (file: File) => {
     const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
     });
     return {
        inlineData: {
           data: await base64EncodedDataPromise,
           mimeType: file.type
        }
     };
  };

  const generateStory = useCallback(async (promptText: string, imageFile: File) => {
    setIsGenerating(true);
    setNodes([]);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey || apiKey.includes('your_key_here')) {
          throw new Error("Please add your real VITE_GEMINI_API_KEY in the .env file!");
      }

      // Initialize the GenAI SDK
      const ai = new GoogleGenAI({ apiKey });
      const imagePart = await fileToGenerativePart(imageFile);

      // We use gemini-2.5-pro which supports full multimodal interleaving
      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-pro',
        contents: [
            imagePart,
            { text: promptText || "Tell me a captivating story about this image." }
        ],
        config: {
          // Instructing the model to weave text and images natively
          systemInstruction: "You are the AI Mythographer. Analyze the user's uploaded image. Generate a captivating story inspired by its contents. Intertwine your text narrative with vivid inline illustrations that advance the plot or show new perspectives. Output a seamless sequence of text and images.",
          temperature: 0.7,
        }
      });

      let currentText = "";

      for await (const chunk of responseStream) {
         if (!chunk.candidates || chunk.candidates.length === 0) continue;
         const candidate = chunk.candidates[0];
         if (!candidate.content || !candidate.content.parts) continue;
         
         const parts = candidate.content.parts;

         for (const part of parts) {
            if (part.text) {
               currentText += part.text;
               // Update the last text node or create a new one
               setNodes(prev => {
                  const newNodes = [...prev];
                  const lastNode = newNodes[newNodes.length - 1];
                  if (lastNode?.type === 'text') {
                     lastNode.content = currentText;
                  } else {
                     newNodes.push({ type: 'text', content: currentText });
                  }
                  return newNodes;
               });
            } else if (part.inlineData) {
               // We hit a natively generated image/audio chunk! 
               const mimeType = part.inlineData.mimeType || 'image/png';
               const base64Str = part.inlineData.data;
               const dataUrl = `data:${mimeType};base64,${base64Str}`;
               
               // Reset text accumulator so the next text part is a new paragraph block below the image
               currentText = "";

               setNodes(prev => [
                   ...prev, 
                   { type: mimeType.startsWith('audio') ? 'audio' : 'image', url: dataUrl }
               ]);
            } else if (part.executableCode || part.codeExecutionResult) {
                // Ignore code execution if returned
                continue;
            }
         }
      }

    } catch (error) {
      console.error("Story generation failed:", error);
      setNodes(prev => [...prev, { type: 'text', content: `[Error: ${error instanceof Error ? error.message : String(error)}]` }]);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return { nodes, isGenerating, generateStory };
}
