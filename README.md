# The Visual Story Weaver - Google AI Hackathon Submission ✍️

**Category:** Creative Storyteller (Multimodal Storytelling)

## Project Overview

**The Visual Story Weaver (Mythographer)** is a generative storytelling interface that flips the standard text-prompt paradigm. Instead of typing a prompt, users upload an image as a foundational "spark" (e.g., a child's drawing, a random photo, or graphic art). 

The application utilizes **Gemini 2.5 Pro's Multimodal API** to visually analyze the image and generate a seamless, interleaved stream of narrative text and dynamically generated inline illustrations that advance the plot. It demonstrates the profound capability of the Gemini model to weave text and imagery together in a single cohesive output stream.

## Architecture

Our application is built on a React/Vite frontend that communicates directly with the Gemini API via the `@google/genai` SDK.

```mermaid
sequenceDiagram
    participant User
    participant React UI
    participant Gemini 2.5 Pro (Multimodal)

    Note over React UI: App served via Firebase Hosting
    
    User->>React UI: Drags & Drops Image File
    React UI->>React UI: Converts File to base64 inlineData
    User->>React UI: (Optional) Adds text context 
    React UI->>Gemini 2.5 Pro (Multimodal): Sends [inlineData, textPrompt] 
    
    loop Streaming Output
        Gemini 2.5 Pro (Multimodal)-->>React UI: Returns Text Part
        React UI->>React UI: Renders text paragraph to timeline
        Gemini 2.5 Pro (Multimodal)-->>React UI: Returns inlineData (Image) Part
        React UI->>React UI: Renders newly generated image to timeline
    end
```

### Core Technologies
- **@google/genai**: Native SDK used for interfacing with the multimodal generation.
- **Vite & React**: The client-side framework managing the layout and generative timeline state.
- **Google Cloud Firebase**: Provides edge-to-edge static hosting for the compiled frontend.

## Local Spin-up Instructions

To verify the code and run this exact application locally:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/nuriygold/storyteller-agent.git
   cd storyteller-agent
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure the Gemini API Key:**
   Create a `.env` file in the root of the project and insert your Gemini API key. Ensure it has access to the Gemini 2.5 models.
   ```bash
   VITE_GEMINI_API_KEY=your_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Interact:**
   Navigate into the provided localhost port (e.g., `http://localhost:5174`). Drag and drop an image into the upload zone to begin the story.

## Cloud Deployment Proof
This repository is configured to deploy directly to Firebase Hosting via `firebase.json` and `.firebaserc`.

**Live Demo URL:** [https://storyteller-agent-9b19e.web.app/](https://storyteller-agent-9b19e.web.app/)
