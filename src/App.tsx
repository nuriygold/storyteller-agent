import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, Loader2, Sparkles, FileAudio, ImageIcon, UploadCloud, X } from 'lucide-react';
import './index.css';
import { useStoryteller } from './lib/useStoryteller';

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const { nodes: storyNodes, isGenerating, generateStory } = useStoryteller();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [storyNodes]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
       alert("Please upload a valid image file.");
       return;
    }
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile || isGenerating) return;

    await generateStory(prompt, imageFile);
  };

  return (
    <div className="app-container">
      <header className="story-header">
        <div className="header-brand">
          <Sparkles className="brand-icon" />
          <h1>The AI Mythographer</h1>
        </div>
        <p>An interactive, interleaved multimodal storytelling experience.</p>
      </header>

      <main className="story-timeline">
        {storyNodes.length === 0 && !isGenerating && (
          <div className="empty-state">
             <ImageIcon size={48} className="empty-icon" />
             <h2>Upload the Initial Spark</h2>
             <p>Drop a photo, a drawing, or any graphic below. The Mythographer will analyze it and weave a continuous, generative tale.</p>
             
             {!imageFile ? (
               <div 
                  className={`drop-zone ${isDragging ? 'dragging' : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                     e.preventDefault();
                     setIsDragging(false);
                     if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleFile(e.dataTransfer.files[0]);
                     }
                  }}
               >
                  <UploadCloud size={32} className="upload-icon" />
                  <p>Drag & drop an image here</p>
                  <span>or click to browse</span>
                  <input 
                     type="file" 
                     className="file-input-hidden" 
                     accept="image/*"
                     onChange={(e) => e.target.files && handleFile(e.target.files[0])}
                  />
               </div>
             ) : (
               <div className="preview-zone">
                  <div className="preview-image-wrapper">
                     <img src={previewUrl!} alt="Preview" className="preview-image" />
                     <button onClick={() => { setImageFile(null); setPreviewUrl(null); }} className="remove-image-btn">
                        <X size={16} />
                     </button>
                  </div>
               </div>
             )}
          </div>
        )}

        {storyNodes.map((node, i) => (
          <div key={i} className={`story-node node-type-${node.type}`}>
            {node.type === 'text' && (
              <p className="story-text">{node.content}</p>
            )}
            {node.type === 'image' && (
              <figure className="story-image-wrapper">
                 <img src={node.url} alt={node.caption} className="story-image" />
                 {node.caption && <figcaption>{node.caption}</figcaption>}
              </figure>
            )}
            {node.type === 'audio' && (
              <div className="story-audio-wrapper">
                 <FileAudio size={24} className="audio-icon" />
                 <audio controls src={node.url} className="story-audio" />
              </div>
            )}
          </div>
        ))}
        
        {isGenerating && (
          <div className="generating-indicator">
            <Loader2 className="spinner" size={24} />
            <span>Mythographer is weaving...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </main>

      <div className="input-drawer">
        <form className="prompt-form" onSubmit={handleGenerate}>
          <input
            type="text"
            className="prompt-input"
            disabled={isGenerating || !imageFile}
            placeholder={imageFile ? "Optional: Add context or direction (e.g., 'Make it a sci-fi thriller')" : "Upload an image first to begin..."}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button type="submit" className="generate-btn" disabled={isGenerating || !imageFile}>
            {isGenerating ? <Square size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          </button>
        </form>
      </div>
    </div>
  );
}
