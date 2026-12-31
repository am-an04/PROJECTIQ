import { DEFAULT_SCORING_WEIGHTS, KNOWLEDGE_VERSION } from '../../config/constants';
import type { Ranking } from '../scoring/scoring.types';
import type { SystemExplanation } from './explainability.types';

export class ExplainabilityService {
  generateExplanations(ranking: Ranking, domain: string): SystemExplanation {
    const { recommendations, stackScore, evaluated, warnings, exclusions } = ranking;
    return {
      summary:
        domain +
        ' · ' +
        stackScore +
        '/100 weighted fit across ' +
        recommendations.length +
        ' roles. Evaluated ' +
        evaluated +
        ' eligible stack' +
        (evaluated === 1 ? '' : 's') +
        '.',
      stackScore,
      evaluated,
      warnings,
      exclusions,
      weights: ranking.weights || DEFAULT_SCORING_WEIGHTS,
      version: KNOWLEDGE_VERSION,
      details: recommendations.map((r) => ({
        technologyId: r.technology.id,
        technologyName: r.technology.name,
        category: r.category,
        score: r.score,
        whyRecommended: r.reasons,
        strengths: r.strengths,
        weaknesses: r.weaknesses,
        alternatives: r.comparisons.map(({ id, name, reason }) => ({ id, name, reason })),
        tradeoffs: r.weaknesses.slice(0, 2),
      })),
    };
  }
}
export const explainabilityService = new ExplainabilityService();
