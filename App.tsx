import React, { useState, useRef } from 'react';
import { Button } from './components/Button';
import { ResultsSection } from './components/ResultsSection';
import { analyzeGameConcept } from './services/geminiService';
import { AnalysisResult, UploadedImage } from './types';

const App: React.FC = () => {
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files) as File[];
      
      // Limit to 4 images
      const remainingSlots = 4 - images.length;
      const filesToProcess = filesArray.slice(0, remainingSlots);

      filesToProcess.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImages(prev => [...prev, {
            file,
            previewUrl: URL.createObjectURL(file),
            base64: reader.result as string
          }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    if (!description && images.length === 0) {
      setError("Please provide a description or upload screenshots.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const imageBase64s = images.map(img => img.base64);
      const data = await analyzeGameConcept(description, imageBase64s);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Please try again. Make sure you have a valid API Key configured.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setImages([]);
    setDescription('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gaming-black text-slate-200 selection:bg-gaming-accent selection:text-white font-sans">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-gaming-accent/10 blur-[120px] rounded-full"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[60%] bg-gaming-highlight/10 blur-[100px] rounded-full"></div>
      </div>

      {/* Navbar */}
      <nav className="relative z-10 border-b border-slate-800/50 bg-gaming-black/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-gaming-accent to-gaming-highlight rounded-lg flex items-center justify-center shadow-[0_0_10px_rgba(99,102,241,0.5)]">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <span className="text-2xl font-display font-bold text-white tracking-tight">Game<span className="text-gaming-accent">USP</span></span>
          </div>
          <div className="text-xs font-bold text-slate-500 tracking-widest uppercase hidden sm:block">Powered by Gemini 2.5</div>
        </div>
      </nav>

      <main className="relative z-10 p-6">
        {!result ? (
          <div className="max-w-3xl mx-auto pt-12 animate-fadeIn">
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
                Find Your Game's <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gaming-accent to-gaming-highlight">Winning Edge</span>
              </h1>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                Upload your screenshots and describe your vision. Our AI analyzes your 3D FPS to identify exactly what makes it stand out from the competition.
              </p>
            </div>

            {/* Input Container */}
            <div className="bg-gaming-card/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
              
              {/* Text Input */}
              <div className="mb-8">
                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider">Game Concept / Lore</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. A fast-paced arena shooter set in a cyberpunk neo-tokyo where players can manipulate gravity..."
                  className="w-full h-32 bg-gaming-black border border-slate-700 rounded-lg p-4 text-slate-200 focus:border-gaming-accent focus:ring-1 focus:ring-gaming-accent outline-none transition-all resize-none placeholder-slate-600"
                />
              </div>

              {/* Image Upload */}
              <div className="mb-8">
                <label className="block text-sm font-bold text-slate-300 mb-2 uppercase tracking-wider flex justify-between">
                  <span>Screenshots</span>
                  <span className="text-slate-500 text-xs normal-case">{images.length}/4 uploaded</span>
                </label>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-slate-700 group">
                      <img src={img.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 p-1 bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  ))}
                  
                  {images.length < 4 && (
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-lg border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-500 hover:border-gaming-accent hover:text-gaming-accent transition-colors bg-slate-900/50"
                    >
                      <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      <span className="text-xs font-bold uppercase">Add Image</span>
                    </button>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  className="hidden" 
                  accept="image/*" 
                  multiple 
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Action */}
              <div className="flex justify-end">
                <Button 
                  onClick={handleAnalyze} 
                  isLoading={isAnalyzing} 
                  className="w-full md:w-auto"
                >
                  Analyze Features
                </Button>
              </div>
            </div>
            
            {/* Simple Footer */}
            <div className="mt-12 text-center text-slate-600 text-sm">
              <p>Optimized for FPS, RPG, and Action Adventure titles.</p>
            </div>

          </div>
        ) : (
          <ResultsSection result={result} onReset={handleReset} />
        )}
      </main>
    </div>
  );
};

export default App;