import { scoringService } from '../../core/scoring/scoring.service';
import { explainabilityService } from '../../core/explainability/explainability.service';
import { requirementService } from '../../core/requirement/requirement.service';
import { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { RecommendationModel } from './recommendation.model';
import { KNOWLEDGE_VERSION } from '../../config/constants';
import { resolve } from '../../core/scoring/scoring.utils';
import { ValidationError } from '../../utils/errors';
import { requireComplete } from '../../core/requirement/clarification';
import { knowledgeService } from '../../core/knowledge/knowledge.service';

export class RecommendationService {
  public async generateRecommendations(input: RawProjectInput, projectId?: string) {
    const requirementResult = requirementService.analyzeRequirements(input);
    const ranking = scoringService.rank(input, requirementResult);
    const { recommendations } = ranking;

    const explanation = explainabilityService.generateExplanations(ranking, requirementResult.detectedDomain);

    const overallConfidence =
      recommendations.length > 0
        ? Math.round(
            (recommendations.reduce((acc, curr) => acc + curr.confidence, 0) / recommendations.length) * 100,
          ) / 100
        : 0;

    const doc = await RecommendationModel.create({
      projectId: projectId || undefined,
      recommendations,
      explanation,
      confidence: overallConfidence,
      knowledgeVersion: KNOWLEDGE_VERSION,
    });

    return {
      recommendationId: doc._id,
      knowledgeVersion: KNOWLEDGE_VERSION,
      projectId,
      recommendations,
      explanation,
      confidence: overallConfidence,
    };
  }

  public compareTechnologies(techIds: string[], input?: RawProjectInput) {
    const catalog = knowledgeService.getAllTechnologies();
    const techs = techIds.map((id) => {
      const tech = resolve(id, catalog);
      if (!tech) throw new ValidationError('Unknown technology: ' + id);
      return tech;
    });
    if (new Set(techs.map((t) => t.id)).size !== techs.length)
      throw new ValidationError('Compare distinct tools.');
    if (input) requireComplete(input);
    const ranking = input
      ? scoringService.rank(input, requirementService.analyzeRequirements(input))
      : undefined;
    const ratings = ranking?.recommendations.flatMap((r) => [
      {
        id: r.technology.id,
        role: r.category,
        score: r.score,
        stackScore: ranking.stackScore,
        reasons: r.reasons,
      },
      ...r.comparisons.map((c) => ({
        id: c.id,
        role: r.category,
        score: c.score,
        stackScore: c.stackScore,
        reasons: [c.reason, c.tradeoff],
      })),
    ]);

    const comparisonMatrix = techs.map((t) => ({
      id: t.id,
      assessment: ratings?.find((r) => r.id === t.id) ?? (ranking ? 'Outside eligible choices' : undefined),
      name: t.name,
      category: t.category,
      learningCurve: t.learningCurve,
      scalability: t.scalability,
      popularity: t.popularity || null,
      enterpriseReady: t.enterpriseReady,
      strengths: t.strengths,
      weaknesses: t.weaknesses,
      bestUseCases: t.bestUseCases,
    }));

    return {
      compared: techs.map((t) => t.name),
      comparisonMatrix,
      warnings: ranking?.warnings,
      exclusions: ranking?.exclusions,
    };
  }
}

export const recommendationService = new RecommendationService();
