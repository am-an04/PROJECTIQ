import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import axios from 'axios';

// Interfaces for our premium AI Project structures
export interface TechStackItem {
  category: string;
  name: string;
  reason: string;
}

export interface TechAlternative {
  category: string;
  name: string;
  pros: string[];
  cons: string[];
  popularity: number; // 1-100
  learningCurve: 'Easy' | 'Medium' | 'Hard';
  scalability: 'Moderate' | 'High' | 'Extreme';
  compatibility: 'High' | 'Medium' | 'Low';
  community: 'Growing' | 'Strong' | 'Vast';
}

export interface DbTable {
  name: string;
  columns: { name: string; type: string; key?: 'PK' | 'FK' | 'UK' }[];
}

export interface ApiEndpoint {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  desc: string;
  request?: string;
  response?: string;
}

export interface Milestone {
  id: number;
  name: string;
  duration: string;
  status: 'completed' | 'in_progress' | 'pending';
}

export interface Sprint {
  sprint: string;
  goals: string[];
  tasks: string[];
}

export interface CostItem {
  category: string;
  cost: string;
  details: string;
}

export interface RiskItem {
  risk: string;
  impact: 'High' | 'Medium' | 'Low';
  mitigation: string;
}

export interface ProjectScore {
  overall: number;
  resume: number;
  placement: number;
  complexity: number;
  innovation: number;
  scalability: number;
  maintainability: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  domain: string;
  difficulty: string;
  budget: string;
  timeline: string;
  teamSize: number;
  experienceLevel: string;
  deploymentPreference: string;
  projectType: string;
  features: string[];
  expectedUsers: string;
  expectedScale: string;
  constraints: string[];
  preferredTech: string[];
  createdAt: string;

  // AI Generated Outputs
  analysis: {
    summary: string;
    confidence: number;
    detectedDomains: string[];
    keywords: string[];
    suggestions: string[];
  };
  recommendation: {
    recommendedStack: TechStackItem[];
    alternatives: TechAlternative[];
    whySelected: string;
  };
  architecture: {
    folderStructure: string;
    databaseDesign: DbTable[];
    apiStructure: ApiEndpoint[];
    deploymentDiagram: string[];
    workflowDiagram: string[];
  };
  planning: {
    milestones: Milestone[];
    sprintPlanning: Sprint[];
    learningPath: { topic: string; resource: string; hours: number }[];
    costEstimate: CostItem[];
    riskAnalysis: RiskItem[];
  };
  evaluation: {
    scores: ProjectScore;
    suggestions: string[];
  };
  analytics: {
    successData: { name: string; probability: number; risk: number }[];
    techComposition: { name: string; value: number; color: string }[];
    completionProgress: { sprint: string; Target: number; Completed: number }[];
    riskMeter: 'Low' | 'Medium' | 'High';
  };
}

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface WizardData {
  title: string;
  description: string;
  domain: string;
  difficulty: string;
  budget: string;
  timeline: string;
  teamSize: number;
  experienceLevel: string;
  deploymentPreference: string;
  projectType: string;
  features: string[];
  expectedUsers: string;
  expectedScale: string;
  constraints: string[];
  preferredTech: string[];
}

export type AIProvider = 'openai' | 'gemini';

interface ProjectContextType {
  projects: Project[];
  activeProject: Project | null;
  setActiveProject: (project: Project | null) => void;
  wizardStep: number;
  setWizardStep: (step: number) => void;
  wizardData: WizardData;
  setWizardData: React.Dispatch<React.SetStateAction<WizardData>>;
  resetWizard: () => void;
  createProjectFromWizard: () => Project;
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => Promise<void> | void;
  deleteProject: (projectId: string) => void;
  
  aiProvider: AIProvider;
  setAiProvider: (provider: AIProvider) => void;
  openAiApiKey: string;
  setOpenAiApiKey: (key: string) => void;
  openAiModel: string;
  setOpenAiModel: (model: string) => void;
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;
  geminiModel: string;
  setGeminiModel: (model: string) => void;
  deleteApiKey: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const generateAIProjectOutput = (data: WizardData): Project => {
  const id = `proj_${Math.random().toString(36).substring(2, 9)}`;
  const domains = [data.domain || 'Cloud SaaS', 'Scalable Microservices', 'AI/ML Integration'];

  // Custom tech stack logic based on inputs
  const isMobile = data.projectType.toLowerCase().includes('mobile');

  const recommendedStack: TechStackItem[] = [];
  
  // 1. Frontend recommendation
  let feName = 'React.js + Vite + Tailwind CSS';
  if (data.preferredTech.some(t => /react\s*native/i.test(t))) {
    feName = 'React Native + Expo';
  } else if (data.preferredTech.some(t => /next/i.test(t))) {
    feName = 'Next.js (App Router)';
  } else if (isMobile) {
    feName = 'React Native + Expo';
  } else {
    const found = data.preferredTech.find(t => /react|vue|angular|svelte|next/i.test(t));
    if (found) feName = found;
  }
  recommendedStack.push({
    category: 'Frontend',
    name: feName,
    reason: `Selected to build the user interface for ${data.title}, aligning with user preferences and optimizing mobile/web responsiveness.`
  });

  // 2. Backend recommendation
  let beName = 'Node.js + NestJS + TypeScript';
  if (data.preferredTech.some(t => /fastapi|python|django|flask/i.test(t)) || data.domain.toLowerCase().includes('ai') || data.domain.toLowerCase().includes('machine learning')) {
    beName = 'Python + FastAPI';
  } else if (data.preferredTech.some(t => /go|golang/i.test(t))) {
    beName = 'Go + Gin Gonic';
  } else {
    const found = data.preferredTech.find(t => /node|express|nest|koa|go|python|ruby/i.test(t));
    if (found) beName = found;
  }
  recommendedStack.push({
    category: 'Backend',
    name: beName,
    reason: `Handles robust request routing and business logic scaling in the ${data.domain} domain.`
  });

  // 3. Database recommendation
  let dbName = 'PostgreSQL + Prisma ORM';
  if (data.preferredTech.some(t => /mongo/i.test(t))) {
    dbName = 'MongoDB + Mongoose';
  } else if (data.preferredTech.some(t => /supabase/i.test(t))) {
    dbName = 'Supabase PostgreSQL';
  } else {
    const found = data.preferredTech.find(t => /postgres|mysql|sqlite|mongo|dynamo/i.test(t));
    if (found) dbName = found;
  }
  recommendedStack.push({
    category: 'Database',
    name: dbName,
    reason: `Manages database persistence for project metadata matching target budget ${data.budget}.`
  });

  // 4. Caching & Specialized Services
  if (data.difficulty === 'Hard' || data.difficulty === 'Expert' || data.teamSize > 2) {
    recommendedStack.push({
      category: 'Caching / Queue',
      name: 'Redis',
      reason: 'Handles background task worker queues and session state caching for high scale capability.'
    });
  }

  if (data.difficulty === 'Expert') {
    recommendedStack.push({
      category: 'Message Broker',
      name: 'Apache Kafka / RabbitMQ',
      reason: 'Enables event-driven asynchronous microservices communications at enterprise scale.'
    });
  }

  if (data.difficulty === 'Hard' || data.difficulty === 'Expert') {
    recommendedStack.push({
      category: 'State Management',
      name: 'Zustand + React Query',
      reason: 'Optimizes global UI states cache synchronization and async endpoints query data lifecycle.'
    });
  }
  
  if (data.domain.toLowerCase().includes('security') || data.domain.toLowerCase().includes('ai') || data.domain.toLowerCase().includes('cloud') || data.preferredTech.some(t => /openai|langchain/i.test(t))) {
    recommendedStack.push({
      category: 'AI / Security Service',
      name: data.domain.toLowerCase().includes('security') ? 'Vault + JWT Guard' : 'OpenAI API + LangChain Wrapper',
      reason: 'Enables custom pipeline functionality for the active workspace.'
    });
  }

  // Alternatives comparison
  const alternatives: TechAlternative[] = [];
  if (!beName.includes('Python')) {
    alternatives.push({
      category: 'Backend',
      name: 'Python + FastAPI',
      pros: ['Excellent data engineering and ML integrations', 'Fast asynchronous request execution', 'Automatic OpenAPI documentation'],
      cons: ['Requires strict architecture organization', 'No native dependency injection'],
      popularity: 88,
      learningCurve: 'Easy',
      scalability: 'High',
      compatibility: 'High',
      community: 'Vast'
    });
  } else {
    alternatives.push({
      category: 'Backend',
      name: 'Node.js + NestJS',
      pros: ['Perfect TypeScript type-safety sharing', 'Highly opinionated architectural design', 'Vast npm package ecosystem'],
      cons: ['Slightly higher performance overhead than Go/Rust', 'Steeper learning curve for OOP structures'],
      popularity: 91,
      learningCurve: 'Medium',
      scalability: 'High',
      compatibility: 'High',
      community: 'Strong'
    });
  }

  if (!dbName.includes('Mongo')) {
    alternatives.push({
      category: 'Database',
      name: 'MongoDB',
      pros: ['Flexible document schema', 'Simple JSON queries matching frontend representations', 'No migration compile-time checks needed'],
      cons: ['No default ACID transactions on standalone nodes', 'Not optimal for complex relational reports'],
      popularity: 85,
      learningCurve: 'Easy',
      scalability: 'High',
      compatibility: 'Medium',
      community: 'Vast'
    });
  } else {
    alternatives.push({
      category: 'Database',
      name: 'PostgreSQL + Prisma ORM',
      pros: ['Strict structural transaction safety', 'Powerful JOIN analytics queries performance', 'Prisma auto type-generation'],
      cons: ['Requires database migrations management', 'Slightly slower development iterations for changing fields'],
      popularity: 93,
      learningCurve: 'Medium',
      scalability: 'Extreme',
      compatibility: 'High',
      community: 'Vast'
    });
  }

  // Database design matching domain
  const isHighComplexity = data.difficulty === 'Hard' || data.difficulty === 'Expert';
  const isSimple = data.difficulty === 'Easy';

  let databaseDesign: DbTable[] = [
    {
      name: 'Users',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK' },
        { name: 'email', type: 'VARCHAR(255)', key: 'UK' },
        { name: 'password_hash', type: 'VARCHAR(512)' },
        { name: 'created_at', type: 'TIMESTAMP' },
      ]
    }
  ];

  const domainLower = data.domain.toLowerCase();
  if (domainLower.includes('health')) {
    if (isSimple) {
      databaseDesign.push({
        name: 'Patients',
        columns: [
          { name: 'id', type: 'UUID', key: 'PK' },
          { name: 'user_id', type: 'UUID', key: 'FK' },
          { name: 'full_name', type: 'VARCHAR(150)' }
        ]
      });
    } else {
      databaseDesign.push(
        {
          name: 'WearableDevices',
          columns: [
            { name: 'id', type: 'UUID', key: 'PK' },
            { name: 'patient_id', type: 'UUID', key: 'FK' },
            { name: 'device_type', type: 'VARCHAR(100)' },
            { name: 'last_sync', type: 'TIMESTAMP' }
          ]
        },
        {
          name: 'BiometricMetrics',
          columns: [
            { name: 'id', type: 'UUID', key: 'PK' },
            { name: 'device_id', type: 'UUID', key: 'FK' },
            { name: 'metric_value', type: 'DECIMAL' },
            { name: 'recorded_at', type: 'TIMESTAMP' }
          ]
        }
      );
      if (isHighComplexity) {
        databaseDesign.push(
          {
            name: 'ClinicalAlerts',
            columns: [
              { name: 'id', type: 'UUID', key: 'PK' },
              { name: 'metric_id', type: 'UUID', key: 'FK' },
              { name: 'severity_level', type: 'VARCHAR(20)' },
              { name: 'clinician_notes', type: 'TEXT' }
            ]
          },
          {
            name: 'ProviderAccessLogs',
            columns: [
              { name: 'id', type: 'UUID', key: 'PK' },
              { name: 'provider_id', type: 'UUID', key: 'FK' },
              { name: 'patient_id', type: 'UUID', key: 'FK' },
              { name: 'accessed_at', type: 'TIMESTAMP' }
            ]
          }
        );
      }
    }
  } else if (domainLower.includes('cyber') || domainLower.includes('security')) {
    if (isSimple) {
      databaseDesign.push({
        name: 'Scans',
        columns: [
          { name: 'id', type: 'UUID', key: 'PK' },
          { name: 'user_id', type: 'UUID', key: 'FK' },
          { name: 'target_url', type: 'VARCHAR(512)' }
        ]
      });
    } else {
      databaseDesign.push(
        {
          name: 'Repositories',
          columns: [
            { name: 'id', type: 'UUID', key: 'PK' },
            { name: 'owner_id', type: 'UUID', key: 'FK' },
            { name: 'repo_url', type: 'VARCHAR(512)' },
            { name: 'connected_at', type: 'TIMESTAMP' }
          ]
        },
        {
          name: 'Vulnerabilities',
          columns: [
            { name: 'id', type: 'UUID', key: 'PK' },
            { name: 'repo_id', type: 'UUID', key: 'FK' },
            { name: 'file_path', type: 'VARCHAR(255)' },
            { name: 'severity', type: 'VARCHAR(20)' },
            { name: 'details', type: 'TEXT' }
          ]
        }
      );
      if (isHighComplexity) {
        databaseDesign.push(
          {
            name: 'ScanRemediations',
            columns: [
              { name: 'id', type: 'UUID', key: 'PK' },
              { name: 'vulnerability_id', type: 'UUID', key: 'FK' },
              { name: 'suggested_fix', type: 'TEXT' },
              { name: 'applied_at', type: 'TIMESTAMP' }
            ]
          },
          {
            name: 'ComplianceReports',
            columns: [
              { name: 'id', type: 'UUID', key: 'PK' },
              { name: 'repo_id', type: 'UUID', key: 'FK' },
              { name: 'standard_type', type: 'VARCHAR(50)' },
              { name: 'score_percent', type: 'DECIMAL(5,2)' }
            ]
          }
        );
      }
    }
  } else if (domainLower.includes('finance') || domainLower.includes('fintech') || domainLower.includes('bank')) {
    if (isSimple) {
      databaseDesign.push({
        name: 'Accounts',
        columns: [
          { name: 'id', type: 'UUID', key: 'PK' },
          { name: 'user_id', type: 'UUID', key: 'FK' },
          { name: 'balance', type: 'DECIMAL(15,2)' }
        ]
      });
    } else {
      databaseDesign.push(
        {
          name: 'Accounts',
          columns: [
            { name: 'id', type: 'UUID', key: 'PK' },
            { name: 'user_id', type: 'UUID', key: 'FK' },
            { name: 'balance', type: 'DECIMAL(15,2)' },
            { name: 'currency', type: 'VARCHAR(3)' }
          ]
        },
        {
          name: 'Transactions',
          columns: [
            { name: 'id', type: 'UUID', key: 'PK' },
            { name: 'account_id', type: 'UUID', key: 'FK' },
            { name: 'amount', type: 'DECIMAL(15,2)' },
            { name: 'type', type: 'VARCHAR(10)' },
            { name: 'created_at', type: 'TIMESTAMP' }
          ]
        }
      );
      if (isHighComplexity) {
        databaseDesign.push(
          {
            name: 'DigitalCards',
            columns: [
              { name: 'id', type: 'UUID', key: 'PK' },
              { name: 'account_id', type: 'UUID', key: 'FK' },
              { name: 'card_number_masked', type: 'VARCHAR(19)' },
              { name: 'is_active', type: 'BOOLEAN' }
            ]
          },
          {
            name: 'TransactionAuditLogs',
            columns: [
              { name: 'id', type: 'UUID', key: 'PK' },
              { name: 'transaction_id', type: 'UUID', key: 'FK' },
              { name: 'verified_by_node_id', type: 'VARCHAR(100)' },
              { name: 'anomaly_score', type: 'DECIMAL(3,2)' }
            ]
          }
        );
      }
    }
  } else {
    if (isSimple) {
      databaseDesign.push({
        name: 'Workspaces',
        columns: [
          { name: 'id', type: 'UUID', key: 'PK' },
          { name: 'user_id', type: 'UUID', key: 'FK' },
          { name: 'title', type: 'VARCHAR(100)' }
        ]
      });
    } else {
      databaseDesign.push(
        {
          name: 'Workspaces',
          columns: [
            { name: 'id', type: 'UUID', key: 'PK' },
            { name: 'user_id', type: 'UUID', key: 'FK' },
            { name: 'title', type: 'VARCHAR(100)' },
            { name: 'settings', type: 'JSONB' }
          ]
        },
        {
          name: 'Features',
          columns: [
            { name: 'id', type: 'UUID', key: 'PK' },
            { name: 'workspace_id', type: 'UUID', key: 'FK' },
            { name: 'name', type: 'VARCHAR(100)' },
            { name: 'status', type: 'VARCHAR(20)' }
          ]
        }
      );
      if (isHighComplexity) {
        databaseDesign.push(
          {
            name: 'TeamAccessRules',
            columns: [
              { name: 'id', type: 'UUID', key: 'PK' },
              { name: 'workspace_id', type: 'UUID', key: 'FK' },
              { name: 'role', type: 'VARCHAR(50)' },
              { name: 'allowed_actions', type: 'VARCHAR(255)' }
            ]
          },
          {
            name: 'ActionAuditLogs',
            columns: [
              { name: 'id', type: 'UUID', key: 'PK' },
              { name: 'user_id', type: 'UUID', key: 'FK' },
              { name: 'action_type', type: 'VARCHAR(100)' },
              { name: 'timestamp', type: 'TIMESTAMP' }
            ]
          }
        );
      }
    }
  }

  // API Structure based on domain and level
  const apiStructure: ApiEndpoint[] = [
    { path: '/api/v1/auth/login', method: 'POST', desc: 'Validates credentials and generates bearer JWT session tokens.', request: '{ email, password }', response: '{ accessToken, user }' }
  ];

  if (!isSimple) {
    apiStructure.push(
      { path: '/api/v1/profile', method: 'GET', desc: 'Fetches authenticated developer settings.' }
    );
  }

  if (domainLower.includes('health')) {
    if (isSimple) {
      apiStructure.push(
        { path: '/api/v1/patients/view', method: 'GET', desc: 'Queries simple patient list records.', response: '[{ id, name }]' }
      );
    } else {
      apiStructure.push(
        { path: '/api/v1/telemetry/device', method: 'POST', desc: 'Ingests patient metrics payload.', request: '{ deviceId, heartRate, oxygenLevel }', response: '{ success: true }' },
        { path: '/api/v1/alerts/biometric', method: 'GET', desc: 'Queries trigger notifications warnings list.', response: '[{ id, type, message }]' }
      );
      if (isHighComplexity) {
        apiStructure.push(
          { path: '/api/v1/clinician/remediations', method: 'POST', desc: 'Authorizes medical instructions release.', request: '{ alertId, clinicalAdvice }', response: '{ remediationId, status: "sent" }' },
          { path: '/api/v1/audit/phi-access', method: 'GET', desc: 'Extracts compliance ledger files.', response: '[{ providerId, accessedAt }]' }
        );
      }
    }
  } else if (domainLower.includes('cyber') || domainLower.includes('security')) {
    if (isSimple) {
      apiStructure.push(
        { path: '/api/v1/scans/run', method: 'POST', desc: 'Triggers target vulnerability scan.', request: '{ targetUrl }', response: '{ scanId }' }
      );
    } else {
      apiStructure.push(
        { path: '/api/v1/repos/scan', method: 'POST', desc: 'Triggers AST vulnerability analysis pipeline.', request: '{ repoId, branch }', response: '{ scanId, status: "queued" }' },
        { path: '/api/v1/vulnerabilities', method: 'GET', desc: 'Fetches code security logs.', response: '[{ severity, filePath, details }]' }
      );
      if (isHighComplexity) {
        apiStructure.push(
          { path: '/api/v1/security/patch-pr', method: 'POST', desc: 'Auto-submits PR with patched recommendations.', request: '{ vulnerabilityId }', response: '{ prUrl, status: "opened" }' },
          { path: '/api/v1/reports/compliance-audit', method: 'GET', desc: 'Generates ISO27001 compliance audit JSON.', response: '{ passedRulesCount, reportUrl }' }
        );
      }
    }
  } else if (domainLower.includes('finance') || domainLower.includes('fintech') || domainLower.includes('bank')) {
    if (isSimple) {
      apiStructure.push(
        { path: '/api/v1/accounts/balance', method: 'GET', desc: 'Queries active wallet current balance.', response: '{ balance }' }
      );
    } else {
      apiStructure.push(
        { path: '/api/v1/accounts/transact', method: 'POST', desc: 'Processes ledger payment movements.', request: '{ senderAccountId, receiverAccountId, amount }', response: '{ transactionId, status: "completed" }' },
        { path: '/api/v1/ledger/history', method: 'GET', desc: 'Queries balance audit history.', response: '[{ amount, type, date }]' }
      );
      if (isHighComplexity) {
        apiStructure.push(
          { path: '/api/v1/digital-cards/create', method: 'POST', desc: 'Generates virtual single-use cards.', request: '{ accountId, limit }', response: '{ cardToken }' },
          { path: '/api/v1/admin/risk-audit', method: 'POST', desc: 'Flag suspicious transactions via machine learning score.', request: '{ transactionId }', response: '{ isFlagged, riskScore }' }
        );
      }
    }
  } else {
    if (isSimple) {
      apiStructure.push(
        { path: '/api/v1/workspaces/view', method: 'GET', desc: 'Fetches workspaces layout summary.' }
      );
    } else {
      apiStructure.push(
        { path: '/api/v1/workspaces', method: 'POST', desc: 'Registers a new workspace repository card.', request: '{ title, description }', response: '{ workspaceId, title }' },
        { path: '/api/v1/features/toggle', method: 'PUT', desc: 'Modifies workspace configuration toggles.', request: '{ featureId, active }', response: '{ success: true }' }
      );
      if (isHighComplexity) {
        apiStructure.push(
          { path: '/api/v1/workspaces/rules', method: 'POST', desc: 'Configures granular RBAC rules.', request: '{ workspaceId, role, actions }', response: '{ ruleId }' },
          { path: '/api/v1/workspaces/activities', method: 'GET', desc: 'Returns platform-wide security audit logs.', response: '[{ userId, actionType, timestamp }]' }
        );
      }
    }
  }

  const projSlug = data.title.toLowerCase().replace(/\s+/g, '-');
  
  // Custom file naming based on domain/title
  let keyComponent = 'dashboard-view.tsx';
  let keyService = 'api-broker.service.ts';
  let keyModel = 'workspace.model.ts';
  let keyConfig = 'global-config.json';
  
  if (domainLower.includes('health')) {
    keyComponent = 'patient-telemetry-grid.tsx';
    keyService = 'phi-decryption.service.ts';
    keyModel = 'biometric-metrics.model.ts';
    keyConfig = 'hipaa-security-config.json';
  } else if (domainLower.includes('cyber') || domainLower.includes('security')) {
    keyComponent = 'vulnerability-map.tsx';
    keyService = 'sandbox-scanner.service.ts';
    keyModel = 'threat-log.model.ts';
    keyConfig = 'ast-rules-config.json';
  } else if (domainLower.includes('finance') || domainLower.includes('fintech') || domainLower.includes('bank')) {
    keyComponent = 'ledger-balance-card.tsx';
    keyService = 'transaction-ledger.service.ts';
    keyModel = 'double-entry-transaction.model.ts';
    keyConfig = 'pci-dss-gateway-config.json';
  } else if (domainLower.includes('commerce') || domainLower.includes('shop')) {
    keyComponent = 'checkout-form.tsx';
    keyService = 'stripe-payment.service.ts';
    keyModel = 'order-cart.model.ts';
    keyConfig = 'stripe-keys-config.json';
  } else if (domainLower.includes('ai') || domainLower.includes('machine')) {
    keyComponent = 'prompt-playground.tsx';
    keyService = 'llm-tokenizer.service.ts';
    keyModel = 'vector-embedding.model.ts';
    keyConfig = 'openai-quota-config.json';
  } else if (domainLower.includes('tool') || domainLower.includes('dev')) {
    keyComponent = 'git-webhook-listener.tsx';
    keyService = 'docker-compiler.service.ts';
    keyModel = 'ci-build.model.ts';
    keyConfig = 'pnpm-workspace-config.json';
  }

  let folderStructure = '';
  if (isSimple) {
    folderStructure = `
${projSlug}/
├── src/
│   ├── components/
│   │   └── ${keyComponent}
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── README.md
    `.trim();
  } else if (isHighComplexity) {
    folderStructure = `
${projSlug}/
├── services/
│   ├── gateway/
│   │   ├── config/
│   │   │   └── ${keyConfig}
│   │   └── main.ts (Reverse proxy auth router)
│   ├── core-api/
│   │   ├── controllers/
│   │   │   └── ${projSlug}-controller.ts
│   │   └── main.ts (Express/Nest core application)
│   └── worker-service/
│       ├── services/
│       │   └── ${keyService}
│       └── consumer.ts (Kafka/RabbitMQ event handler)
├── packages/
│   ├── database-client/
│   │   ├── models/
│   │   │   └── ${keyModel}
│   │   └── schema.prisma
│   └── common-dto/
│       └── types.ts
├── web-client/ (Next.js Application)
│   ├── src/
│   │   ├── app/
│   │   │   └── page.tsx
│   │   └── components/
│   │       └── ${keyComponent}
│   └── package.json
├── deployment/
│   ├── docker/
│   │   └── Dockerfile.dev
│   └── kubernetes/
│       └── deployment.yaml
├── docker-compose.yml
├── pnpm-workspace.yaml
└── README.md
    `.trim();
  } else {
    folderStructure = `
${projSlug}/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── ${keyConfig}
│   │   ├── controllers/
│   │   │   └── ${projSlug}.controller.ts
│   │   ├── models/
│   │   │   └── ${keyModel}
│   │   ├── main.${beName.includes('Python') ? 'py' : 'ts'}
│   │   └── app.${beName.includes('Python') ? 'py' : 'module.ts'}
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ${keyComponent}
│   │   ├── context/
│   │   │   └── ${projSlug}-context.tsx
│   │   ├── pages/
│   │   └── main.tsx
│   └── package.json
├── docker-compose.yml
└── README.md
    `.trim();
  }

  // Planning Milestones based on timeline
  const milestones: Milestone[] = [
    { id: 1, name: 'System Scaffolding & DB setup', duration: 'Week 1', status: 'completed' },
    { id: 2, name: 'Core REST APIs Contracts', duration: 'Weeks 2-3', status: 'in_progress' }
  ];

  if (data.timeline.includes('1') || data.timeline.toLowerCase().includes('month')) {
    milestones.push(
      { id: 3, name: 'Feature Integrations & Testing', duration: 'Week 3', status: 'pending' },
      { id: 4, name: 'Production Auditing & Deployments', duration: 'Week 4', status: 'pending' }
    );
  } else {
    milestones.push(
      { id: 3, name: 'AI Studio Prompt console integration', duration: 'Weeks 4-5', status: 'pending' },
      { id: 4, name: 'Dashboard Analytics & Testing Integrations', duration: 'Weeks 6-7', status: 'pending' },
      { id: 5, name: 'System Deployment & End-To-End Auditing', duration: 'Week 8', status: 'pending' }
    );
  }

  const sprintPlanning = [
    {
      sprint: 'Sprint 1 (Weeks 1-2): Foundation setup',
      goals: ['Dockerize dev environment configurations', 'Define DB scheme migrations mapping'],
      tasks: ['Scaffold repository folders structure', 'Write Prisma models / Schema models', 'JWT sessions middleware auth']
    },
    {
      sprint: 'Sprint 2 (Weeks 3-4): Feature integration',
      goals: ['Deploy API logic services', 'Create web client pages components layout'],
      tasks: ['Implement backend controllers handlers', 'Add state hooks listeners', 'Test queries performance bottlenecks']
    }
  ];

  // Learning Path matching the stack
  const learningPath = [
    { topic: `${feName.split(' ')[0]} Component Design`, resource: `Official ${feName.split(' ')[0]} docs website`, hours: 8 },
    { topic: `${beName.split(' ')[0]} Routing Architecture`, resource: `Introductory guide to ${beName.split(' ')[0]} microservices`, hours: 10 },
    { topic: `${dbName.split(' ')[0]} Schema Design`, resource: `Optimizing databases indices and queries`, hours: 6 }
  ];

  // Estimated cloud costs matching budget / scale
  const budgetVal = parseFloat(data.budget.replace(/[^0-9.]/g, '')) || 5000;
  const isLargeScale = data.expectedScale === 'High Scale' || data.expectedScale === 'Enterprise';
  const baseCost = isLargeScale ? 120 : 25;
  const costEstimate = [
    { category: 'Compute Cloud', cost: `$${(baseCost * 0.4).toFixed(0)} / Month`, details: `VPS servers running ${data.deploymentPreference}.` },
    { category: 'Data Persistence', cost: `$${(baseCost * 0.35).toFixed(0)} / Month`, details: `Managed database matching ${dbName.split(' ')[0]} specifications.` },
    { category: 'AI Inference APIs', cost: `$${data.domain.toLowerCase().includes('ai') ? 45 : 10} / Month`, details: 'OpenAI tokenizer consumption quota.' },
    { category: 'Network Traffic / CDN', cost: `$${(baseCost * 0.25).toFixed(0)} / Month`, details: 'Edge routing caching.' }
  ];

  // Risk mitigation matching complexity
  const riskAnalysis: RiskItem[] = [
    { risk: 'Database query delays', impact: data.expectedScale.includes('High') ? 'High' : 'Medium', mitigation: 'Build database index tables on foreign key fields.' },
    { risk: 'API throttling latency', impact: 'Medium', mitigation: 'Limit rate endpoints and include local cache stores.' }
  ];

  const overall = Math.round((data.experienceLevel === 'Senior' ? 95 : data.experienceLevel === 'Intermediate' ? 84 : 72) * 0.5 + (isLargeScale ? 92 : 82) * 0.5);
  const scores: ProjectScore = {
    overall,
    resume: Math.round(overall * 1.05 > 100 ? 100 : overall * 1.05),
    placement: Math.round(overall * 0.98),
    complexity: data.difficulty === 'Expert' ? 95 : data.difficulty === 'Hard' ? 85 : 70,
    innovation: budgetVal > 10000 ? 90 : 80,
    scalability: isLargeScale ? 94 : 78,
    maintainability: 85
  };

  // Analytics structures customization
  let successData = [];
  if (data.difficulty === 'Easy') {
    successData = [
      { name: 'Sprint 1', probability: 80, risk: 10 },
      { name: 'Sprint 2', probability: 85, risk: 8 },
      { name: 'Sprint 3', probability: 92, risk: 5 },
      { name: 'Sprint 4', probability: 96, risk: 3 },
      { name: 'Sprint 5', probability: 98, risk: 1 },
    ];
  } else if (data.difficulty === 'Hard') {
    successData = [
      { name: 'Sprint 1', probability: 55, risk: 32 },
      { name: 'Sprint 2', probability: 65, risk: 25 },
      { name: 'Sprint 3', probability: 74, risk: 18 },
      { name: 'Sprint 4', probability: 82, risk: 12 },
      { name: 'Sprint 5', probability: 88, risk: 6 },
    ];
  } else if (data.difficulty === 'Expert') {
    successData = [
      { name: 'Sprint 1', probability: 42, risk: 48 },
      { name: 'Sprint 2', probability: 55, risk: 38 },
      { name: 'Sprint 3', probability: 68, risk: 28 },
      { name: 'Sprint 4', probability: 75, risk: 18 },
      { name: 'Sprint 5', probability: 82, risk: 9 },
    ];
  } else {
    // Intermediate
    successData = [
      { name: 'Sprint 1', probability: 68, risk: 20 },
      { name: 'Sprint 2', probability: 76, risk: 15 },
      { name: 'Sprint 3', probability: 84, risk: 10 },
      { name: 'Sprint 4', probability: 89, risk: 6 },
      { name: 'Sprint 5', probability: 93, risk: 3 },
    ];
  }

  // Composition pie chart values based on difficulty
  let fePercent = 40;
  let bePercent = 30;
  let dbPercent = 30;
  
  if (isSimple) {
    fePercent = 60;
    bePercent = 30;
    dbPercent = 10;
  } else if (isHighComplexity) {
    fePercent = 30;
    bePercent = 40;
    dbPercent = 20;
  }
  
  const techComposition = [
    { name: 'Frontend (' + feName.split('+')[0].trim() + ')', value: fePercent, color: '#06b6d4' },
    { name: 'Backend (' + beName.split('+')[0].trim() + ')', value: bePercent, color: '#3b82f6' },
    { name: 'Database (' + dbName.split('+')[0].trim() + ')', value: dbPercent, color: '#a855f7' },
  ];
  if (recommendedStack.length > 3 && isHighComplexity) {
    techComposition.push({ name: recommendedStack[3].name, value: 10, color: '#eab308' });
  }

  let completionProgress = [];
  if (data.difficulty === 'Expert') {
    completionProgress = [
      { sprint: 'Sprint 1', Target: 100, Completed: 80 },
      { sprint: 'Sprint 2', Target: 100, Completed: 60 },
      { sprint: 'Sprint 3', Target: 100, Completed: 0 },
      { sprint: 'Sprint 4', Target: 100, Completed: 0 },
    ];
  } else if (data.difficulty === 'Hard') {
    completionProgress = [
      { sprint: 'Sprint 1', Target: 100, Completed: 90 },
      { sprint: 'Sprint 2', Target: 100, Completed: 75 },
      { sprint: 'Sprint 3', Target: 100, Completed: 0 },
      { sprint: 'Sprint 4', Target: 100, Completed: 0 },
    ];
  } else if (data.difficulty === 'Easy') {
    completionProgress = [
      { sprint: 'Sprint 1', Target: 100, Completed: 100 },
      { sprint: 'Sprint 2', Target: 100, Completed: 100 },
      { sprint: 'Sprint 3', Target: 100, Completed: 50 },
      { sprint: 'Sprint 4', Target: 100, Completed: 0 },
    ];
  } else {
    // Intermediate
    completionProgress = [
      { sprint: 'Sprint 1', Target: 100, Completed: 100 },
      { sprint: 'Sprint 2', Target: 100, Completed: 85 },
      { sprint: 'Sprint 3', Target: 100, Completed: 15 },
      { sprint: 'Sprint 4', Target: 100, Completed: 0 },
    ];
  }

  let riskMeter: 'Low' | 'Medium' | 'High' = 'Medium';
  if (data.difficulty === 'Expert' && budgetVal < 5000) {
    riskMeter = 'High';
  } else if (data.difficulty === 'Easy') {
    riskMeter = 'Low';
  }

  return {
    id,
    ...data,
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    analysis: {
      summary: `ProjectIQ analyzed "${data.title}" in the ${data.domain} domain. The platform detected high compatibility with modern cloud native architecture using ${feName} for frontend interactions, paired with ${beName} on the backend. We predict a high likelihood of implementation success with estimated confidence of 94%.`,
      confidence: 94,
      detectedDomains: domains,
      keywords: [data.domain, feName.split(' ')[0], beName.split(' ')[0], 'Scalable', 'Microservices', 'Prisma ORM'],
      suggestions: [
        'Implement OAuth2 authentication early to avoid later migrations.',
        'Use horizontal scaling configurations for the server instances.',
        'Integrate structured logging from day one.'
      ]
    },
    recommendation: {
      recommendedStack,
      alternatives,
      whySelected: `We selected this stack because of ${data.experienceLevel} team expertise, preference for ${data.deploymentPreference} deployment, and a estimated timeline of ${data.timeline}. Using TypeScript end-to-end ensures type safety and rapid component assembly, reducing developer friction significantly.`
    },
    architecture: {
      folderStructure,
      databaseDesign,
      apiStructure,
      deploymentDiagram: [
        'DNS Route (Cloudflare) -> CDN Static Assets',
        `API Requests -> ECS Containers on ${data.deploymentPreference}`,
        `Storage node -> Managed Database (${dbName.split(' ')[0]})`
      ],
      workflowDiagram: [
        'User initiates action on UI client',
        'Auth sessions header token validated at API routers',
        `State mutation processed in database layer using ${dbName.split('+')[0].trim()}`
      ]
    },
    planning: {
      milestones,
      sprintPlanning,
      learningPath,
      costEstimate,
      riskAnalysis
    },
    evaluation: {
      scores,
      suggestions: [
        'Add End-To-End testing using Playwright to improve placement/resume score.',
        'Use Redis caching layers to boost complexity rating.',
        'Integrate structured logging to ensure easy debug workflows.'
      ]
    },
    analytics: {
      successData,
      techComposition,
      completionProgress,
      riskMeter
    }
  };
};

const initialProjects: Project[] = [
  generateAIProjectOutput({
    title: 'SecurlyAI',
    description: 'An AI-powered automated code scanning and security vulnerability remediation platform that scans Git repositories, finds bugs, and auto-submits pull requests to fix issues.',
    domain: 'Cybersecurity',
    difficulty: 'Expert',
    budget: '$15,000',
    timeline: '3 Months',
    teamSize: 3,
    experienceLevel: 'Senior',
    deploymentPreference: 'AWS ECS Fargate',
    projectType: 'Web App',
    features: ['GitHub Integration API', 'RUST AST scanning engine', 'AI Remediation Generator', 'Vulnerability Map dashboard', 'Slack notifications hook'],
    expectedUsers: '10,000+ developers',
    expectedScale: 'High Scale',
    constraints: ['Scan must complete in under 5 minutes', 'RUST parser integration', 'Strict database encryption at rest'],
    preferredTech: ['TypeScript', 'Rust', 'PostgreSQL', 'Docker', 'OpenAI API']
  }),
  generateAIProjectOutput({
    title: 'HealthSync Dashboard',
    description: 'A responsive real-time clinical dashboard connecting patient wearable devices with hospital databases to predict heart irregularities using microservices.',
    domain: 'Healthcare SaaS',
    difficulty: 'Hard',
    budget: '$8,000',
    timeline: '2 Months',
    teamSize: 2,
    experienceLevel: 'Intermediate',
    deploymentPreference: 'Vercel + Supabase',
    projectType: 'Web Web-App',
    features: ['FHIR data standards ingestion', 'Wearable telemetry feed', 'Anomaly Alert engine', 'Hospital Staff patient-grid', 'Doctor appointment sync'],
    expectedUsers: '500+ active doctors',
    expectedScale: 'Moderate Scale',
    constraints: ['HIPAA compliant cloud storage', 'Under 2-second data latency'],
    preferredTech: ['React', 'NextJS', 'Supabase PostgreSQL', 'Tailwind', 'Go-lang']
  })
];

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeProject, setActiveProject] = useState<Project | null>(initialProjects[0]);
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { sender: 'ai', text: 'Welcome to ProjectIQ Workspace Assistant! How can I help you refine your active project architecture or plan?', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);

  const [wizardData, setWizardData] = useState<WizardData>({
    title: '',
    description: '',
    domain: 'Fintech',
    difficulty: 'Intermediate',
    budget: '$5,000',
    timeline: '2 Months',
    teamSize: 2,
    experienceLevel: 'Intermediate',
    deploymentPreference: 'Vercel / Next.js',
    projectType: 'Web Application',
    features: [],
    expectedUsers: '1,000 - 5,000 users',
    expectedScale: 'Moderate Scale',
    constraints: [],
    preferredTech: []
  });

  const resetWizard = () => {
    setWizardStep(1);
    setWizardData({
      title: '',
      description: '',
      domain: 'Fintech',
      difficulty: 'Intermediate',
      budget: '$5,000',
      timeline: '2 Months',
      teamSize: 2,
      experienceLevel: 'Intermediate',
      deploymentPreference: 'Vercel / Next.js',
      projectType: 'Web Application',
      features: [],
      expectedUsers: '1,000 - 5,000 users',
      expectedScale: 'Moderate Scale',
      constraints: [],
      preferredTech: []
    });
  };

  const enrichWizardData = (data: WizardData): WizardData => {
    const title = data.title;
    const desc = data.description;
    const textToScan = `${title} ${desc}`.toLowerCase();
    
    // 1. Infer Domain
    let domain = 'Fintech';
    if (textToScan.includes('health') || textToScan.includes('medical') || textToScan.includes('clinical') || textToScan.includes('patient') || textToScan.includes('doctor') || textToScan.includes('wearable') || textToScan.includes('fitness') || textToScan.includes('heart')) {
      domain = 'Healthcare SaaS';
    } else if (textToScan.includes('security') || textToScan.includes('cyber') || textToScan.includes('vulnerability') || textToScan.includes('hack') || textToScan.includes('auth') || textToScan.includes('scan') || textToScan.includes('encrypt') || textToScan.includes('firewall') || textToScan.includes('guard')) {
      domain = 'Cybersecurity';
    } else if (textToScan.includes('shop') || textToScan.includes('commerce') || textToScan.includes('store') || textToScan.includes('buy') || textToScan.includes('cart') || textToScan.includes('checkout') || textToScan.includes('retail') || textToScan.includes('stripe')) {
      domain = 'E-Commerce';
    } else if (textToScan.includes('tool') || textToScan.includes('dev') || textToScan.includes('compiler') || textToScan.includes('git') || textToScan.includes('deploy') || textToScan.includes('monitor') || textToScan.includes('analytics') || textToScan.includes('log') || textToScan.includes('cli')) {
      domain = 'Developer Tools';
    } else if (textToScan.includes('ai') || textToScan.includes('ml') || textToScan.includes('machine learning') || textToScan.includes('gpt') || textToScan.includes('nlp') || textToScan.includes('llm') || textToScan.includes('model') || textToScan.includes('predict') || textToScan.includes('openai') || textToScan.includes('deepseek') || textToScan.includes('claude')) {
      domain = 'AI / Machine Learning';
    } else {
      domain = 'SaaS Cloud Platform';
    }

    // 2. Keep selected Difficulty
    const difficulty = data.difficulty || 'Intermediate';

    // 3. Infer Budget
    const calculatedBudget = data.teamSize * 5000;
    const budget = `$${calculatedBudget.toLocaleString()}`;

    // 4. Infer Timeline
    let timeline = '2 Months';
    if (data.teamSize === 1) {
      timeline = '1 Month';
    } else if (data.teamSize === 2) {
      timeline = '2 Months';
    } else if (data.teamSize === 3 || data.teamSize === 4) {
      timeline = '3 Months';
    } else {
      timeline = '6 Months';
    }

    // 5. Infer Experience Level
    let experienceLevel = 'Intermediate';
    if (data.teamSize === 1) {
      experienceLevel = 'Junior';
    } else if (data.teamSize === 2) {
      experienceLevel = 'Intermediate';
    } else {
      experienceLevel = 'Senior';
    }

    // 6. Infer Deployment Preference
    let deploymentPreference = 'Vercel / Supabase';
    if (data.teamSize === 3) {
      deploymentPreference = 'Google Cloud Run';
    } else if (data.teamSize >= 4) {
      deploymentPreference = 'AWS ECS Fargate';
    }
    if ((domain === 'Cybersecurity' || domain === 'Developer Tools') && data.teamSize >= 3) {
      deploymentPreference = 'Docker self-hosted';
    }

    // 7. Infer Project Type
    let projectType = 'Web Application';
    if (textToScan.includes('mobile') || textToScan.includes('ios') || textToScan.includes('android') || textToScan.includes('app')) {
      projectType = 'Mobile App';
    } else if (textToScan.includes('extension') || textToScan.includes('chrome') || textToScan.includes('firefox') || textToScan.includes('browser')) {
      projectType = 'Browser Extension';
    } else if (textToScan.includes('cli') || textToScan.includes('command line') || textToScan.includes('utility') || textToScan.includes('script')) {
      projectType = 'CLI utility';
    }

    // 8. Infer Features
    let features: string[] = [];
    if (domain === 'Fintech') {
      features = ['Secure Payment Gateway API', 'Multi-currency Wallet Ledger', 'Real-time Transaction Auditing', 'Interactive Analytics Dashboard', 'Automated Frauds Detection'];
    } else if (domain === 'Healthcare SaaS') {
      features = ['HIPAA Compliant Data Store', 'Patient Health Record Ingestion', 'Realtime Wearable Telemetry Feed', 'Doctor-Patient Telehealth Portal', 'Clinical Anomalies Alerting'];
    } else if (domain === 'Cybersecurity') {
      features = ['Automated Vulnerability Scan Pipeline', 'Static Code Analysis Engine', 'Encrypted Database Storage', 'Slack/Discord Remediations Hook', 'Compliance Auditing Logs'];
    } else if (domain === 'E-Commerce') {
      features = ['Dynamic Product Catalog Grid', 'Stripe Checkout Integration', 'Order Management Dashboard', 'Realtime Inventory Sync', 'Customer Reviews System'];
    } else if (domain === 'Developer Tools') {
      features = ['Git Integration OAuth Gateway', 'System Metrics Performance Board', 'Dockerized Sandboxed Runner', 'REST API Endpoint Contracts', 'Developer Activity Timeline'];
    } else if (domain === 'AI / Machine Learning') {
      features = ['LLM Inference Wrapper API', 'Structured RAG Vector Database', 'User Feedback Reinforcement Loop', 'Interactive Prompt Console', 'Token Utilization Monitor'];
    } else {
      features = ['User Authentication OAuth2', 'Responsive Client Dashboard', 'Database Relational Schema', 'Background Worker Queue', 'Email Notification Hooks'];
    }

    // 9. Infer Expected Users
    let expectedUsers = '1,000 - 5,000 users';
    if (data.teamSize === 1) {
      expectedUsers = '500+ active users';
    } else if (data.teamSize === 2) {
      expectedUsers = '2,500+ active users';
    } else if (data.teamSize === 3 || data.teamSize === 4) {
      expectedUsers = '10,000+ active users';
    } else {
      expectedUsers = '100,000+ active users';
    }

    // 10. Infer Expected Scale
    let expectedScale = 'Moderate Scale';
    if (data.teamSize === 1) {
      expectedScale = 'Low Scale';
    } else if (data.teamSize === 2) {
      expectedScale = 'Moderate Scale';
    } else if (data.teamSize === 3 || data.teamSize === 4) {
      expectedScale = 'High Scale';
    } else {
      expectedScale = 'Enterprise';
    }

    // 11. Infer Constraints
    let constraints: string[] = [];
    if (domain === 'Fintech') {
      constraints = ['PCI-DSS compliance regulations', 'Under 1-second ledger latency', 'Strict double-entry database consistency'];
    } else if (domain === 'Healthcare SaaS') {
      constraints = ['HIPAA compliance security', 'Under 2-second data latency', 'HL7/FHIR health data standards compatibility'];
    } else if (domain === 'Cybersecurity') {
      constraints = ['Strict sandboxing for scans', 'Under 5-minute repository audit completion', 'Encryption-at-rest for threat database'];
    } else if (domain === 'E-Commerce') {
      constraints = ['Zero cart checkout friction', 'Under 500ms catalog search response', 'Inventory consistency under high load concurrency'];
    } else if (domain === 'Developer Tools') {
      constraints = ['OAuth secure Git repository scopes', 'Lightweight docker memory limits', 'Webhook rate limit handling'];
    } else if (domain === 'AI / Machine Learning') {
      constraints = ['Under 3-second LLM streaming output latency', 'Optimized semantic search queries', 'Strict token usage budget controls'];
    } else {
      constraints = ['Under 2-second API response time', 'Fully mobile-responsive web layout', 'Clean TypeScript compiler strict mode'];
    }

    // 12. Infer Preferred Technologies
    const techKeywords = [
      { key: 'react', name: 'React' },
      { key: 'next', name: 'Next.js' },
      { key: 'vite', name: 'Vite' },
      { key: 'vue', name: 'Vue' },
      { key: 'angular', name: 'Angular' },
      { key: 'svelte', name: 'Svelte' },
      { key: 'node', name: 'Node.js' },
      { key: 'express', name: 'Express' },
      { key: 'nest', name: 'NestJS' },
      { key: 'fastapi', name: 'FastAPI' },
      { key: 'django', name: 'Django' },
      { key: 'flask', name: 'Flask' },
      { key: 'python', name: 'Python' },
      { key: 'go', name: 'Go' },
      { key: 'golang', name: 'Go' },
      { key: 'rust', name: 'Rust' },
      { key: 'postgres', name: 'PostgreSQL' },
      { key: 'mysql', name: 'MySQL' },
      { key: 'sqlite', name: 'SQLite' },
      { key: 'mongo', name: 'MongoDB' },
      { key: 'supabase', name: 'Supabase' },
      { key: 'prisma', name: 'Prisma' },
      { key: 'docker', name: 'Docker' },
      { key: 'kubernetes', name: 'Kubernetes' },
      { key: 'aws', name: 'AWS' },
      { key: 'vercel', name: 'Vercel' },
      { key: 'tailwind', name: 'Tailwind' },
      { key: 'redis', name: 'Redis' },
      { key: 'openai', name: 'OpenAI API' }
    ];

    let preferredTech: string[] = [];
    techKeywords.forEach(tk => {
      if (textToScan.includes(tk.key)) {
        if (!preferredTech.includes(tk.name)) {
          preferredTech.push(tk.name);
        }
      }
    });

    if (preferredTech.length === 0) {
      if (domain === 'Fintech') {
        preferredTech = ['React', 'NestJS', 'PostgreSQL', 'Prisma', 'Redis'];
      } else if (domain === 'Healthcare SaaS') {
        preferredTech = ['Next.js', 'Node.js', 'PostgreSQL', 'Supabase', 'Tailwind'];
      } else if (domain === 'Cybersecurity') {
        preferredTech = ['React', 'FastAPI', 'Rust', 'PostgreSQL', 'Docker'];
      } else if (domain === 'E-Commerce') {
        preferredTech = ['Next.js', 'Node.js', 'MongoDB', 'Stripe', 'Tailwind'];
      } else if (domain === 'Developer Tools') {
        preferredTech = ['Vite', 'React', 'Go', 'Docker', 'PostgreSQL', 'Redis'];
      } else if (domain === 'AI / Machine Learning') {
        preferredTech = ['React', 'FastAPI', 'Python', 'OpenAI API', 'VectorDB'];
      } else {
        preferredTech = ['React', 'Node.js', 'PostgreSQL', 'Tailwind', 'Prisma'];
      }
    }

    return {
      ...data,
      domain,
      difficulty,
      budget,
      timeline,
      experienceLevel,
      deploymentPreference,
      projectType,
      features,
      expectedUsers,
      expectedScale,
      constraints,
      preferredTech
    };
  };

  const fetchMLPredictions = async (project: Project) => {
    try {
      const budgetNum = parseFloat(project.budget.replace(/[^0-9.]/g, '')) || 5000;
      
      let mlSuccessProb = 0.82;
      let mlComplexityScore = 65;
      let mlTimelineWeeks = 8;
      let mlMonthlyCost = 45;
      let mlResumeScore = 85;

      try {
        // Try Node.js Backend Gateway Orchestrator first
        const orchestratorRes = await axios.post('http://localhost:5000/api/v1/analyze', {
          title: project.title,
          description: project.description,
          features: project.features,
          projectType: project.projectType || 'Technical',
          domain: project.domain,
          budget: budgetNum,
          timeline: project.timeline,
          teamSize: project.teamSize,
          experienceLevel: project.experienceLevel,
          expectedScale: project.expectedScale,
          preferredTechnologies: project.preferredTech,
          constraints: project.constraints,
          deploymentPreference: project.deploymentPreference
        });

        if (orchestratorRes.data.success && orchestratorRes.data.data.mlPredictions) {
          const preds = orchestratorRes.data.data.mlPredictions;
          mlSuccessProb = preds.successProbability;
          mlComplexityScore = preds.complexityScore;
          mlTimelineWeeks = preds.timelineWeeks;
          mlMonthlyCost = preds.estimatedMonthlyCost;
          if (orchestratorRes.data.data.evaluation) {
            mlResumeScore = orchestratorRes.data.data.evaluation.resumeImpactScore;
          }
        }
      } catch (nodeErr) {
        // Fallback to Python ML service directly if Node.js is offline
        try {
          const [succRes, compRes, timeRes, costRes, resRes] = await Promise.all([
            axios.post('http://localhost:8000/api/v1/predict/success', {
              title: project.title,
              description: project.description,
              domain: project.domain,
              difficulty: project.difficulty,
              experience: project.experienceLevel,
              budget: budgetNum,
              team_size: project.teamSize
            }),
            axios.post('http://localhost:8000/api/v1/predict/complexity', {
              title: project.title,
              description: project.description,
              domain: project.domain,
              difficulty: project.difficulty
            }),
            axios.post('http://localhost:8000/api/v1/predict/timeline', {
              title: project.title,
              description: project.description,
              domain: project.domain,
              difficulty: project.difficulty,
              budget: budgetNum,
              team_size: project.teamSize
            }),
            axios.post('http://localhost:8000/api/v1/predict/cost', {
              budget: budgetNum,
              team_size: project.teamSize,
              domain: project.domain,
              difficulty: project.difficulty
            }),
            axios.post('http://localhost:8000/api/v1/predict/resume', {
              description: project.description,
              resume_text: "React Next.js TypeScript Node.js Express Python FastAPI PostgreSQL Supabase Docker Kubernetes AWS Git Webhooks",
              experience: project.experienceLevel
            })
          ]);
          mlSuccessProb = succRes.data.success_probability;
          mlComplexityScore = compRes.data.complexity_score;
          mlTimelineWeeks = timeRes.data.timeline_weeks;
          mlMonthlyCost = costRes.data.monthly_cost;
          mlResumeScore = resRes.data.match_percentage;
        } catch (pyErr) {
          console.warn('Backend services offline, using algorithmic client predictions');
        }
      }

      const successData = [
        { name: 'Sprint 1', probability: Math.round(mlSuccessProb * 0.7 * 100), risk: 25 },
        { name: 'Sprint 2', probability: Math.round(mlSuccessProb * 0.8 * 100), risk: 18 },
        { name: 'Sprint 3', probability: Math.round(mlSuccessProb * 0.9 * 100), risk: 14 },
        { name: 'Sprint 4', probability: Math.round(mlSuccessProb * 0.95 * 100), risk: 10 },
        { name: 'Sprint 5', probability: Math.round(mlSuccessProb * 100), risk: 6 },
      ];

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== project.id) return p;
          
          const updatedScores = {
            ...p.evaluation.scores,
            overall: Math.round(mlSuccessProb * 100),
            resume: mlResumeScore,
            complexity: mlComplexityScore,
          };
          
          const updatedCostEstimate = p.planning.costEstimate.map((item) => {
            if (item.category === 'Compute Cloud') {
              return { ...item, cost: `$${Math.round(mlMonthlyCost * 0.5)} / Month` };
            }
            if (item.category === 'Data Persistence') {
              return { ...item, cost: `$${Math.round(mlMonthlyCost * 0.3)} / Month` };
            }
            return item;
          });

          return {
            ...p,
            timeline: `${mlTimelineWeeks} Weeks`,
            analysis: {
              ...p.analysis,
              confidence: Math.round(mlSuccessProb * 100),
              summary: `ProjectIQ analyzed "${p.title}" in the ${p.domain} domain. The platform detected high compatibility with modern cloud native architecture. We predict a high likelihood of implementation success with estimated ML-based confidence of ${Math.round(mlSuccessProb * 100)}%.`,
            },
            evaluation: {
              ...p.evaluation,
              scores: updatedScores,
            },
            planning: {
              ...p.planning,
              costEstimate: updatedCostEstimate,
            },
            analytics: {
              ...p.analytics,
              successData,
              riskMeter: mlSuccessProb >= 0.65 ? (mlSuccessProb > 0.85 ? 'Low' : 'Medium') : 'High',
            }
          };
        })
      );

      setActiveProject((current) => {
        if (current?.id === project.id) {
          const updatedScores = {
            ...current.evaluation.scores,
            overall: Math.round(mlSuccessProb * 100),
            resume: mlResumeScore,
            complexity: mlComplexityScore,
          };
          const updatedCostEstimate = current.planning.costEstimate.map((item) => {
            if (item.category === 'Compute Cloud') {
              return { ...item, cost: `$${Math.round(mlMonthlyCost * 0.5)} / Month` };
            }
            if (item.category === 'Data Persistence') {
              return { ...item, cost: `$${Math.round(mlMonthlyCost * 0.3)} / Month` };
            }
            return item;
          });
          return {
            ...current,
            timeline: `${mlTimelineWeeks} Weeks`,
            analysis: {
              ...current.analysis,
              confidence: Math.round(mlSuccessProb * 100),
              summary: `ProjectIQ analyzed "${current.title}" in the ${current.domain} domain. The platform detected high compatibility with modern cloud native architecture. We predict a high likelihood of implementation success with estimated ML-based confidence of ${Math.round(mlSuccessProb * 100)}%.`,
            },
            evaluation: {
              ...current.evaluation,
              scores: updatedScores,
            },
            planning: {
              ...current.planning,
              costEstimate: updatedCostEstimate,
            },
            analytics: {
              ...current.analytics,
              successData,
              riskMeter: mlSuccessProb >= 0.65 ? (mlSuccessProb > 0.85 ? 'Low' : 'Medium') : 'High',
            }
          };
        }
        return current;
      });
    } catch (err) {
      console.warn("Could not retrieve prediction from FastAPI server backend, running fallback values:", err);
    }
  };

  useEffect(() => {
    // Populate initial projects with trained ML predictions on mount
    initialProjects.forEach((proj) => {
      fetchMLPredictions(proj);
    });
  }, []);

  const createProjectFromWizard = (): Project => {
    const enrichedData = enrichWizardData(wizardData);
    const newProject = generateAIProjectOutput(enrichedData);
    setProjects((prev) => [newProject, ...prev]);
    setActiveProject(newProject);
    fetchMLPredictions(newProject);
    return newProject;
  };

  const [aiProvider, setAiProviderState] = useState<AIProvider>(() => {
    return (localStorage.getItem('ai_provider') as AIProvider) || 'openai';
  });
  const [openAiApiKey, setOpenAiApiKeyState] = useState<string>(() => {
    return localStorage.getItem('openai_api_key') || '';
  });
  const [openAiModel, setOpenAiModelState] = useState<string>(() => {
    return localStorage.getItem('openai_model') || 'gpt-4o';
  });
  const [geminiApiKey, setGeminiApiKeyState] = useState<string>(() => {
    return localStorage.getItem('gemini_api_key') || '';
  });
  const [geminiModel, setGeminiModelState] = useState<string>(() => {
    return localStorage.getItem('gemini_model') || 'gemini-3.6-flash';
  });

  const setAiProvider = (provider: AIProvider) => {
    setAiProviderState(provider);
    localStorage.setItem('ai_provider', provider);
  };
  const setOpenAiApiKey = (key: string) => {
    setOpenAiApiKeyState(key);
    localStorage.setItem('openai_api_key', key);
  };
  const setOpenAiModel = (model: string) => {
    setOpenAiModelState(model);
    localStorage.setItem('openai_model', model);
  };
  const setGeminiApiKey = (key: string) => {
    setGeminiApiKeyState(key);
    localStorage.setItem('gemini_api_key', key);
  };
  const setGeminiModel = (model: string) => {
    setGeminiModelState(model);
    localStorage.setItem('gemini_model', model);
  };
  const deleteApiKey = () => {
    setOpenAiApiKeyState('');
    setGeminiApiKeyState('');
    localStorage.removeItem('openai_api_key');
    localStorage.removeItem('gemini_api_key');
  };

  const sendChatMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages((prev) => [...prev, userMsg]);

    const currentProvider = aiProvider || (localStorage.getItem('ai_provider') as AIProvider) || 'openai';

    // 1. GOOGLE GEMINI AI PROVIDER
    if (currentProvider === 'gemini') {
      const activeGeminiKey = geminiApiKey || localStorage.getItem('gemini_api_key') || '';
      const activeGeminiModel = geminiModel || localStorage.getItem('gemini_model') || 'gemini-3.6-flash';

      if (activeGeminiKey.trim()) {
        try {
          const systemContext = `You are ProjectIQ AI Copilot powered by Google Gemini. You are assisting the user with their active project titled "${activeProject?.title || 'Current Application'}".
Project Context:
- Domain: ${activeProject?.domain || 'Software SaaS'}
- Description: ${activeProject?.description || 'N/A'}
- Difficulty Scale: ${activeProject?.difficulty || 'Intermediate'}
- Budget: ${activeProject?.budget || '$5,000'}
- Tech Stack: ${activeProject?.preferredTech?.join(', ') || 'React, Node.js, Tailwind'}
- Architecture / DB: ${activeProject?.architecture?.databaseDesign?.map(t => t.name).join(', ') || 'PostgreSQL'}

Answer the user question accurately, technically, and concisely. Use Markdown formatting.`;

          const contents = [
            {
              role: 'user',
              parts: [{ text: `${systemContext}\n\nUser Question: ${text}` }]
            }
          ];

          // Determine target model (supporting Gemini 3.6 Flash / Pro with fallback)
          let targetModel = activeGeminiModel;
          if (targetModel.includes('1.5')) {
            targetModel = 'gemini-3.6-flash';
          }

          let endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${activeGeminiKey.trim()}`;
          let res;

          try {
            res = await axios.post(endpoint, { contents }, { headers: { 'Content-Type': 'application/json' } });
          } catch (modelErr) {
            console.warn(`Primary Gemini model ${targetModel} returned error, trying fallback model gemini-2.0-flash:`, modelErr);
            endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${activeGeminiKey.trim()}`;
            res = await axios.post(endpoint, { contents }, { headers: { 'Content-Type': 'application/json' } });
          }

          const aiReply = res.data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated from Google Gemini API.';

          setChatMessages((prev) => [
            ...prev,
            {
              sender: 'ai',
              text: aiReply,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          return;
        } catch (err: any) {
          console.error("Google Gemini API error:", err);
          const errMsg = err.response?.data?.error?.message || err.message || 'Gemini API request failed';
          setChatMessages((prev) => [
            ...prev,
            {
              sender: 'ai',
              text: `⚠️ **Google Gemini API Error**: ${errMsg}\n\nPlease verify your Google Gemini API Key (${activeGeminiModel}) in the AI Studio configuration bar.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          return;
        }
      }
    }

    // 2. OPENAI CHATGPT PROVIDER
    if (currentProvider === 'openai') {
      const activeKey = openAiApiKey || localStorage.getItem('openai_api_key') || '';
      const activeModel = openAiModel || localStorage.getItem('openai_model') || 'gpt-4o';

      if (activeKey.trim()) {
        try {
          const systemPrompt = `You are ProjectIQ AI Copilot, an expert software architect and senior AI assistant.
You are directly assisting the user with their active project titled "${activeProject?.title || 'Current Application'}".
Project Context:
- Domain: ${activeProject?.domain || 'Software App'}
- Description: ${activeProject?.description || 'N/A'}
- Difficulty Scale: ${activeProject?.difficulty || 'Intermediate'}
- Target Budget: ${activeProject?.budget || '$5,000'}
- Tech Stack: ${activeProject?.preferredTech?.join(', ') || 'React, Node.js, Tailwind'}
- Architecture / DB: ${activeProject?.architecture?.databaseDesign?.map(t => t.name).join(', ') || 'PostgreSQL'}

Answer the user's questions in a clear, accurate, technical, and helpful manner. Provide code blocks and Markdown styling when helpful.`;

          const apiMessages = [
            { role: 'system', content: systemPrompt },
            ...chatMessages.slice(-6).map(m => ({
              role: m.sender === 'user' ? 'user' : 'assistant',
              content: m.text
            })),
            { role: 'user', content: text }
          ];

          const res = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
              model: activeModel,
              messages: apiMessages,
              temperature: 0.7,
              max_tokens: 1000
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${activeKey.trim()}`
              }
            }
          );

          const aiReply = res.data?.choices?.[0]?.message?.content || 'No response generated from ChatGPT API.';

          setChatMessages((prev) => [
            ...prev,
            {
              sender: 'ai',
              text: aiReply,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          return;
        } catch (err: any) {
          console.error("OpenAI ChatGPT API call failed:", err);
          const errDetail = err.response?.data?.error?.message || err.message || 'API request failed';
          setChatMessages((prev) => [
            ...prev,
            {
              sender: 'ai',
              text: `⚠️ **OpenAI ChatGPT API Error**: ${errDetail}\n\nPlease check your OpenAI API key (${activeModel}) in the AI Studio configuration bar.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          return;
        }
      }
    }

    // Fallback Response when no API Key is provided
    setTimeout(() => {
      let aiText = `I've analyzed your question about "${activeProject?.title || 'your project'}". `;
      const lower = text.toLowerCase();

      if (lower.includes('tech') || lower.includes('stack') || lower.includes('database') || lower.includes('prisma') || lower.includes('schema')) {
        aiText += `For database schema and tech stack in ${activeProject?.domain || 'this project'}, stick with ${activeProject?.recommendation.recommendedStack[2].name || 'PostgreSQL + Prisma'} for relational integrity.`;
      } else if (lower.includes('deploy') || lower.includes('cloud') || lower.includes('aws') || lower.includes('docker')) {
        aiText += `Regarding deployment, we recommended ${activeProject?.deploymentPreference || 'cloud hosting'}. Deploy your backend node server as serverless containers.`;
      } else if (lower.includes('cost') || lower.includes('budget') || lower.includes('sprint')) {
        aiText += `Looking at your project specs (Budget: ${activeProject?.budget || '$5,000'}), prioritize core Sprint 1 tasks first to control development overhead.`;
      } else {
        aiText += `To optimize ${activeProject?.title || 'this project'}, follow the recommended architectural structure and roadmap.`;
      }

      aiText += `\n\n💡 *Tip: Connect your OpenAI or Google Gemini API Key at the top of AI Studio to get live 100% real-time answers for ANY question!*`;

      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: aiText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 800);
  };

  const deleteProject = (projectId: string) => {
    setProjects((prev) => {
      const updated = prev.filter((p) => p.id !== projectId);
      if (activeProject?.id === projectId) {
        setActiveProject(updated.length > 0 ? updated[0] : null);
      }
      return updated;
    });
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProject,
        setActiveProject,
        wizardStep,
        setWizardStep,
        wizardData,
        setWizardData,
        resetWizard,
        createProjectFromWizard,
        chatMessages,
        sendChatMessage,
        deleteProject,
        aiProvider,
        setAiProvider,
        openAiApiKey,
        setOpenAiApiKey,
        openAiModel,
        setOpenAiModel,
        geminiApiKey,
        setGeminiApiKey,
        geminiModel,
        setGeminiModel,
        deleteApiKey
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};
