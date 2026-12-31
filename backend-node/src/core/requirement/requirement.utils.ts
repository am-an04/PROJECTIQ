import { DomainConfidence } from './requirement.types';

const DOMAIN_KEYWORD_MAP: Record<string, string[]> = {
  'FinTech': ['payment', 'crypto', 'bank', 'ledger', 'transaction', 'stripe', 'wallet', 'fraud', 'fintech', 'accounting'],
  'Healthcare': ['patient', 'ehr', 'hipaa', 'telehealth', 'doctor', 'medical', 'vital', 'clinical', 'hospital'],
  'Cybersecurity': ['vulnerability', 'scan', 'security', 'threat', 'auth', 'audit', 'encryption', 'sandbox', 'pentest'],
  'E-Commerce': ['food delivery', 'courier', 'cart', 'checkout', 'product', 'inventory', 'store', 'shop', 'order', 'discount', 'payment'],
  'Artificial Intelligence': ['ai', 'llm', 'rag', 'agent', 'prompt', 'vector', 'model', 'embeddings', 'nlp', 'gpt'],
  'Machine Learning': ['ml', 'pipeline', 'scikit', 'prediction', 'classifier', 'regression', 'xgboost', 'model', 'dataset'],
  'Web Development': ['web', 'website', 'portal', 'dashboard', 'frontend', 'ui', 'react', 'api', 'backend', 'saas'],
  'Mobile Development': ['mobile', 'app', 'android', 'ios', 'react-native', 'flutter', 'expo', 'phone'],
  'IoT': ['sensor', 'iot', 'hardware', 'telemetry', 'device', 'embedded', 'mqtt', 'bluetooth'],
  'Blockchain': ['solidity', 'ethereum', 'smart contract', 'nft', 'web3', 'blockchain', 'decentralized'],
  'Data Engineering': ['spark', 'hadoop', 'pipeline', 'etl', 'data lake', 'warehouse', 'big data'],
  'Cloud': ['aws', 'cloud', 'devops', 'kubernetes', 'docker', 'terraform', 'infrastructure', 'serverless'],
  'Research': ['hypothesis', 'literature', 'experiment', 'paper', 'academic', 'dataset', 'study'],
  'Non-Technical': ['management', 'operational', 'process', 'business', 'workshop', 'marketing', 'event']
};

export const classifyDomains = (text: string, declaredDomain?: string): DomainConfidence[] => {
  const textLower = text.toLowerCase();
  const declared = declaredDomain?.trim();
  const manual = declared && declared.toLowerCase() !== 'auto' ? declared : undefined;
  const domainScores: Record<string, number> = {};

  Object.entries(DOMAIN_KEYWORD_MAP).forEach(([domain, keywords]) => {
    let matches = 0;
    keywords.forEach(kw => {
      if (new RegExp('\\b' + kw + 's?\\b').test(textLower)) {
        matches++;
      }
    });

    if (matches > 0) {
      domainScores[domain] = matches;
    }
  });

  if (manual) {
    const label = Object.keys(DOMAIN_KEYWORD_MAP).find(d=>d.toLowerCase()===manual.toLowerCase()) || manual;
    return [{domain:label,confidence:1}];
  }
  if (Object.keys(domainScores).length === 0) {
    const fallback = 'General';
    return [{ domain: fallback, confidence: 0 }];
  }

  const maxScore = Math.max(...Object.values(domainScores));
  const results: DomainConfidence[] = Object.entries(domainScores)
    .map(([domain, score]) => ({
      domain,
      confidence: Math.min(Math.round((score / maxScore) * 0.95 * 100) / 100, 0.98)
    }))
    .sort((a, b) => b.confidence - a.confidence);

  return results;
};

export const calculateComplexityLevel = (
  featureCount: number,
  keywords: string[],
  declaredScale?: string
): { level: 'Easy' | 'Intermediate' | 'Hard' | 'Expert'; score: number } => {
  let score = 25; // base Easy
  score += Math.min(featureCount * 5, 30);

  const complexTerms = ['realtime', 'streaming', 'microservices', 'distributed', 'high throughput', 'ai', 'ml', 'encryption', 'blockchain', 'compliance'];
  keywords.forEach(kw => {
    if (complexTerms.some(term => kw === term)) {
      score += 8;
    }
  });

  if (declaredScale === 'Enterprise' || declaredScale === 'Millions of Users') {
    score += 20;
  } else if (declaredScale === 'Regional') {
    score += 10;
  }

  score = Math.min(Math.max(score, 10), 100);

  if (score >= 80) return { level: 'Expert', score };
  if (score >= 60) return { level: 'Hard', score };
  if (score >= 35) return { level: 'Intermediate', score };
  return { level: 'Easy', score };
};
