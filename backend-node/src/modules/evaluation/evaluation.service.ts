import { assessDesign, type Baseline } from './rubric';
import { estimate } from '../../core/feasibility/estimate';
import { buildWorkflow } from '../../core/workflow/workflow';
import { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { RequirementAnalysisResult } from '../../core/requirement/requirement.types';
import { MLPredictionSummary } from '../../core/ml/ml.service';
import { EvaluationModel } from './evaluation.model';

export class EvaluationService {
  public async evaluateProject(
    input: RawProjectInput,
    requirementResult: RequirementAnalysisResult,
    mlPredictions?: MLPredictionSummary,
    projectId?: string,
    persist = true,
    previous?: Baseline,
  ) {
    const flow = buildWorkflow(input);
    const assessment = estimate(input, flow);
    const review = assessDesign(input, previous);
    const { overall: overallScore, scores } = review.summary;
    const categoryScores = {
      ...scores,
      complexity: requirementResult.complexityScore,
      feasibility: assessment.score,
      readiness: flow.readiness,
    };
    const strengths = review.groups.flatMap((g) => g.items.filter((i) => i.met).map((i) => i.title));
    const weaknesses = review.actions.map((i) => i.title);
    const improvements = review.actions.map((i) => i.priority + ' · ' + i.action);
    const resumeImpactScore = flow.software
      ? Math.round((scores.innovation + scores.technicalQuality + scores.maintainability) / 3)
      : null;
    const placementReadinessScore = flow.software
      ? Math.round((scores.industry + scores.security + scores.scalability + scores.technicalQuality) / 4)
      : null;
    const values = {
      projectId,
      overallScore,
      categoryScores,
      resumeImpactScore,
      placementReadinessScore,
      strengths,
      weaknesses,
      improvements,
      risks: requirementResult.risks,
      review,
    };
    const doc = new EvaluationModel(values);
    if (persist) await doc.save();
    return { ...values, evaluationId: doc._id, checks: flow.checks };
  }
}
export const evaluationService = new EvaluationService();
