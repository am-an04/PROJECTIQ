import { scoringService } from '../../core/scoring/scoring.service';
import { explainabilityService } from '../../core/explainability/explainability.service';
import { requirementService } from '../../core/requirement/requirement.service';
import { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { RecommendationModel } from './recommendation.model';
import { KNOWLEDGE_VERSION } from '../../config/constants';
import { knowledgeService } from '../../core/knowledge/knowledge.service';

export class RecommendationService {
  public async generateRecommendations(input: RawProjectInput, projectId?: string) {
    const requirementResult = requirementService.analyzeRequirements(input);
    const recommendations = scoringService.recommendTechnologies(
      (input.projectType as any) || 'Technical',
      requirementResult.detectedDomain,
      requirementResult.keywords,
      input.experienceLevel,
      input.expectedScale,
      input.deploymentPreference,
      input.preferredTechnologies
    );

    const explanation = explainabilityService.generateExplanations(
      recommendations,
      requirementResult.detectedDomain,
      input.experienceLevel
    );

    const overallConfidence = recommendations.length > 0
      ? Math.round((recommendations.reduce((acc, curr) => acc + curr.confidence, 0) / recommendations.length) * 100) / 100
      : 0.85;

    const doc = await RecommendationModel.create({
      projectId: projectId || undefined,
      recommendations,
      explanation,
      confidence: overallConfidence,
      knowledgeVersion: KNOWLEDGE_VERSION
    });

    return {
      recommendationId: doc._id,
      projectId,
      recommendations,
      explanation,
      confidence: overallConfidence
    };
  }

  public compareTechnologies(techIds: string[]) {
    const techs = techIds.map(id => knowledgeService.getTechnologyById(id)).filter(Boolean);
    if (techs.length < 2) {
      return {
        compared: techs,
        comparison: 'Please supply at least two valid technology IDs to compare.'
      };
    }

    const comparisonMatrix = techs.map(t => ({
      id: t!.id,
      name: t!.name,
      category: t!.category,
      learningCurve: t!.learningCurve,
      scalability: t!.scalability,
      popularity: t!.popularity,
      enterpriseReady: t!.enterpriseReady,
      strengths: t!.strengths,
      weaknesses: t!.weaknesses,
      bestUseCases: t!.bestUseCases
    }));

    return {
      compared: techs.map(t => t!.name),
      comparisonMatrix
    };
  }
}

export const recommendationService = new RecommendationService();
