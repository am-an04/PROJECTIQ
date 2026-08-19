import { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { RequirementAnalysisResult } from '../../core/requirement/requirement.types';
import { MLPredictionSummary } from '../../core/ml/ml.service';
import { EvaluationModel } from './evaluation.model';

export class EvaluationService {
  public async evaluateProject(
    input: RawProjectInput,
    requirementResult: RequirementAnalysisResult,
    mlPredictions?: MLPredictionSummary,
    projectId?: string
  ) {
    const complexityScore = requirementResult.complexityScore;
    const featCount = (input.features || []).length;
    const teamSize = input.teamSize || 2;

    const technicalQuality = Math.min(Math.max(65 + featCount * 2 + (teamSize > 1 ? 10 : 0), 40), 98);
    const innovation = Math.min(Math.max(60 + (requirementResult.keywords.includes('ai') ? 20 : 5), 40), 95);
    const scalability = input.expectedScale === 'Enterprise' ? 92 : input.expectedScale === 'Regional' ? 82 : 72;
    const maintainability = input.experienceLevel === 'Expert' ? 90 : 78;
    const security = input.constraints?.some(c => c.toLowerCase().includes('security') || c.toLowerCase().includes('hipaa')) ? 90 : 75;
    const feasibility = Math.min(Math.max(95 - (complexityScore > 75 ? 20 : 5), 30), 98);

    const overallScore = Math.round(
      (technicalQuality * 0.2) +
      (innovation * 0.15) +
      (complexityScore * 0.15) +
      (scalability * 0.15) +
      (maintainability * 0.15) +
      (security * 0.1) +
      (feasibility * 0.1)
    );

    // Calculate Resume Impact Score (20 - 100)
    const hasAI = requirementResult.keywords.some(k => ['ai', 'ml', 'llm', 'rag'].includes(k));
    const hasCloud = input.deploymentPreference?.toLowerCase().includes('docker') || input.deploymentPreference?.toLowerCase().includes('aws');
    const resumeImpactScore = Math.min(Math.max(50 + (hasAI ? 20 : 5) + (hasCloud ? 15 : 5) + (featCount > 3 ? 10 : 0), 20), 100);

    // Calculate Placement Readiness Score (Analytical project-readiness metric)
    const placementReadinessScore = Math.min(Math.max(Math.round(overallScore * 0.85 + (resumeImpactScore * 0.15)), 25), 98);

    const strengths = [
      `High domain relevance in ${requirementResult.detectedDomain}`,
      `Structured requirement complexity assessed at ${requirementResult.projectComplexity}`
    ];
    if (hasAI) strengths.push('Incorporates modern AI/ML intelligence primitives');
    if (hasCloud) strengths.push('Employs industry-standard containerized deployment target');

    const weaknesses = [];
    if (featCount < 3) weaknesses.push('Feature list is minimal; consider expanding domain capabilities');
    if (input.teamSize === 1 && complexityScore > 70) weaknesses.push('High complexity project assigned to a solo developer');

    const improvements = [
      'Implement comprehensive unit & integration test coverage',
      'Add automated CI/CD pipeline configuration',
      'Document OpenAPI / REST API endpoints'
    ];

    const doc = await EvaluationModel.create({
      projectId: projectId || undefined,
      overallScore,
      categoryScores: {
        technicalQuality,
        innovation,
        complexity: complexityScore,
        scalability,
        maintainability,
        security,
        feasibility
      },
      resumeImpactScore,
      placementReadinessScore,
      strengths,
      weaknesses,
      risks: requirementResult.risks,
      improvements
    });

    return {
      evaluationId: doc._id,
      projectId,
      overallScore,
      categoryScores: doc.categoryScores,
      resumeImpactScore,
      placementReadinessScore,
      strengths,
      weaknesses,
      risks: requirementResult.risks,
      improvements
    };
  }
}

export const evaluationService = new EvaluationService();
