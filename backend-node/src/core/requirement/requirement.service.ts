import { RawProjectInput } from '../preprocessing/preprocessing.types';
import { preprocessingService } from '../preprocessing/preprocessing.service';
import { RequirementAnalysisResult } from './requirement.types';
import { classifyDomains, calculateComplexityLevel } from './requirement.utils';

export class RequirementService {
  public analyzeRequirements(input: RawProjectInput): RequirementAnalysisResult {
    const preprocessed = preprocessingService.preprocessInput(input);
    const combinedText = preprocessed.combinedText.normalized;
    const keywords = preprocessed.combinedText.keywords.slice(0, 15);

    const domains = classifyDomains(combinedText, input.domain);
    const primaryDomain = domains[0]?.domain || input.domain || 'Web Development';
    const primaryDomainConfidence = domains[0]?.confidence || 0.85;

    const featureCount = preprocessed.cleanedFeatures.length;
    const complexityInfo = calculateComplexityLevel(featureCount, keywords, input.expectedScale);

    const functionalRequirements = preprocessed.cleanedFeatures.length > 0
      ? preprocessed.cleanedFeatures
      : [`Provide core user functionality for ${input.title || 'the project'}`];

    const technicalRequirements: string[] = [];
    if (input.projectType === 'Non-Technical') {
      technicalRequirements.push('Operational workflow mapping & standard operating procedure (SOP)');
      technicalRequirements.push('Stakeholder reporting & KPI analytics dashboard');
    } else if (input.projectType === 'Research') {
      technicalRequirements.push('Data collection & scientific preprocessing pipeline');
      technicalRequirements.push('Statistical model evaluation & empirical reporting');
    } else {
      technicalRequirements.push('Secure authentication & role-based access control');
      technicalRequirements.push('RESTful API backend service layer');
      technicalRequirements.push('Persistent database storage layer');
      if (input.expectedScale && input.expectedScale !== 'Small') {
        technicalRequirements.push('Scalable caching & high throughput streaming');
      }
    }

    const constraints = input.constraints || [];
    if (input.budget && input.budget < 5000) {
      constraints.push('Low initial cloud infrastructure budget constraint');
    }

    const risks: string[] = [];
    if (complexityInfo.level === 'Hard' || complexityInfo.level === 'Expert') {
      risks.push('High architectural complexity may extend initial delivery timeline');
    }
    if (input.teamSize && input.teamSize <= 2 && (complexityInfo.level === 'Hard' || complexityInfo.level === 'Expert')) {
      risks.push('Resource bottleneck due to small team size relative to project complexity');
    }

    const missingInformation: string[] = [];
    if (!input.targetUsers) missingInformation.push('Target user personas underspecified');
    if (!input.expectedScale) missingInformation.push('Expected traffic scale underspecified');

    return {
      detectedDomain: primaryDomain,
      allDomains: domains,
      domainConfidence: primaryDomainConfidence,
      keywords,
      projectComplexity: complexityInfo.level,
      complexityScore: complexityInfo.score,
      scale: input.expectedScale || 'Medium',
      functionalRequirements,
      technicalRequirements,
      constraints,
      risks,
      missingInformation,
      confidence: Math.round(((primaryDomainConfidence + 0.9) / 2) * 100) / 100
    };
  }
}

export const requirementService = new RequirementService();
