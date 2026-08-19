import { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { RequirementAnalysisResult } from '../../core/requirement/requirement.types';
import { TechnologyRecommendationResult } from '../../core/scoring/scoring.types';
import { ArchitectureModel } from './architecture.model';

export class ArchitectureService {
  public async generateArchitecture(
    input: RawProjectInput,
    requirementResult: RequirementAnalysisResult,
    recommendations: TechnologyRecommendationResult[],
    projectId?: string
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

    const feTech = recommendations.find(r => r.category === 'Frontend Framework')?.technology.name || 'React / Next.js';
    const beTech = recommendations.find(r => r.category === 'Backend API')?.technology.name || 'Node.js Express / FastAPI';
    const dbTech = recommendations.find(r => r.category === 'Primary Database')?.technology.name || 'PostgreSQL / MongoDB';

    const folderStructure = [
      'src/',
      '├── config/          # Environment & Database config',
      '├── core/            # Business intelligence & core domain engines',
      '├── modules/         # Modular feature controllers, services & routes',
      '├── middleware/      # Authentication, rate limiting & error handlers',
      '├── utils/           # Helper utilities & centralized logging',
      '└── knowledge/       # Knowledge catalog JSON files'
    ];

    const dataFlow = [
      'Client Application Request ──► Gateway Middleware (Auth & Rate Limit)',
      'Gateway ──► Core Service Layer (Business Validation)',
      'Service Layer ──► Repository Layer ──► Primary Database (Persistence)',
      'Service Layer ─── (Async HTTP Bridge) ───► ML Inference Engine'
    ];

    const doc = await ArchitectureModel.create({
      projectId: projectId || undefined,
      architecturalPattern,
      frontendArchitecture: `${feTech} Single Page Client with Component State Management`,
      backendArchitecture: `${beTech} REST API Gateway with Feature-First Controllers`,
      databaseArchitecture: `${dbTech} persistent storage with indexing & query optimization`,
      apiArchitecture: 'RESTful JSON API with OpenAPI/Swagger schema validation',
      authenticationArchitecture: 'Stateless JWT Bearer Token Auth with Refresh Token Security',
      deploymentArchitecture: input.deploymentPreference || 'Docker Containerization with AWS ECS / EC2 deployment',
      folderStructure,
      dataFlow
    });

    return {
      architectureId: doc._id,
      projectId,
      architecturalPattern,
      frontendArchitecture: doc.frontendArchitecture,
      backendArchitecture: doc.backendArchitecture,
      databaseArchitecture: doc.databaseArchitecture,
      apiArchitecture: doc.apiArchitecture,
      authenticationArchitecture: doc.authenticationArchitecture,
      deploymentArchitecture: doc.deploymentArchitecture,
      folderStructure,
      dataFlow
    };
  }
}

export const architectureService = new ArchitectureService();
