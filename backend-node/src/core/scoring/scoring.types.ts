import { TechnologyItem } from '../knowledge/knowledge.types';

export interface ScoringFactors {
  requirementMatch: number;
  domainMatch: number;
  compatibility: number;
  scalability: number;
  experienceFit: number;
  deploymentFit: number;
  popularity: number;
}

export interface TechnologyRecommendationResult {
  technology: TechnologyItem;
  category: string;
  score: number;
  confidence: number;
  factors: ScoringFactors;
  reasons: string[];
  strengths: string[];
  weaknesses: string[];
  alternatives: TechnologyItem[];
  compatibility: string[];
}
