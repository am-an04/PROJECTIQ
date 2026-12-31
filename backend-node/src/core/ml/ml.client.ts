import axios, { AxiosInstance } from 'axios';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import {
  PredictSuccessPayload, PredictSuccessResponse,
  PredictComplexityPayload, PredictComplexityResponse,
  PredictTimelinePayload, PredictTimelineResponse,
  PredictCostPayload, PredictCostResponse,
  PredictResumePayload, PredictResumeResponse
} from './ml.types';

export class MLClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: env.ML_SERVICE_URL,
      timeout: 4000,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  public async forecast(input:Record<string,number>) {
    const response=await this.client.post('/api/v1/predict/project',input)
    return response.data
  }

  public async predictSuccess(payload: PredictSuccessPayload): Promise<PredictSuccessResponse> {
    try {
      const res = await this.client.post<PredictSuccessResponse>('/api/v1/predict/success', payload);
      return res.data;
    } catch (error: any) {
      logger.warn('[MLClient] Failed to reach Python ML service for predictSuccess, using algorithmic fallback', { message: error.message });
      return {
        success_probability: 0.78,
        prediction: 1,
        model_version: 'v1.0.0-node-fallback',
        is_fallback: true
      };
    }
  }

  public async predictComplexity(payload: PredictComplexityPayload): Promise<PredictComplexityResponse> {
    try {
      const res = await this.client.post<PredictComplexityResponse>('/api/v1/predict/complexity', payload);
      return res.data;
    } catch (error: any) {
      logger.warn('[MLClient] Failed to reach Python ML service for predictComplexity, using algorithmic fallback', { message: error.message });
      const score = payload.difficulty === 'Expert' ? 85 : payload.difficulty === 'Hard' ? 65 : 45;
      return {
        complexity_score: score,
        rating: score >= 70 ? 'High' : 'Medium',
        is_fallback: true
      };
    }
  }

  public async predictTimeline(payload: PredictTimelinePayload): Promise<PredictTimelineResponse> {
    try {
      const res = await this.client.post<PredictTimelineResponse>('/api/v1/predict/timeline', payload);
      return res.data;
    } catch (error: any) {
      logger.warn('[MLClient] Failed to reach Python ML service for predictTimeline, using algorithmic fallback', { message: error.message });
      const weeks = payload.difficulty === 'Expert' ? 24 : payload.difficulty === 'Hard' ? 14 : 8;
      return {
        timeline_weeks: weeks,
        is_fallback: true
      };
    }
  }

  public async predictCost(payload: PredictCostPayload): Promise<PredictCostResponse> {
    try {
      const res = await this.client.post<PredictCostResponse>('/api/v1/predict/cost', payload);
      return res.data;
    } catch (error: any) {
      logger.warn('[MLClient] Failed to reach Python ML service for predictCost, using algorithmic fallback', { message: error.message });
      return {
        monthly_cost: Math.max(payload.budget * 0.015, 45.0),
        details: 'Algorithmic fallback estimated cloud resource cost',
        is_fallback: true
      };
    }
  }

  public async predictResume(payload: PredictResumePayload): Promise<PredictResumeResponse> {
    try {
      const res = await this.client.post<PredictResumeResponse>('/api/v1/predict/resume', payload);
      return res.data;
    } catch (error: any) {
      logger.warn('[MLClient] Failed to reach Python ML service for predictResume, using algorithmic fallback', { message: error.message });
      return {
        match_percentage: 82,
        detected_keywords: ['typescript', 'node', 'express'],
        missing_keywords: ['docker', 'redis'],
        suggestions: ['Add Docker containerization experience to resume profile'],
        is_fallback: true
      };
    }
  }
}

export const mlClient = new MLClient();
