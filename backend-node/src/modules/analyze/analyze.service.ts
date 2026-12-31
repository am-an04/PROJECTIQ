import {career} from '../career/career';
import { buildWorkflow } from '../../core/workflow/workflow';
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
  public async analyzeProjectPipeline(
    input: RawProjectInput,
    userId?: string,
    projectId?: string,
    embedded = false,
    previous?:import('../evaluation/rubric').Baseline,
  ) {
    logger.info(`[Orchestrator] Starting analysis pipeline for project: '${input.title}'`);

    // 1. Requirement Analysis & Domain Classification
    const requirement = requirementService.analyzeRequirements(input);

    // 2. Technology Recommendation & Scoring
    const ranking = scoringService.rank(input, requirement);
    const { recommendations } = ranking;

    // 3. Explainability Generation
    const explanation = explainabilityService.generateExplanations(ranking, requirement.detectedDomain);

    // 4. A single local forecast keeps all targets on one model version.
    const workflow = buildWorkflow(input);
    let mlPredictions = null;
    if (!workflow.software) {
      mlPredictions = {
        applicable: false,
        isFallback: false,
        modelVersion: 'not-applicable',
        successProbability: null,
        complexityScore: requirement.complexityScore,
        complexityRating: requirement.projectComplexity,
        timelineWeeks: null,
        estimatedMonthlyCost: null,
      };
    } else
      try {
        mlPredictions = await mlService.getProjectPredictions(input, requirement);
      } catch (err: any) {
        logger.warn('[Orchestrator] ML inference encountered an error, degrading gracefully', {
          error: err.message,
        });
        mlPredictions = {
          successProbability: null,
          complexityScore: requirement.complexityScore,
          complexityRating: requirement.projectComplexity,
          timelineWeeks: null,
          estimatedMonthlyCost: null,
          modelVersion: 'v1.0.0-fallback',
          isFallback: true,
        };
      }

    // 5. Development Planning
    let planning = null;
    try {
      planning = await planningService.generatePlan(
        input,
        requirement,
        recommendations,
        projectId,
        !embedded,
      );
    } catch (err: any) {
      logger.error('[Orchestrator] Planning engine failed', { error: err.message });
    }

    // 6. System Architecture Synthesis
    let architecture = null;
    try {
      architecture = await architectureService.generateArchitecture(
        input,
        requirement,
        recommendations,
        projectId,
        !embedded,
      );
    } catch (err: any) {
      logger.error('[Orchestrator] Architecture engine failed', { error: err.message });
    }

    // 7. Project Evaluation & Scoring
    let evaluation = null;
    try {
      evaluation = await evaluationService.evaluateProject(
        input,
        requirement,
        mlPredictions,
        projectId,
        !embedded,
        previous,
      );
    } catch (err: any) {
      logger.error('[Orchestrator] Evaluation engine failed', { error: err.message });
    }

    // 8. Analytics Logging
    analyticsService
      .logEvent('project_analyzed', projectId, userId, {
        title: input.title,
        domain: requirement.detectedDomain,
        overallScore: evaluation?.overallScore,
      })
      .catch((err) => logger.warn('[Orchestrator] Failed to log analytics event', { error: err.message }));

    return {
      projectId,
      title: input.title,
      projectType: input.projectType || 'Technical',
      career:career(input),
      workflow: {
        ...workflow,
        markdown: [
          '# ' + input.title + ' — ' + workflow.track,
          input.description,
          ...(input.assumed?.length?['Suggested fields to review — '+input.assumed.join(', ')]:[]),
          workflow.design,
          'Audience — ' + workflow.audience,
          'Scope — ' + workflow.scope,
          'Success criterion — ' + workflow.outcome,
          'Accountable lead — ' + workflow.owner,
          [workflow.method, workflow.source].filter(Boolean).join(' · '),
          'Budget $' + workflow.budget + ' · ' + workflow.timeline + ' · Team size ' + workflow.teamSize,
          '## Recommended approach',
          ...recommendations.map((r) =>
            [
              r.technology.name,
              ...r.reasons,
              ...r.alternatives.map((a) => 'Alternative — ' + a.name + ' · ' + a.weaknesses.join(', ')),
            ].join('\n- '),
          ),
          '## Milestones',
          workflow.scheduleNote,
          ...workflow.stages.map(
            (s) =>
              s.phaseIndex +
              '. ' +
              s.name +
              ' · Week ' +
              s.dueWeek +
              ' · ' +
              s.owner +
              ' · ' +
              s.description +
              ' → ' +
              s.deliverable +
              (s.dependsOn.length ? ' (after stage ' + s.dependsOn.join(', ') + ')' : ''),
          ),
          'Resources — ' + workflow.resources.join(', '),
          'Risk — ' + workflow.risk + ' ' + workflow.mitigation,
          'Suggested indicators — ' + workflow.metrics.join(', '),
          mlPredictions?.markdown,
          evaluation?.review.markdown,
          planning?.feasibility.markdown,
          architecture?.design.markdown,
          '## Brief readiness · ' + workflow.readiness + '%',
          ...workflow.checks.map(
            (c) => '- [' + (c.met ? 'x' : ' ') + '] ' + c.name + (c.met ? '' : ' — ' + c.action),
          ),
        ]
          .filter(Boolean)
          .join('\n\n'),
      },
      requirement,
      recommendations,
      explanation,
      planning,
      architecture,
      evaluation,
      mlPredictions,
      confidence: requirement.confidence,
    };
  }
}

export const analyzeService = new AnalyzeService();
