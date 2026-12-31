import { ProjectModel } from '../project/project.model';

export class DashboardService {
  public async getDashboardStats(userId: string, userRole: string) {
    const filter: any = userRole === 'admin' ? {} : { createdBy: userId };

    const [totalProjects, activeProjects, completedProjects, recentProjects, analyzed] = await Promise.all([
      ProjectModel.countDocuments(filter),
      ProjectModel.countDocuments({...filter, status: {$in: ['analyzed','in_progress']}}),
      ProjectModel.countDocuments({...filter, status: 'completed'}),
      ProjectModel.find(filter).sort({createdAt:-1}).limit(5),
      ProjectModel.find({...filter, 'snapshot.evaluation': {$exists:true}})
        .select('snapshot.evaluation snapshot.recommendations.category').lean()
    ]);
    const snapshots = analyzed.map(row => row.snapshot as {
      recommendations: unknown[], evaluation: Record<string,number>
    });
    const recommendationsCount = snapshots.reduce((sum,s) => sum+s.recommendations.length,0);
    const average = (field:string)=>{
      const values=snapshots.map(s=>s.evaluation[field]).filter(Number.isFinite);
      return values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length):null;
    };
    const avgOverallScore = average('overallScore');
    const avgResumeScore = average('resumeImpactScore');
    const avgPlacementScore = average('placementReadinessScore');

    return {
      totalProjects,
      activeProjects,
      completedProjects,
      recommendationsCount,
      averageScores: {
        overallScore: avgOverallScore,
        resumeImpactScore: avgResumeScore,
        placementReadinessScore: avgPlacementScore
      },
      recentProjects
    };
  }
}

export const dashboardService = new DashboardService();
