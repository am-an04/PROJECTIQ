import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { projectService } from './project.service';
import { sendSuccess, sendPaginated } from '../../utils/response';
import { getPaginationParams } from '../../utils/pagination';

export const createProjectHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const project = await projectService.createProject(req.user!.userId, req.body);
    return sendSuccess(res, project, 'Project created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const listProjectsHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const params = getPaginationParams(req.query);
    const { projects, total } = await projectService.getProjectsByUser(
      req.user!.userId,
      req.user!.role,
      params.limit,
      params.skip,
      params.search
    );
    return sendPaginated(res, projects, params.page, params.limit, total, 'Projects retrieved');
  } catch (error) {
    next(error);
  }
};

export const getProjectHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const project = await projectService.getProjectById(req.params.id, req.user!.userId, req.user!.role);
    return sendSuccess(res, project, 'Project retrieved');
  } catch (error) {
    next(error);
  }
};

export const updateProjectHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const updated = await projectService.updateProject(
      req.params.id,
      req.user!.userId,
      req.user!.role,
      req.body
    );
    return sendSuccess(res, updated, 'Project updated');
  } catch (error) {
    next(error);
  }
};

export const deleteProjectHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await projectService.deleteProject(req.params.id, req.user!.userId, req.user!.role);
    return sendSuccess(res, null, 'Project deleted');
  } catch (error) {
    next(error);
  }
};
