import { TechnologyItem } from '../knowledge/knowledge.types';
import { DEFAULT_SCORING_WEIGHTS } from '../../config/constants';
import { ScoringFactors } from './scoring.types';

export const calculateTechScore = (
  tech: TechnologyItem,
  requirements: {
    domain: string;
    keywords: string[];
    experienceLevel?: string;
    expectedScale?: string;
    deploymentPreference?: string;
    preferredTechnologies?: string[];
  }
): { score: number; factors: ScoringFactors } => {
  let reqMatch = 70;
  const keywordsLower = requirements.keywords.map(k => k.toLowerCase());
  tech.tags.forEach(tag => {
    if (keywordsLower.some(k => k.includes(tag) || tag.includes(k))) {
      reqMatch += 6;
    }
  });

  if (requirements.preferredTechnologies?.some(p => p.toLowerCase().includes(tech.id) || p.toLowerCase().includes(tech.name.toLowerCase()))) {
    reqMatch += 15;
  }
  reqMatch = Math.min(reqMatch, 100);

  let domainMatch = 75;
  if (tech.bestUseCases.some(uc => uc.toLowerCase().includes(requirements.domain.toLowerCase()))) {
    domainMatch += 20;
  }
  domainMatch = Math.min(domainMatch, 100);

  let compatibility = 85;
  let scalability = tech.scalability === 'Very High' ? 95 : tech.scalability === 'High' ? 85 : 70;
  
  let experienceFit = 80;
  if (requirements.experienceLevel === 'Beginner' && tech.learningCurve === 'Easy') {
    experienceFit = 95;
  } else if (requirements.experienceLevel === 'Expert' && tech.enterpriseReady) {
    experienceFit = 95;
  }

  let deploymentFit = 85;
  if (requirements.deploymentPreference && tech.tags.includes(requirements.deploymentPreference.toLowerCase())) {
    deploymentFit = 95;
  }

  const popularity = tech.popularity || 80;

  const weights = DEFAULT_SCORING_WEIGHTS;
  const finalScore = Math.round(
    reqMatch * weights.requirementMatch +
    domainMatch * weights.domainMatch +
    compatibility * weights.compatibility +
    scalability * weights.scalability +
    experienceFit * weights.experienceFit +
    deploymentFit * weights.deploymentFit +
    popularity * weights.popularity
  );

  return {
    score: finalScore,
    factors: {
      requirementMatch: reqMatch,
      domainMatch,
      compatibility,
      scalability,
      experienceFit,
      deploymentFit,
      popularity
    }
  };
};
