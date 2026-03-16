import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY });

async function run() {
  const responseStream = await ai.models.generateContentStream({
    model: 'gemini-2.5-pro',
    contents: 'Write a 2 sentence story about a little red riding fox. Include an image of the fox in the middle of the story.',
  });

  for await (const chunk of responseStream) {
    console.log("CHUNK:", JSON.stringify(chunk.candidates[0].content.parts, null, 2));
  }
}
run();
