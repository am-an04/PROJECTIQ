import {estimate} from '../../core/feasibility/estimate';
import {buildWorkflow} from '../../core/workflow/workflow';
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
    projectId?: string,
    persist = true
  ) {
    const flow=buildWorkflow(input);
    const assessment=estimate(input,flow);
    const phases=flow.stages;
    const totalWeeks=phases[phases.length-1].dueWeek;
    const milestoneTemplates=phases.map(s=>({title:s.deliverable,dueWeek:s.dueWeek,owner:s.owner,dependsOn:s.dependsOn}));
    const weeklyPlan=Array.from({length:totalWeeks},(_,idx)=>{
      const weekNumber=idx+1;
      const due=phases.filter(s=>s.dueWeek===weekNumber);
      const active=due.length?due:[phases.find(s=>s.dueWeek>weekNumber)!];
      return {weekNumber,focusArea:active.map(s=>s.name).join(' / '),
        tasks:active.flatMap(s=>[s.description,(due.length?'Review and deliver ':'Prepare ')+s.deliverable+' · '+s.owner])};
    });
    const learningPath = recommendations.map(rec=>({
      technology:rec.technology.name,
      steps:flow.software?knowledgeService.getLearningPathForTech(rec.technology.id):
        ['Review '+rec.technology.name+' for '+flow.scope,'Practice with '+phases[1].deliverable,'Review results with '+flow.owner]
    }));

    const doc = new PlanningModel({
      projectId: projectId || undefined,
      developmentPhases: phases,
      milestones: milestoneTemplates,
      weeklyPlan,
      estimatedWeeks: totalWeeks,
      availableBudget: input.budget,
      estimatedCost: assessment.complete ? assessment.current.total : null,
      learningPath,
      risks: requirementResult.risks
    });

    if (persist) await doc.save();

    return {
      planId: doc._id,workflow:flow,feasibility:assessment,
      projectId,
      developmentPhases: phases,
      milestones: milestoneTemplates,
      weeklyPlan,
      estimatedWeeks: totalWeeks,
      availableBudget: input.budget,
      estimatedCost: assessment.complete ? assessment.current.total : null,
      learningPath,
      risks: requirementResult.risks
    };
  }
}

export const planningService = new PlanningService();
