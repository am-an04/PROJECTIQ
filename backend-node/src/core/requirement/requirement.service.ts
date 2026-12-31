import {buildWorkflow} from '../workflow/workflow';
import { review } from './clarification';
import { RawProjectInput } from '../preprocessing/preprocessing.types';
import { preprocessingService } from '../preprocessing/preprocessing.service';
import { RequirementAnalysisResult } from './requirement.types';
import { calculateComplexityLevel } from './requirement.utils';

export class RequirementService {
  public analyzeRequirements(input: RawProjectInput): RequirementAnalysisResult {
    const check = review(input);
    const flow=buildWorkflow(input);
    const answers = input.answers || {};
    const scope = [...(input.features || [])];
    const applies = (field: string) => check.fields.some(q => q.field === 'answers.' + field);
    if (applies('payments') && answers.payments && answers.payments !== 'No payments')
      scope.push('Payments via ' + answers.payments);
    if (applies('tracking') && answers.tracking && answers.tracking !== 'No tracking')
      scope.push('Delivery tracking using ' + answers.tracking);
    if (applies('method') && answers.method) scope.push('Research method — ' + answers.method);
    if (applies('owner') && answers.owner) scope.push('Operational handover to ' + answers.owner);
    if (applies('dataSource') && answers.dataSource) scope.push('Data sourcing — ' + answers.dataSource);
    const preprocessed = preprocessingService.preprocessInput({...input, features:[...new Set(scope)]});
    const keywords = preprocessed.combinedText.keywords.slice(0, 15);

    const domains = check.domains;
    const primaryDomain = domains[0]?.domain || input.domain || 'Web Development';
    const primaryDomainConfidence = domains[0]?.confidence ?? 0;

    const featureCount = preprocessed.cleanedFeatures.length;
    const complexityInfo = calculateComplexityLevel(featureCount, keywords, input.expectedScale);

    const functionalRequirements = preprocessed.cleanedFeatures.length > 0
      ? preprocessed.cleanedFeatures
      : [`Provide core user functionality for ${input.title || 'the project'}`];

    const technicalRequirements: string[] = [];
    if (!flow.software) {
      technicalRequirements.push(flow.design,...flow.stages.map(stage=>stage.deliverable));
      if(flow.method) technicalRequirements.push('Approach — '+flow.method);
    } else {
      if(flow.track==='AI/ML') technicalRequirements.push('Held-out evaluation using '+flow.method,'Model versioning and drift monitoring');
      technicalRequirements.push('Secure authentication & role-based access control');
      technicalRequirements.push('RESTful API backend service layer');
      technicalRequirements.push('Persistent database storage layer');
      if (['Regional','Enterprise','Millions of Users'].includes(input.expectedScale || '')) {
        technicalRequirements.push('Scalable caching & high throughput streaming');
      }
    }

    if (applies('platform') && answers.platform) technicalRequirements.push('Target platform — ' + answers.platform);
    const constraints = [...(input.constraints || [])];
    const nonFunctionalRequirements = [...constraints];
    if (applies('payments') && answers.payments === 'No payments') constraints.push('No payment processing');
    if (applies('tracking') && answers.tracking === 'No tracking') constraints.push('No delivery tracking');
    if (applies('privacy') && answers.privacy) nonFunctionalRequirements.push('Privacy — ' + answers.privacy);
    if (input.expectedScale) nonFunctionalRequirements.push('Scale — ' + input.expectedScale);
    if (input.budget !== undefined && input.budget < 5000 && input.projectType === 'Technical') {
      constraints.push('Low initial cloud infrastructure budget constraint');
    }

    const risks: string[] = [...check.warnings, flow.risk];
    if (complexityInfo.level === 'Hard' || complexityInfo.level === 'Expert') {
      risks.push('High project complexity may extend delivery time');
    }
    if (input.teamSize && input.teamSize <= 2 && (complexityInfo.level === 'Hard' || complexityInfo.level === 'Expert')) {
      risks.push('Resource bottleneck due to small team size relative to project complexity');
    }

    const missingInformation = check.questions.map(q => q.prompt);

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
      missingInformation, successCriteria: answers.outcome, nonFunctionalRequirements, completeness:check.completeness,
      confidence: primaryDomainConfidence
    };
  }
}

export const requirementService = new RequirementService();
