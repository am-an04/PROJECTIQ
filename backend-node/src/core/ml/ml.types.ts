export interface PredictSuccessPayload {
  title: string;
  description: string;
  domain: string;
  difficulty: string;
  experience?: string;
  budget: number;
  team_size: number;
}

export interface PredictSuccessResponse {
  success_probability: number;
  prediction: number;
  model_version: string;
  is_fallback: boolean;
}

export interface PredictComplexityPayload {
  title: string;
  description: string;
  domain: string;
  difficulty: string;
  experience?: string;
  budget?: number;
  team_size?: number;
}

export interface PredictComplexityResponse {
  complexity_score: number;
  rating: string;
  is_fallback: boolean;
}

export interface PredictTimelinePayload {
  title: string;
  description: string;
  domain: string;
  difficulty: string;
  experience?: string;
  budget: number;
  team_size: number;
}

export interface PredictTimelineResponse {
  timeline_weeks: number;
  is_fallback: boolean;
}

export interface PredictCostPayload {
  title?: string;
  description?: string;
  budget: number;
  team_size: number;
  domain: string;
  difficulty: string;
  experience?: string;
}

export interface PredictCostResponse {
  monthly_cost: number;
  details: string;
  is_fallback: boolean;
}

export interface PredictResumePayload {
  title?: string;
  description: string;
  resume_text: string;
  experience: string;
  domain?: string;
  difficulty?: string;
  budget?: number;
  team_size?: number;
}

export interface PredictResumeResponse {
  match_percentage: number;
  detected_keywords: string[];
  missing_keywords: string[];
  suggestions: string[];
  is_fallback: boolean;
}
