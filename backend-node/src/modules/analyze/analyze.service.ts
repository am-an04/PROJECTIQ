import { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { requirementService } from '../../core/requirement/requirement.service';
import { scoringService } from '../../core/scoring/scoring.service';
import { explainabilityService } from '../../core/explainability/explainability.service';
import { planningService } from '../planning/planning.service';
import { architectureService } from '../architecture/architecture.service';
import { evaluationService } from '../evaluation/evaluation.service';
import { mlService } from '../../core/ml/ml.service';
import { analyticsService } from '../analytics/analytics.service';
import { logger } from '../../utils/logger';

export class AnalyzeService {
  public async analyzeProjectPipeline(input: RawProjectInput, userId?: string, projectId?: string) {
    logger.info(`[Orchestrator] Starting analysis pipeline for project: '${input.title}'`);

    // 1. Requirement Analysis & Domain Classification
    const requirement = requirementService.analyzeRequirements(input);

    // 2. Technology Recommendation & Scoring
    const recommendations = scoringService.recommendTechnologies(
      (input.projectType as any) || 'Technical',
      requirement.detectedDomain,
      requirement.keywords,
      input.experienceLevel,
      input.expectedScale,
      input.deploymentPreference,
      input.preferredTechnologies
    );

    // 3. Explainability Generation
    const explanation = explainabilityService.generateExplanations(
      recommendations,
      requirement.detectedDomain,
      input.experienceLevel
    );

    // 4. ML Predictions (Parallel inference with graceful fallback)
    let mlPredictions = null;
    try {
      mlPredictions = await mlService.getProjectPredictions(input, requirement);
    } catch (err: any) {
      logger.warn('[Orchestrator] ML inference encountered an error, degrading gracefully', { error: err.message });
      mlPredictions = {
        successProbability: 0.75,
        complexityScore: requirement.complexityScore,
        complexityRating: requirement.projectComplexity,
        timelineWeeks: 8,
        estimatedMonthlyCost: 45.0,
        modelVersion: 'v1.0.0-fallback',
        isFallback: true
      };
    }

    // 5. Development Planning
    let planning = null;
    try {
      planning = await planningService.generatePlan(input, requirement, recommendations, projectId);
    } catch (err: any) {
      logger.error('[Orchestrator] Planning engine failed', { error: err.message });
    }

    // 6. System Architecture Synthesis
    let architecture = null;
    try {
      architecture = await architectureService.generateArchitecture(input, requirement, recommendations, projectId);
    } catch (err: any) {
      logger.error('[Orchestrator] Architecture engine failed', { error: err.message });
    }

    // 7. Project Evaluation & Scoring
    let evaluation = null;
    try {
      evaluation = await evaluationService.evaluateProject(input, requirement, mlPredictions, projectId);
    } catch (err: any) {
      logger.error('[Orchestrator] Evaluation engine failed', { error: err.message });
    }

    // 8. Analytics Logging
    analyticsService.logEvent('project_analyzed', projectId, userId, {
      title: input.title,
      domain: requirement.detectedDomain,
      overallScore: evaluation?.overallScore
    }).catch(err => logger.warn('[Orchestrator] Failed to log analytics event', { error: err.message }));

    return {
      projectId,
      title: input.title,
      projectType: input.projectType || 'Technical',
      requirement,
      recommendations,
      explanation,
      planning,
      architecture,
      evaluation,
      mlPredictions,
      confidence: requirement.confidence
    };
  }
}

export const analyzeService = new AnalyzeService();
