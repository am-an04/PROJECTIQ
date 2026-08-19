import { knowledgeService } from '../../core/knowledge/knowledge.service';
import { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { RequirementAnalysisResult } from '../../core/requirement/requirement.types';
import { TechnologyRecommendationResult } from '../../core/scoring/scoring.types';
import { PlanningModel } from './planning.model';

export class PlanningService {
  public async generatePlan(
    input: RawProjectInput,
    requirementResult: RequirementAnalysisResult,
    recommendations: TechnologyRecommendationResult[],
    projectId?: string
  ) {
    const projectType = input.projectType || 'Technical';
    const phases = knowledgeService.getPhasesForProjectType(projectType);
    const milestoneTemplates = knowledgeService.getMilestonesForComplexity(requirementResult.projectComplexity);

    // Calculate total weeks
    const estimates = knowledgeService.getDurationEstimates();
    const baseWeeks = estimates.baseDurationWeeks[requirementResult.projectComplexity] || 8;
    const domainMult = estimates.domainMultipliers[requirementResult.detectedDomain] || 1.0;
    const teamMod = estimates.teamSizeModifiers[String(input.teamSize || 2)] || 1.0;
    const totalWeeks = Math.max(2, Math.round(baseWeeks * domainMult * teamMod));

    // Generate weekly plan
    const weeklyPlan: any[] = [];
    for (let week = 1; week <= totalWeeks; week++) {
      let phaseName = phases[0]?.name || 'Phase 1';
      if (week > totalWeeks * 0.75) {
        phaseName = phases[phases.length - 1]?.name || 'Final Rollout & Launch';
      } else if (week > totalWeeks * 0.4) {
        phaseName = phases[Math.min(2, phases.length - 1)]?.name || 'Core Execution';
      }

      weeklyPlan.push({
        weekNumber: week,
        focusArea: phaseName,
        tasks: [
          `Execute Sprint tasks for ${phaseName} (Week ${week})`,
          `Run quality checks and review milestone deliverables`
        ]
      });
    }

    // Compile learning paths from recommended technologies
    const learningPath: any[] = recommendations.map(rec => ({
      technology: rec.technology.name,
      steps: knowledgeService.getLearningPathForTech(rec.technology.id)
    }));

    const doc = await PlanningModel.create({
      projectId: projectId || undefined,
      developmentPhases: phases,
      milestones: milestoneTemplates,
      weeklyPlan,
      estimatedWeeks: totalWeeks,
      estimatedCost: input.budget || 5000,
      learningPath,
      risks: requirementResult.risks
    });

    return {
      planId: doc._id,
      projectId,
      developmentPhases: phases,
      milestones: milestoneTemplates,
      weeklyPlan,
      estimatedWeeks: totalWeeks,
      estimatedCost: input.budget || 5000,
      learningPath,
      risks: requirementResult.risks
    };
  }
}

export const planningService = new PlanningService();
