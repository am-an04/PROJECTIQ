import { ProjectModel, IProject } from './project.model';
import { CreateProjectInput, UpdateProjectInput } from './project.types';
import { NotFoundError, ForbiddenError } from '../../utils/errors';

export class ProjectService {
  public async createProject(userId: string, input: CreateProjectInput): Promise<IProject> {
    return await ProjectModel.create({
      ...input,
      createdBy: userId
    });
  }

  public async getProjectsByUser(
    userId: string,
    userRole: string,
    limit: number = 10,
    skip: number = 0,
    search: string = ''
  ): Promise<{ projects: IProject[]; total: number }> {
    const filter: any = {};
    if (userRole !== 'admin') {
      filter.createdBy = userId;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { domain: { $regex: search, $options: 'i' } }
      ];
    }

    const [projects, total] = await Promise.all([
      ProjectModel.find(filter).sort({ createdAt: -1 }).limit(limit).skip(skip),
      ProjectModel.countDocuments(filter)
    ]);

    return { projects, total };
  }

  public async getProjectById(projectId: string, userId: string, userRole: string): Promise<IProject> {
    const project = await ProjectModel.findById(projectId);
    if (!project) {
      throw new NotFoundError('Project not found');
    }
    if (userRole !== 'admin' && project.createdBy.toString() !== userId) {
      throw new ForbiddenError('Access denied for this project');
    }
    return project;
  }

  public async updateProject(
    projectId: string,
    userId: string,
    userRole: string,
    input: UpdateProjectInput
  ): Promise<IProject> {
    const project = await this.getProjectById(projectId, userId, userRole);
    Object.assign(project, input);
    await project.save();
    return project;
  }

  public async deleteProject(projectId: string, userId: string, userRole: string): Promise<void> {
    const project = await this.getProjectById(projectId, userId, userRole);
    await project.deleteOne();
  }
}

export const projectService = new ProjectService();
