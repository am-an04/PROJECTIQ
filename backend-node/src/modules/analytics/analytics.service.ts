import { Types } from 'mongoose';
import { AnalyticsModel } from './analytics.model';
import { ProjectModel } from '../project/project.model';

export class AnalyticsService {
  public async logEvent(eventType: string, projectId?: string, userId?: string, meta?: any) {
    return await AnalyticsModel.create({
      eventType,
      projectId: projectId || undefined,
      userId: userId || undefined,
      meta
    });
  }

  public async getSystemAnalytics(userId: string) {
    const owner = new Types.ObjectId(userId);
    const totalProjects = await ProjectModel.countDocuments({createdBy:owner});
    const domainCounts = await ProjectModel.aggregate([
      { $match: {createdBy:owner} },
      { $group: { _id: {$ifNull:['$snapshot.requirement.detectedDomain','$domain']}, count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const eventCounts = await AnalyticsModel.aggregate([
      { $match: {userId:owner} },
      { $group: { _id: '$eventType', count: { $sum: 1 } } }
    ]);

    return {
      totalProjects,
      domainBreakdown: domainCounts.map(d => ({ domain: d._id, count: d.count })),
      eventBreakdown: eventCounts.map(e => ({ eventType: e._id, count: e.count }))
    };
  }
}

export const analyticsService = new AnalyticsService();
