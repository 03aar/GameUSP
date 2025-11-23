import React from 'react';
import { AnalysisResult } from '../types';
import { FeatureCard } from './FeatureCard';
import { Button } from './Button';

interface ResultsSectionProps {
  result: AnalysisResult;
  onReset: () => void;
}

export const ResultsSection: React.FC<ResultsSectionProps> = ({ result, onReset }) => {
  return (
    <div className="w-full max-w-5xl mx-auto animate-fadeIn">
      
      {/* Header / Tagline */}
      <div className="text-center mb-12 space-y-4">
        <div className="inline-block px-4 py-1 rounded-full bg-gaming-success/10 border border-gaming-success/20 text-gaming-success text-xs font-bold tracking-widest uppercase mb-4">
          Analysis Complete
        </div>
        <h2 className="text-4xl md:text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
          "{result.tagline}"
        </h2>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto italic border-l-2 border-gaming-accent pl-4 my-6">
          {result.summary}
        </p>
      </div>

      {/* Grid of Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {result.features.map((feature, idx) => (
          <FeatureCard key={idx} feature={feature} index={idx} />
        ))}
      </div>

      {/* Market Position Footer */}
      <div className="bg-gradient-to-r from-gaming-dark to-slate-900 border border-slate-800 rounded-2xl p-8 text-center mb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gaming-accent/5"></div>
        <div className="relative z-10">
          <h4 className="text-sm font-bold text-gaming-highlight uppercase tracking-widest mb-2">Market Positioning</h4>
          <p className="text-xl font-medium text-slate-200">{result.marketPosition}</p>
        </div>
      </div>

      <div className="flex justify-center pb-20">
        <Button onClick={onReset} variant="secondary">Analyze Another Game</Button>
      </div>
    </div>
  );
};
