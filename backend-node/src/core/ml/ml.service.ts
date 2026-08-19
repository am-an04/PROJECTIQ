import { mlClient, MLClient } from './ml.client';
import { RawProjectInput } from '../preprocessing/preprocessing.types';
import { RequirementAnalysisResult } from '../requirement/requirement.types';

export interface MLPredictionSummary {
  successProbability: number;
  complexityScore: number;
  complexityRating: string;
  timelineWeeks: number;
  estimatedMonthlyCost: number;
  modelVersion: string;
  isFallback: boolean;
}

export class MLService {
  private client: MLClient;

  constructor(client = mlClient) {
    this.client = client;
  }

  public async getProjectPredictions(
    input: RawProjectInput,
    requirementResult: RequirementAnalysisResult
  ): Promise<MLPredictionSummary> {
    const budget = input.budget || 5000;
    const teamSize = input.teamSize || 2;
    const difficulty = requirementResult.projectComplexity;

    const [successRes, complexityRes, timelineRes, costRes] = await Promise.all([
      this.client.predictSuccess({
        title: input.title,
        description: input.description,
        domain: requirementResult.detectedDomain,
        difficulty,
        experience: input.experienceLevel || 'Intermediate',
        budget,
        team_size: teamSize
      }),
      this.client.predictComplexity({
        title: input.title,
        description: input.description,
        domain: requirementResult.detectedDomain,
        difficulty,
        experience: input.experienceLevel || 'Intermediate',
        budget,
        team_size: teamSize
      }),
      this.client.predictTimeline({
        title: input.title,
        description: input.description,
        domain: requirementResult.detectedDomain,
        difficulty,
        experience: input.experienceLevel || 'Intermediate',
        budget,
        team_size: teamSize
      }),
      this.client.predictCost({
        title: input.title,
        description: input.description,
        domain: requirementResult.detectedDomain,
        difficulty,
        experience: input.experienceLevel || 'Intermediate',
        budget,
        team_size: teamSize
      })
    ]);

    const isFallback = successRes.is_fallback || complexityRes.is_fallback || timelineRes.is_fallback || costRes.is_fallback;

    return {
      successProbability: successRes.success_probability,
      complexityScore: complexityRes.complexity_score,
      complexityRating: complexityRes.rating,
      timelineWeeks: timelineRes.timeline_weeks,
      estimatedMonthlyCost: costRes.monthly_cost,
      modelVersion: successRes.model_version || 'v1.0.0-hybrid',
      isFallback
    };
  }
}

export const mlService = new MLService();
