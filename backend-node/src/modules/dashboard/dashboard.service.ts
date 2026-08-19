import { ProjectModel } from '../project/project.model';
import { RecommendationModel } from '../recommendation/recommendation.model';
import { EvaluationModel } from '../evaluation/evaluation.model';

export class DashboardService {
  public async getDashboardStats(userId: string, userRole: string) {
    const filter: any = userRole === 'admin' ? {} : { createdBy: userId };

    const [totalProjects, activeProjects, completedProjects, recentProjects, recommendationsCount, evalDocs] = await Promise.all([
      ProjectModel.countDocuments(filter),
      ProjectModel.countDocuments({ ...filter, status: 'in_progress' }),
      ProjectModel.countDocuments({ ...filter, status: 'completed' }),
      ProjectModel.find(filter).sort({ createdAt: -1 }).limit(5),
      RecommendationModel.countDocuments(),
      EvaluationModel.find().select('overallScore resumeImpactScore placementReadinessScore')
    ]);

    const avgOverallScore = evalDocs.length > 0
      ? Math.round(evalDocs.reduce((a, b) => a + (b.overallScore || 0), 0) / evalDocs.length)
      : 80;

    const avgResumeScore = evalDocs.length > 0
      ? Math.round(evalDocs.reduce((a, b) => a + (b.resumeImpactScore || 0), 0) / evalDocs.length)
      : 85;

    const avgPlacementScore = evalDocs.length > 0
      ? Math.round(evalDocs.reduce((a, b) => a + (b.placementReadinessScore || 0), 0) / evalDocs.length)
      : 82;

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
