export interface Feature {
  title: string;
  description: string;
  category: 'Visuals' | 'Gameplay' | 'Atmosphere' | 'Narrative' | 'Innovation';
}

export interface AnalysisResult {
  tagline: string;
  summary: string;
  features: Feature[];
  marketPosition: string;
}

export interface UploadedImage {
  file: File;
  previewUrl: string;
  base64: string;
}
