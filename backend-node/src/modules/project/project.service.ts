import {career,careerSchema} from '../career/career';
import {ConflictError} from '../../utils/errors';
import type {Baseline} from '../evaluation/rubric';
import {selectTrack} from '../../core/workflow/workflow';
import { requireComplete } from '../../core/requirement/clarification';
import { analyzeService } from '../analyze/analyze.service';
import { ProjectModel, IProject } from './project.model';
import { CreateProjectInput, UpdateProjectInput } from './project.types';
import { NotFoundError, ForbiddenError } from '../../utils/errors';

export class ProjectService {
  public async createAnalyzedProject(userId: string, input: CreateProjectInput) {
    const project = new ProjectModel({ ...input, createdBy: userId, status: 'analyzed' });
    // Embed the complete result in one write, including on standalone MongoDB.
    project.snapshot = await this.buildSnapshot(input, userId, project.id);
    return project.save();
  }

  public async analyzeExisting(id: string, userId: string, role: string, changes: UpdateProjectInput) {
    const project = await this.getProjectById(id, userId, role);
    this.applyChanges(project,changes);
    project.snapshot = await this.buildSnapshot(project.toObject(), userId, id);
    if (project.status === 'draft') project.status = 'analyzed';
    return project.save();
  }

  public async regenerate(id:string,user:string,next:CreateProjectInput,updatedAt:Date){
    const owner={_id:id,createdBy:user,updatedAt}
    const doc=await ProjectModel.findOne(owner)
    if(!doc)throw new ConflictError('Project changed. Request a fresh preview.')
    const snapshot=await this.buildSnapshot({...doc.toObject(),...next},user,id)
    const saved=await ProjectModel.findOneAndUpdate(owner,{$set:{...next,snapshot}},{new:true,runValidators:true})
    if(!saved)throw new ConflictError('Project changed. Request a fresh preview.')
    return saved
  }

  private applyChanges(project:IProject, changes:UpdateProjectInput){
    const previous=selectTrack(project)
    if(project.assumed && !changes.assumed){
      const before=project.toObject()
      project.assumed=project.assumed.filter(k=>{
        if(k.startsWith('answers.'))return !changes.answers||changes.answers[k.slice(8) as keyof typeof changes.answers]===before.answers?.[k.slice(8)]
        return !(k in changes)||JSON.stringify(changes[k as keyof UpdateProjectInput])===JSON.stringify(before[k as keyof typeof before])
      })
    }
    Object.assign(project,changes)
    if(previous!==selectTrack(project) && changes.evidence===undefined) project.evidence=[]
  }

  private async buildSnapshot(input: CreateProjectInput, userId: string, id: string) {
    requireComplete(input);
    const saved = (input as CreateProjectInput & {snapshot?: {evaluation?:{review?:{summary?:Baseline}}}}).snapshot
    const result = await analyzeService.analyzeProjectPipeline(input, userId, id, true,saved?.evaluation?.review?.summary);
    if (!result.planning || !result.architecture || !result.evaluation) {
      throw new Error('Incomplete analysis. Project was not saved.');
    }
    const prior=(saved as {career?:ReturnType<typeof career>}|undefined)?.career
    if(prior?.track===result.workflow.track) result.career=career(input,prior.profile)
    return result;
  }

  public async saveCareer(id:string,userId:string,role:string,body:unknown){
    const project=await this.getProjectById(id,userId,role)
    if(!project.snapshot)throw new ConflictError('Analyze this project first.')
    const report=career(project,careerSchema.parse(body))
    const updated=await ProjectModel.findOneAndUpdate({_id:id,createdBy:project.createdBy,updatedAt:project.updatedAt},{$set:{'snapshot.career':report}},{new:true})
    if(!updated) throw new ConflictError('Project changed. Reload and try again.')
    return updated
  }

  public async createProject(userId: string, input: UpdateProjectInput): Promise<IProject> {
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
    this.applyChanges(project,input);
    if (project.snapshot) {
      project.snapshot = await this.buildSnapshot(project.toObject(), userId, projectId);
    }
    await project.save();
    return project;
  }

  public async deleteProject(projectId: string, userId: string, userRole: string): Promise<void> {
    const project = await this.getProjectById(projectId, userId, userRole);
    await project.deleteOne();
  }
}

export const projectService = new ProjectService();
