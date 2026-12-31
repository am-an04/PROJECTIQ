import { TechnologyRecommendationResult } from '../scoring/scoring.types';

export interface ExplanationDetail {
  technologyId: string;
  technologyName: string;
  category: string;
  score: number;
  whyRecommended: string[];
  strengths: string[];
  weaknesses: string[];
  alternatives: { id: string; name: string; reason: string }[];
  tradeoffs: string[];
}

export interface SystemExplanation {
  stackScore: number;
  evaluated: number;
  warnings: string[];
  exclusions: string[];
  weights: Record<string, number>;
  version: string;
  summary: string;
  details: ExplanationDetail[];
}
