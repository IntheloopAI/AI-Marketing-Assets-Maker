export interface BrandProject {
  id: string;
  productDescription: string;
  masterImage?: string;
  mediums: MediumImage[];
}

export interface MediumImage {
  type: 'billboard' | 'newspaper' | 'social' | 'product';
  label: string;
  url: string;
  prompt: string;
}

export type GenerationStatus = 'idle' | 'generating-master' | 'generating-mediums' | 'completed' | 'error';
