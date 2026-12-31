import { blueprint } from './blueprint';
import { buildWorkflow } from '../../core/workflow/workflow';
import { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { RequirementAnalysisResult } from '../../core/requirement/requirement.types';
import { TechnologyRecommendationResult } from '../../core/scoring/scoring.types';
import { ArchitectureModel } from './architecture.model';

export class ArchitectureService {
  public async generateArchitecture(
    input: RawProjectInput,
    requirementResult: RequirementAnalysisResult,
    recommendations: TechnologyRecommendationResult[],
    projectId?: string,
    persist = true,
  ) {
    const scale = input.expectedScale || 'Medium';
    const teamSize = input.teamSize || 2;
    const projectType = input.projectType || 'Technical';

    let architecturalPattern = 'Modular Monolith';
    if (projectType === 'Non-Technical') {
      architecturalPattern = 'Process & SOP Workflow Matrix';
    } else if (projectType === 'Research') {
      architecturalPattern = 'Experimental Pipeline & Analysis Architecture';
    } else if (scale === 'Enterprise' && teamSize >= 5) {
      architecturalPattern = 'Event-Driven Microservices Architecture';
    } else if (scale === 'Small' || teamSize <= 2) {
      architecturalPattern = 'Layered Monolith Architecture';
    }

    const selected = (role: string) => recommendations.find((r) => r.category === role)?.technology.name;
    const clients = [selected('Frontend Framework'), selected('Mobile client')].filter(Boolean);
    const analysis = selected('Core Analysis Engine');
    const database = selected('Primary Database');
    const api = selected('Backend API');
    const tooling = selected('DevOps & Deployment');
    const process = selected('Project Methodology') || selected('Methodology');
    const app = projectType === 'Technical';

    const flow = buildWorkflow(input);
    if (!app || flow.track === 'AI/ML') architecturalPattern = flow.design;
    const design = blueprint(
      input,
      flow,
      {
        client: clients.join(' + ') || input.answers?.platform || 'External client',
        api: api || 'Application API',
        db: database || 'Data store',
        cache: selected('Caching & Sessions'),
        tooling,
        model: selected('Model development'),
      },
      requirementResult.detectedDomain,
    );
    const folderStructure = design.folders;
    const dataFlow =
      !app || flow.track === 'AI/ML'
        ? flow.stages.map((s) => s.name + ' → ' + s.deliverable)
        : [
            (clients.join(' + ') || input.answers?.platform || 'External client') + ' → ' + api,
            api + ' → ' + database,
            ...(selected('Caching & Sessions') ? [api + ' → ' + selected('Caching & Sessions')] : []),
          ];

    const doc = new ArchitectureModel({
      projectId: projectId || undefined,
      architecturalPattern,
      design,
      frontendArchitecture:
        clients.join(' + ') ||
        (app ? input.answers?.platform || 'External client' : 'No application client selected'),
      backendArchitecture: api
        ? api + ' API with feature-based modules'
        : analysis || process || 'No backend selected',
      databaseArchitecture: database
        ? database + ' storage with indexing where appropriate'
        : 'No database required by this workflow',
      apiArchitecture: api ? 'REST API with request validation' : 'No separate API selected',
      authenticationArchitecture: app
        ? 'Define access roles and protect sessions'
        : 'Define access to shared resources',
      deploymentArchitecture:
        [tooling, input.deploymentPreference].filter(Boolean).join(' · ') || 'Deployment target undecided',
      folderStructure,
      dataFlow,
    });

    if (persist) await doc.save();

    return {
      architectureId: doc._id,
      process: flow.stages,
      projectId,
      architecturalPattern,
      design,
      frontendArchitecture: doc.frontendArchitecture,
      backendArchitecture: doc.backendArchitecture,
      databaseArchitecture: doc.databaseArchitecture,
      apiArchitecture: doc.apiArchitecture,
      authenticationArchitecture: doc.authenticationArchitecture,
      deploymentArchitecture: doc.deploymentArchitecture,
      folderStructure,
      dataFlow,
    };
  }
}

export const architectureService = new ArchitectureService();
