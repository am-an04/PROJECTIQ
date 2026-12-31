import {selectTrack} from '../workflow/workflow';
import { knowledgeService, KnowledgeService } from '../knowledge/knowledge.service';
import type { TechnologyItem as Tech } from '../knowledge/knowledge.types';
import type { RawProjectInput } from '../preprocessing/preprocessing.types';
import type { RequirementAnalysisResult } from '../requirement/requirement.types';
import { ProjectType } from '../../config/constants';
import { ConflictError } from '../../utils/errors';
import { assess, weightsFor, keys, normalize, resolve, round, scaleLevel, scope } from './scoring.utils';
import type { Ranking } from './scoring.types';

export class ScoringService {
  constructor(private knowledge: KnowledgeService = knowledgeService) {}

  rank(input: RawProjectInput, requirement: RequirementAnalysisResult): Ranking {
    const type = (input.projectType || 'Technical') as ProjectType;
    const weights=weightsFor(input.priority);
    const track=selectTrack(input);
    const methodDomain = type==='Non-Technical' && track!=='General' ? track : requirement.detectedDomain;
    const catalog = this.knowledge.getAllTechnologies();
    const roles = { ...this.knowledge.getTechnologyRoles(type) };
    if(track==='AI/ML') roles['Model development']=['scikit-learn','xgboost'];
    if(track==='Research' && /interview|qualitative|ethnograph|focus group/i.test(input.answers?.method||'')){
      delete roles['Core Analysis Engine'];
      delete roles['Primary Database'];
      roles['Evidence analysis']=['thematic-analysis','content-analysis'];
    }
    const warnings: string[] = [],
      exclusions: string[] = [];
    const must = new Set<string>(),
      ban = new Set<string>(),
      preferred = new Set<string>(),
      known = new Set<string>();
    const conflict = (reason: string): never => {
      throw new ConflictError(reason + ' Review the tools and constraints before saving.');
    };
    function collect(values: string[], set: Set<string>, strict: boolean) {
      for (const value of values) {
        const tech = resolve(value, catalog);
        if (tech) set.add(tech.id);
        else if (strict) conflict('Unrecognized tool “' + value + '”.');
        else warnings.push('No catalog match for preference “' + value + '”.');
      }
    }
    collect(input.requiredTechnologies || [], must, true);
    collect(input.excludedTechnologies || [], ban, true);
    collect(input.preferredTechnologies || [], preferred, false);
    for (const skill of input.existingSkills || []) {
      const key = resolve(skill, catalog)?.id || normalize(skill);
      if (catalog.some((t) => t.id === key || t.tags.some((tag) => normalize(tag) === key))) known.add(key);
      else warnings.push('Unrecognized skill “' + skill + '” was ignored.');
    }
    for (const c of input.constraints || []) {
      if (/^(sql only|relational only|no nosql)$/i.test(c.trim())) {
        ban.add('mongodb');
        continue;
      }
      if (/^(nosql only|no sql)$/i.test(c.trim())) {
        ban.add('postgresql');
        ban.add('sqlite');
        continue;
      }
      if (/^no containers?$/i.test(c.trim())) {
        ban.add('docker');
        continue;
      }
      const match = c.trim().match(/^(avoid|exclude|no|do not use|must use|require|use only)\s+(.+)$/i);
      if (!match) continue;
      const tech = resolve(match[2], catalog);
      if (tech) (/must use|require|use only/i.test(match[1]) ? must : ban).add(tech.id);
      else warnings.push('Constraint needs manual verification: ' + c);
    }
    if (ban.has('docker') && /docker|container/i.test(input.deploymentPreference || '')) {
      conflict('The deployment preference uses containers while Docker is excluded.');
    }
    for (const id of must) if (ban.has(id)) conflict(id + ' is both required and excluded.');
    for (const id of ban) exclusions.push(id + ' excluded by the project constraints.');
    for (const id of preferred)
      if (ban.has(id)) warnings.push(id + ' was preferred but explicitly excluded.');
    const requested = (id: string) => preferred.has(id) || must.has(id);
    const platform = input.answers?.platform || 'Web';
    if (type === 'Technical') {
      if (!['Web', 'Web and mobile'].includes(platform)) delete roles['Frontend Framework'];
      if (['Mobile', 'Web and mobile'].includes(platform))
        roles['Mobile client'] = ['react-native', 'flutter'];
      if (['Embedded', 'Desktop'].includes(platform))
        warnings.push(platform + ' client frameworks are outside the catalog. Review the client separately.');
      const cacheNeed = /\b(cache|caching|pubsub|leaderboards?|rate limiting)\b/.test(scope(input));
      if (!requested('redis') && !cacheNeed && (scaleLevel(input.expectedScale) < 3 || input.budget === 0)) {
        delete roles['Caching & Sessions'];
        exclusions.push(
          'Redis deferred until a caching requirement or load measurement justifies another service.',
        );
      }
      if (
        !requested('docker') &&
        !/docker|container/i.test(input.deploymentPreference || '') &&
        (input.budget === 0 ||
          input.teamSize === 1 ||
          /vercel|serverless/i.test(input.deploymentPreference || ''))
      ) {
        delete roles['DevOps & Deployment'];
        exclusions.push('Container tooling is optional for this deployment and team.');
      }
    }
    const groups: { role: string; options: Tech[] }[] = [];
    for (const [role, ids] of Object.entries(roles)) {
      const required = ids.filter((id) => must.has(id));
      if (required.length > 1)
        conflict('Choose one required tool for ' + role + ': ' + required.join(', ') + '.');
      const options = catalog.filter(
        (t) =>
          ids.includes(t.id) &&
          t.supportedProjectTypes.includes(type) &&
          !ban.has(t.id) &&
          (!required.length || required.includes(t.id)),
      );
      if (!options.length) {
        if (['Caching & Sessions', 'DevOps & Deployment'].includes(role)) {
          warnings.push('No eligible tool for ' + role + '.');
          continue;
        }
        conflict('No eligible option for ' + role + '.');
      }
      if (required.length) exclusions.push(role + ' is fixed by your requirement for ' + required[0] + '.');
      groups.push({ role, options });
    }
    const available = (id: string) => groups.some((g) => g.options.some((t) => t.id === id));
    for (const id of must)
      if (!available(id)) conflict(id + ' has no matching role for ' + type + ' / ' + platform + '.');
    for (const id of preferred)
      if (!ban.has(id) && !available(id))
        warnings.push(id + ' is outside the eligible choices for this scope.');
    if (!groups.length) conflict('No compatible roles in the catalog.');
    const evaluate = (stack: Tech[]) => {
      const ratings = stack.map((t) => assess(t, stack, input, methodDomain, preferred, known));
      return {
        stack,
        ratings,
        total: round(ratings.reduce((s, r) => s + r.score, 0)),
        key: stack.map((t) => t.id).join('/'),
      };
    };
    // Enumerate every eligible combination in the small curated catalog.
    let sets: Tech[][] = [[]];
    for (const g of groups) sets = sets.flatMap((set) => g.options.map((t) => [...set, t]));
    const best = sets.map(evaluate).sort((a, b) => b.total - a.total || a.key.localeCompare(b.key))[0];
    const stackScore = round(best.total / groups.length);
    const recommendations = groups.map(({ role, options }, i) => {
      const technology = best.stack[i],
        rating = best.ratings[i];
      if (rating.factors.scale < 60)
        warnings.push(technology.name + ' may not meet your requested scale. Validate with a load test.');
      if (rating.compatibility.some((x) => x.includes('verify integration')))
        warnings.push(technology.name + ' has an unlisted integration. Verify it before implementation.');
      const swaps = options
        .filter((t) => t !== technology)
        .map((t) => {
          const alt = evaluate(best.stack.map((item, j) => (i === j ? t : item)));
          const alternative = alt.ratings[i];
          const deltas = keys
            .map((k) => ({
              k,
              delta: round(
                (weights[k] *
                  best.ratings.reduce((sum, r, j) => sum + r.factors[k] - alt.ratings[j].factors[k], 0)) /
                  100,
              ),
            }))
            .sort((a, b) => b.delta - a.delta);
          const advantage = deltas[0],
            downside = deltas[deltas.length - 1];
          const reason =
            best.total === alt.total
              ? 'Equal stack fit. Stable ID order broke the tie.'
              : 'Largest advantage for ' +
                technology.name +
                ': ' +
                advantage.k +
                ' (+' +
                advantage.delta +
                ' weighted points across roles).';
          const tradeoff =
            downside.delta < 0
              ? t.name + ' leads on ' + downside.k + ' by ' + -downside.delta + ' weighted points.'
              : t.strengths[0];
          return {
            t,
            comparison: {
              id: t.id,
              name: t.name,
              ...alternative,
              stackScore: round(alt.total / groups.length),
              reason,
              tradeoff,
            },
          };
        })
        .sort((a, b) => b.comparison.stackScore - a.comparison.stackScore || a.t.id.localeCompare(b.t.id));
      const reasons = [
        must.has(technology.id) ? 'Required by the project' : '',
        preferred.has(technology.id) ? rating.evidence.preference : '',
        rating.factors.requirements > 45 ? rating.evidence.requirements : '',
        rating.factors.domain === 100 ? rating.evidence.domain : '',
        ...(input.priority && input.priority!=='Balanced'?[input.priority+' priority — '+(input.priority==='Fast delivery'?rating.evidence.delivery:input.priority==='Low overhead'?rating.evidence.budget:rating.evidence.skills)]:[]),
        rating.evidence.skills,
        rating.evidence.budget,
        swaps[0]?.comparison.reason,
      ].filter(Boolean) as string[];
      return {
        technology,
        category: role,
        ...rating,
        confidence: round(rating.score / 100),
        reasons:[...new Set(reasons)],
        strengths: technology.strengths,
        weaknesses: technology.weaknesses,
        alternatives: swaps.map((x) => x.t),
        comparisons: swaps.map((x) => x.comparison),
      };
    });
    for (const id of preferred)
      if (available(id) && !best.stack.some((t) => t.id === id))
        warnings.push(
          id + ' was preferred. A different stack scored higher or won the tie. See the role comparison.',
        );
    if (input.budget === 0)
      warnings.push('Free-only budget. Check hosting limits and service usage separately.');
    return {
      recommendations,
      stackScore,
      warnings: [...new Set(warnings)],
      exclusions,
      evaluated: sets.length, weights,
    };
  }
}
export const scoringService = new ScoringService();
