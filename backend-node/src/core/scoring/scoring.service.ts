import { knowledgeService, KnowledgeService } from '../knowledge/knowledge.service';
import { TechnologyItem } from '../knowledge/knowledge.types';
import { calculateTechScore } from './scoring.utils';
import { TechnologyRecommendationResult } from './scoring.types';

export class ScoringService {
  private knowledge: KnowledgeService;

  constructor(knowledge = knowledgeService) {
    this.knowledge = knowledge;
  }

  public recommendTechnologies(
    projectType: 'Technical' | 'Non-Technical' | 'Research',
    domain: string,
    keywords: string[],
    experienceLevel?: string,
    expectedScale?: string,
    deploymentPreference?: string,
    preferredTechnologies?: string[]
  ): TechnologyRecommendationResult[] {
    const candidates = this.knowledge.getTechnologiesForProjectType(projectType);
    const rolesMap = this.knowledge.getTechnologyRoles(projectType);

    const recommendations: TechnologyRecommendationResult[] = [];

    Object.entries(rolesMap).forEach(([role, techIds]) => {
      const categoryCandidates = candidates.filter(c => techIds.includes(c.id));
      if (categoryCandidates.length === 0) return;

      const scored = categoryCandidates.map(tech => {
        const { score, factors } = calculateTechScore(tech, {
          domain,
          keywords,
          experienceLevel,
          expectedScale,
          deploymentPreference,
          preferredTechnologies
        });

        const alternatives = categoryCandidates
          .filter(a => a.id !== tech.id)
          .slice(0, 2);

        const reasons = [
          `Matches domain requirement for ${domain}`,
          `Fits team experience level (${experienceLevel || 'Intermediate'})`,
          `High scalability rating (${tech.scalability})`
        ];

        return {
          technology: tech,
          category: role,
          score,
          confidence: Math.round((score / 100) * 0.95 * 100) / 100,
          factors,
          reasons,
          strengths: tech.strengths,
          weaknesses: tech.weaknesses,
          alternatives,
          compatibility: tech.compatibility
        };
      });

      scored.sort((a, b) => b.score - a.score);
      if (scored.length > 0) {
        recommendations.push(scored[0]);
      }
    });

    return recommendations;
  }
}

export const scoringService = new ScoringService();
