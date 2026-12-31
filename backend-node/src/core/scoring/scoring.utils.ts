import { DEFAULT_SCORING_WEIGHTS as weights } from '../../config/constants';
import type { TechnologyItem as Tech } from '../knowledge/knowledge.types';
import type { RawProjectInput } from '../preprocessing/preprocessing.types';
import type { Assessment, Factor, ScoringFactors } from './scoring.types';

export const keys = Object.keys(weights) as Factor[];
export function weightsFor(priority:RawProjectInput['priority']):ScoringFactors{
  if(!priority||priority==='Balanced')return {...weights}
  const factor=priority==='Familiar tools'?'skills':priority==='Low overhead'?'budget':'delivery'
  const result:ScoringFactors={...weights,domain:6,scale:8,preference:6,deployment:4}
  result[factor]+=12
  return result
}
export const round = (n: number) => Math.round(n * 100) / 100;
export const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const aliases: Record<string, string> = {
  express: 'node',
  expressjs: 'node',
  nodejs: 'node',
  postgres: 'postgresql',
  mongo: 'mongodb',
  reactjs: 'react',
  vuejs: 'vue',
  next: 'nextjs',
  spring: 'spring-boot',
  scrum: 'agile-scrum',
  jupyterlab: 'jupyter',
  nestjs: 'nestjs',
  nest: 'nestjs',
  rn: 'react-native',
  agilescrum: 'agile-scrum',
  dockerdesktop: 'docker',
};
export function resolve(value: string, catalog: Tech[]) {
  const key = normalize(value);
  return catalog.find((t) => normalize(t.id) === key || normalize(t.name) === key || t.id === aliases[key]);
}

// ProjectIQ policy values, not measured costs, benchmarks or market statistics.
const domains: Record<string, string[]> = {
  marketing:['design-thinking'],management:['kanban','agile-scrum'],business:['design-thinking','kanban'],
  fintech: ['spring-boot', 'postgresql'],
  healthcare: ['postgresql', 'spring-boot'],
  ecommerce: ['nextjs', 'postgresql', 'node'],
  artificialintelligence: ['fastapi', 'jupyter'],
  machinelearning: ['fastapi', 'jupyter'],
  dataengineering: ['fastapi', 'postgresql', 'jupyter'],
  research: ['jupyter', 'design-thinking'],
  nontechnical: ['kanban', 'agile-scrum'],
  iot: ['sqlite', 'node'],
  cloud: ['docker', 'nestjs'],
  education: ['react', 'vue'],
};
const signals: Record<string, string[]> = {
  'scikit-learn':['baseline','classification','regression','pipeline'],
  xgboost:['tabular','boosting','gradient boosted'],
  'thematic-analysis':['interviews','themes','qualitative'],
  'content-analysis':['frequency','counts','categories'],
  postgresql: [
    'transactions',
    'transaction',
    'payments',
    'payments via online',
    'orders',
    'ledger',
    'integrity',
    'joins',
  ],
  mongodb: ['schema flexibility', 'catalog', 'documents', 'unstructured', 'evolving'],
  sqlite: ['offline', 'offline only', 'single user', 'local storage'],
  nextjs: ['storefront', 'search engine optimization'],
  react: ['dashboard', 'interactive'],
  node: ['real time', 'live gps', 'websocket'],
  fastapi: ['classifier', 'prediction', 'machine learning', 'inference'],
  'spring-boot': ['ledger', 'banking'],
  nestjs: ['domain driven', 'modular'],
  jupyter: ['survey', 'experiment', 'analysis'],
  kanban: ['process', 'tasks', 'operations'],
  'design-thinking': ['interviews', 'prototype', 'discovery'],
  'agile-scrum': ['sprint', 'sprints'],
};
const overhead: Record<string, number> = {
  sqlite: 0,
  vue: 1,
  react: 1,
  node: 1,
  fastapi: 1,
  jupyter: 1,
  kanban: 0,
  'agile-scrum': 0,
  'design-thinking': 0,
  angular: 2,
  nextjs: 2,
  nestjs: 2,
  postgresql: 2,
  mongodb: 2,
  redis: 2,
  docker: 2,
  'spring-boot': 3,
};
export function scope(input: RawProjectInput) {
  return (
    ' ' +
    [
      input.title,
      input.description,
      ...(input.features || []),
      input.answers?.payments,
      input.answers?.tracking,
      input.answers?.method,
      input.answers?.channel,
      input.answers?.offer,
      input.answers?.approval,
      input.answers?.metric,
      input.answers?.dataSource,
    ]
      .join(' ')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim() +
    ' '
  );
}
export function scaleLevel(scale = '') {
  const n = Number(scale.replace(/,/g, '').match(/\d+/)?.[0] || 0);
  return /enterprise|million|high scale|\d+\s*m\b|\d{3,}\s*k\b/i.test(scale) || n >= 100000
    ? 3
    : /regional|large|thousand|\d+\s*k\b/i.test(scale) || n >= 1000
      ? 2
      : /small|local/i.test(scale) || n > 0
        ? 1
        : 2;
}
export function durationDays(value = '') {
  return (
    parseFloat(value) * (/month/i.test(value) ? 30 : /year/i.test(value) ? 365 : /week/i.test(value) ? 7 : 1)
  );
}
export function assess(
  t: Tech,
  stack: Tech[],
  input: RawProjectInput,
  domain: string,
  preferred: Set<string>,
  known: Set<string>,
): Assessment {
  const weights=weightsFor(input.priority)
  const text = scope(input);
  const hits = [...new Set([...t.tags, ...(signals[t.id] || [])])].filter((tag) =>
    text.includes(' ' + tag.toLowerCase().replace(/-/g, ' ') + ' '),
  );
  const domainFit =
    (Object.prototype.hasOwnProperty.call(domains, normalize(domain)) &&
      domains[normalize(domain)].includes(t.id)) ||
    t.bestUseCases.some((use) => normalize(use).includes(normalize(domain)));
  const related = stack.filter(
    (other) =>
      other.id !== t.id &&
      ((t.category === 'Frontend' && other.category === 'Backend') ||
        (other.category === 'Frontend' && t.category === 'Backend') ||
        (['Backend', 'AI/ML'].includes(t.category) && ['Database', 'DevOps'].includes(other.category)) ||
        (['Backend', 'AI/ML'].includes(other.category) && ['Database', 'DevOps'].includes(t.category))),
  );
  const compatible = related.filter(
    (other) => other.compatibility.includes(t.id) || t.compatibility.includes(other.id),
  );
  const links = related.map((x) => x.name + (compatible.includes(x) ? ' (listed)' : ' (verify integration)'));
  const target = scaleLevel(input.expectedScale);
  const capacity = { Low: 1, Moderate: 2, High: 3, 'Very High': 4 }[t.scalability];
  const curve = { Easy: 1, Moderate: 2, Steep: 3 }[t.learningCurve];
  const familiar = known.has(t.id) || t.tags.some((tag) => known.has(normalize(tag)));
  const experience = input.experienceLevel || 'Intermediate';
  const skillFit = familiar
    ? 100
    : Math.max(
        25,
        (known.size ? 68 : 90) -
          Math.max(0, curve - (experience === 'Beginner' ? 1 : experience === 'Intermediate' ? 2 : 3)) * 30,
      );
  const load = overhead[t.id] ?? 2;
  const tight = input.priority==='Low overhead' || input.budget !== undefined && input.budget < 1000;
  const short = input.priority==='Fast delivery' || durationDays(input.timeline) <= 42 || (input.teamSize ?? 2) === 1;
  const deploy = (input.deploymentPreference || '').toLowerCase();
  const matched =
    (!!deploy && [t.id, ...t.tags].some((tag) => normalize(tag) === normalize(deploy))) ||
    (/vercel/.test(deploy) && t.id === 'nextjs') ||
    (/local/.test(deploy) && t.id === 'sqlite') ||
    (/docker|container/.test(deploy) && (t.compatibility.includes('docker') || t.id === 'docker'));
  const factors: ScoringFactors = {
    requirements: Math.min(100, 45 + hits.length * 20),
    domain: domainFit ? 100 : 55,
    compatibility: related.length ? Math.round(50 + (50 * compatible.length) / related.length) : 70,
    scale: capacity >= target ? 95 : Math.max(10, 95 - 40 * (target - capacity)),
    skills: skillFit,
    budget: tight ? 100 - load * (input.budget === 0 ? 30 : 18) : 85,
    delivery: short ? (familiar ? 100 : 100 - (curve - 1) * 24 - load * 6) : 85,
    deployment: matched ? 100 : 65,
    preference: preferred.has(t.id) ? 100 : 35,
  };
  const evidence: Record<Factor, string> = {
    requirements: hits.length ? 'Matched ' + hits.join(', ') : 'No specific keyword match',
    domain: domainFit ? 'Catalog match for ' + domain : 'No special domain advantage for ' + domain,
    compatibility: links.join(', ') || 'No direct integration to check',
    scale: t.scalability + ' scaling rating for ' + (input.expectedScale || 'unspecified scale'),
    skills: familiar
      ? 'Matches existing skills — ' +
        [t.id, ...t.tags].filter((tag) => known.has(tag) || known.has(normalize(tag))).join(', ')
      : experience + ' team, ' + t.learningCurve.toLowerCase() + ' learning curve',
    budget:
      (input.priority==='Low overhead'?'Lower overhead requested. ':tight ? 'Tight budget favors lower overhead. ' : '') +
      'Relative setup and operating effort ' +
      load +
      '/3',
    delivery: short
      ? 'Delivery priority, a short schedule or a solo team favors familiar, lighter tools'
      : 'No accelerated delivery penalty',
    deployment: matched ? 'Matches ' + deploy : 'No special deployment match',
    preference: preferred.has(t.id) ? 'Explicitly preferred' : 'No preference bonus',
  };
  return {
    score: round(keys.reduce((sum, k) => sum + weights[k] * factors[k], 0) / 100),
    factors,
    evidence,
    compatibility: links,
  };
}
