import { knowledgeRepository, KnowledgeRepository } from './knowledge.repository';
import { TechnologyItem, PhaseTemplate, MilestoneTemplate } from './knowledge.types';

export class KnowledgeService {
  private repo: KnowledgeRepository;

  constructor(repo = knowledgeRepository) {
    this.repo = repo;
  }

  public getAllTechnologies(): TechnologyItem[] {
    return this.repo.getTechnologies();
  }

  public getTechnologyById(id: string): TechnologyItem | undefined {
    return this.getAllTechnologies().find(t => t.id.toLowerCase() === id.toLowerCase());
  }

  public getTechnologiesForProjectType(projectType: 'Technical' | 'Non-Technical' | 'Research'): TechnologyItem[] {
    return this.getAllTechnologies().filter(t => t.supportedProjectTypes.includes(projectType));
  }

  public getTechnologyRoles(projectType: string): Record<string, string[]> {
    const roles = this.repo.getTechnologyRoles();
    return roles[projectType] || roles['Technical'] || {};
  }

  public getPhasesForProjectType(projectType: string): PhaseTemplate[] {
    const phases = this.repo.getDevelopmentPhases();
    return phases[projectType] || phases['Technical'] || [];
  }

  public getMilestonesForComplexity(complexity: string): MilestoneTemplate[] {
    const milestones = this.repo.getMilestoneTemplates();
    return milestones[complexity] || milestones['Intermediate'] || [];
  }

  public getLearningPathForTech(techId: string): string[] {
    const paths = this.repo.getLearningPaths();
    return paths[techId.toLowerCase()] || [
      `Study official documentation for ${techId}`,
      `Build a starter project using ${techId}`,
      `Review best practices and community design patterns`
    ];
  }

  public getDurationEstimates(): any {
    return this.repo.getDurationEstimates();
  }
}

export const knowledgeService = new KnowledgeService();
