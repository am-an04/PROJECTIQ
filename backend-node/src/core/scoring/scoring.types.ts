import type { TechnologyItem } from '../knowledge/knowledge.types';
import { DEFAULT_SCORING_WEIGHTS } from '../../config/constants';

export type Factor = keyof typeof DEFAULT_SCORING_WEIGHTS;
export type ScoringFactors = Record<Factor, number>;
export interface Assessment {
  score: number;
  factors: ScoringFactors;
  evidence: Record<Factor, string>;
  compatibility: string[];
}
export interface Comparison extends Assessment {
  id: string;
  name: string;
  reason: string;
  stackScore: number;
  tradeoff: string;
}
export interface TechnologyRecommendationResult extends Assessment {
  technology: TechnologyItem;
  category: string;
  confidence: number;
  reasons: string[];
  strengths: string[];
  weaknesses: string[];
  alternatives: TechnologyItem[];
  comparisons: Comparison[];
}
export interface Ranking {
  weights:ScoringFactors;
  recommendations: TechnologyRecommendationResult[];
  warnings: string[];
  exclusions: string[];
  stackScore: number;
  evaluated: number;
}
