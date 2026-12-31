import { mlClient, MLClient } from './ml.client';
import { RawProjectInput } from '../preprocessing/preprocessing.types';
import { RequirementAnalysisResult } from '../requirement/requirement.types';

import { durationDays } from '../scoring/scoring.utils';
import { selectTrack } from '../workflow/workflow';
export interface MLPredictionSummary {
  inputs?: Record<string,number>;
  intervals?: Record<string, [number, number]>;
  lateRisk?: number;
  benchmark?: {
    source: string;
    train: number;
    validation: number;
    test: number;
    results: Record<string, { selected: string }>;
  };
  warnings?: string[];
  sensitivity?: Array<{ field: string; before: number; after: number; acceptance: number; risk: number }>;
  markdown?: string;
  applicable?: boolean;
  successProbability: number | null;
  complexityScore: number;
  complexityRating: string;
  timelineWeeks: number | null;
  estimatedMonthlyCost: number | null;
  modelVersion: string;
  isFallback: boolean;
}

export class MLService {
  private client: MLClient;

  constructor(client = mlClient) {
    this.client = client;
  }

  public async getProjectPredictions(
    input: RawProjectInput,
    requirementResult: RequirementAnalysisResult,
  ): Promise<MLPredictionSummary> {
    const fallback: MLPredictionSummary = {
      successProbability: null,
      complexityScore: requirementResult.complexityScore,
      complexityRating: requirementResult.projectComplexity,
      timelineWeeks: null,
      estimatedMonthlyCost: null,
      modelVersion: 'unavailable',
      isFallback: true,
    };
    if (input.projectType && input.projectType !== 'Technical')
      return { ...fallback, isFallback: false, applicable: false, modelVersion: 'not-applicable' };
    const domain = requirementResult.detectedDomain;
    const difficulty = ['Easy', 'Intermediate', 'Hard', 'Expert'].indexOf(
      requirementResult.projectComplexity,
    );
    const experience = ['Beginner', 'Intermediate', 'Advanced', 'Expert'].indexOf(
      input.experienceLevel || 'Intermediate',
    );
    try {
      const params = {
        budget: input.budget ?? 5000,
        team: input.teamSize ?? 2,
        difficulty,
        experience,
        features: Math.max(1, new Set(input.features?.map((f) => f.toLowerCase().trim())).size),
        weeks: durationDays(input.timeline || '8 weeks') / 7,
        hours: input.resources?.hoursPerWeek ?? 15,
        specialist: Number(
          selectTrack(input) === 'AI/ML' ||
            /machine learning|artificial intelligence|cybersecurity|data engineering/i.test(domain),
        ),
        regulated: Number(/healthcare|fintech/i.test(domain)),
      };
      fallback.inputs=params;
      const result: MLPredictionSummary = await this.client.forecast(params);
      const {
        successProbability: p,
        lateRisk: r,
        estimatedMonthlyCost: cost,
        timelineWeeks: t,
        benchmark: b,
      } = result;
      if (
        !b ||
        result.isFallback !== false ||
        p == null ||
        r == null ||
        cost == null ||
        t == null ||
        ![p, r, cost, t, result.complexityScore].every(Number.isFinite) ||
        p < 0 ||
        p > 1 ||
        r < 0 ||
        r > 1 ||
        cost < 0 ||
        t <= 0 ||
        result.complexityScore < 0 ||
        result.complexityScore > 100
      )
        return fallback;
      result.markdown = [
        '## Experimental forecast · ' + result.modelVersion + ' · ' + b.source + ' data',
        'Acceptance ' +
          (100 * p).toFixed(1) +
          '% · Deadline overrun ' +
          (100 * r).toFixed(1) +
          '% · ' +
          t +
          ' weeks · $' +
          cost +
          ' monthly infrastructure',
        'Acceptance and lateness are separate events. These estimates are not guarantees.',
        ...Object.entries(result.intervals || {}).map(([key, band]) =>
          '90% prediction interval · ' + key + ' · ' + band.join('–') +
          (key === 'duration' ? ' weeks' : key === 'monthly' ? ' USD per month' : ' points')),
        ...(result.warnings || []),
        ...Object.entries(b.results).map(([key, v]) => '- ' + key + ' — ' + v.selected),
        '### One input changed at a time',
        ...(result.sensitivity || []).map(
          (v) =>
            '- ' +
            v.field +
            ' ' +
            v.before +
            ' → ' +
            v.after +
            ' · acceptance ' +
            v.acceptance +
            ' pp · late risk ' +
            v.risk +
            ' pp',
        ),
      ].join('\n\n');
      return result;
    } catch {
      return fallback;
    }
  }
}
export const mlService = new MLService();
