import path from 'path';
import fs from 'fs';
import { TechnologyItem, PhaseTemplate, MilestoneTemplate } from './knowledge.types';

export class KnowledgeRepository {
  private knowledgePath = path.resolve(__dirname, '../../knowledge');

  private readJson<T>(filename: string): T {
    const filePath = path.join(this.knowledgePath, filename);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Knowledge file not found: ${filePath}`);
    }
    const rawData = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(rawData) as T;
  }

  public getTechnologies(): TechnologyItem[] {
    return this.readJson<TechnologyItem[]>('technologies.json');
  }

  public getTechnologyRoles(): Record<string, Record<string, string[]>> {
    return this.readJson<Record<string, Record<string, string[]>>>('technology-roles.json');
  }

  public getDevelopmentPhases(): Record<string, PhaseTemplate[]> {
    return this.readJson<Record<string, PhaseTemplate[]>>('development-phases.json');
  }

  public getMilestoneTemplates(): Record<string, MilestoneTemplate[]> {
    return this.readJson<Record<string, MilestoneTemplate[]>>('milestone-templates.json');
  }

  public getLearningPaths(): Record<string, string[]> {
    return this.readJson<Record<string, string[]>>('learning-paths.json');
  }

  public getDurationEstimates(): any {
    return this.readJson<any>('duration-estimates.json');
  }
}

export const knowledgeRepository = new KnowledgeRepository();
