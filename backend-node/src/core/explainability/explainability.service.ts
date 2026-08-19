import { TechnologyRecommendationResult } from '../scoring/scoring.types';
import { SystemExplanation, ExplanationDetail } from './explainability.types';

export class ExplainabilityService {
  public generateExplanations(
    recommendations: TechnologyRecommendationResult[],
    domain: string,
    experienceLevel?: string
  ): SystemExplanation {
    const details: ExplanationDetail[] = recommendations.map(rec => {
      const tech = rec.technology;

      const whyRecommended = [
        `${tech.name} was selected because it aligns directly with the target domain '${domain}'.`,
        `The technology possesses a ${tech.scalability.toLowerCase()} scalability rating suitable for the expected load.`,
        `It fits the target team experience level of '${experienceLevel || 'Intermediate'}' with a ${tech.learningCurve.toLowerCase()} learning curve.`
      ];

      const tradeoffs = [
        `While ${tech.name} provides ${tech.strengths[0] || 'high performance'}, developers must account for ${tech.weaknesses[0] || 'operational overhead'}.`
      ];

      const alternatives = rec.alternatives.map(alt => ({
        id: alt.id,
        name: alt.name,
        reason: `${alt.name} was considered as a fallback but scored lower on domain compatibility.`
      }));

      return {
        technologyId: tech.id,
        technologyName: tech.name,
        category: rec.category,
        score: rec.score,
        whyRecommended,
        strengths: tech.strengths,
        weaknesses: tech.weaknesses,
        alternatives,
        tradeoffs
      };
    });

    const techNames = recommendations.map(r => r.technology.name).join(', ');
    const summary = `Selected stack (${techNames}) optimized for high domain compatibility with ${domain} and team experience level '${experienceLevel || 'Intermediate'}'.`;

    return {
      summary,
      details
    };
  }
}

export const explainabilityService = new ExplainabilityService();
