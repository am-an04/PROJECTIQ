import {selectTrack} from '../workflow/workflow';
import { RequestHandler } from 'express';
import { RawProjectInput } from '../preprocessing/preprocessing.types';
import { classifyDomains } from './requirement.utils';
import { AppError } from '../../utils/errors';
import { EXPERIENCE_LEVELS, PROJECT_TYPES } from '../../config/constants';

interface Question {
  field: string;
  prompt: string;
  reason: string;
  choices?: readonly string[];
  issue?: string;
}
const meaningful = (s?: string) => !!s && s.trim().length >= 2 &&
  !/^(?:tbd|unsure|unknown|n\/?a|not sure|general public|none|auto|[-? .]+)$/i.test(s.trim());

export function review(input: RawProjectInput) {
  const answers = input.answers || {};
  const features = [...new Set((input.features || []).map(s => s.trim()).filter(meaningful))];
  const text = [input.title,input.description,...features].join(' ');
  const track=selectTrack(input);
  const domainHint = input.domain && input.domain.toLowerCase()!=='auto' ? input.domain :
    track==='AI/ML'?'Machine Learning': track==='Software'||track==='General'?undefined:track;
  const domains = classifyDomains(text, domainHint);
  const constraints = (input.constraints || []).join(' ');
  const offline = /\b(?:offline[- ]only|no internet|no network)\b/i.test(constraints);
  const questions: Question[] = [];
  const fields: Question[] = [];
  function check(field:string, prompt:string, reason:string, value:unknown, choices?:readonly string[], issue?:string) {
    const item = {field,prompt,reason,choices,issue};
    fields.push(item);
    if (issue || (choices ? !choices.includes(String(value)) :
      typeof value === 'number' ? !Number.isFinite(value) : !meaningful(String(value ?? '')))) questions.push(item);
  }
  check('projectType','What kind of project is this?', 'Determines the planning workflow.',input.projectType,PROJECT_TYPES);
  const research = input.projectType === 'Research';
  const business = input.projectType === 'Non-Technical';
  if (domains[0].domain === 'General' || domains[0].confidence === domains[1]?.confidence)
    check('domain','Which field best describes this idea?', 'The description does not point to a single domain.',input.domain);
  check('targetUsers', research ? 'Who will use the findings?' : 'Who is this for?', 'Names the primary audience.',input.targetUsers);
  check('features',research ? 'What research outputs will you deliver?' : business ? 'What activities or deliverables are essential?' : 'What must the first version do?',
    'List the essentials separated by commas.',features.join(', '));
  check('budget','What is the total budget in USD?', 'Enter 0 for a free-only project.',input.budget);
  const invalidTime = input.timeline && !/^\s*(?:\d+(?:\.\d+)?)\s*(?:days?|weeks?|months?|years?)\s*$/i.test(input.timeline);
  check('timeline','How much time is available?', 'Use a duration such as 6 weeks or 2 months.',input.timeline,undefined,
    invalidTime || (input.timeline && parseFloat(input.timeline)<=0) ? 'Enter a positive duration with a unit.' : undefined);
  check('teamSize','How many people will work on it?', 'Include yourself.',input.teamSize);
  check('experienceLevel','What is the team’s experience level?', 'Used for technology fit.',input.experienceLevel,EXPERIENCE_LEVELS);
  check('expectedScale',research ? 'What sample size do you expect?' : business ? 'How many participants or locations?' : 'How many users or requests do you expect?',
    'Give a number with units or a scale such as Small or Enterprise.',input.expectedScale);
  function ask(key:string,prompt:string,reason:string,choices?:string[],issue?:string) {
    check('answers.'+key,prompt,reason,answers[key],choices,issue);
  }
  ask('outcome','How will you know the project has succeeded?', 'Give a measurable result or an acceptance test.');
  if(track==='AI/ML') ask('metric','Which metric will you use to evaluate the model?', 'For example, F1 score, MAE or recall.');
  if(track==='Marketing') ask('channel','Which channels will you test?', 'Specify the channels for your pilot campaign.');
  if(track==='Business') ask('offer','What will customers receive and how will it be funded?', 'Describe the offer and the revenue or funding model.');
  if(track==='Management') ask('approval','Who approves milestones and resolves blockers?', 'Name an approver or escalation group.');
  if (research) {
    ask('method','Which research method will you use?', 'For example, a survey or controlled experiment.');
  } else if (business) {
    ask('owner','Who will own the process after delivery?', 'Identifies operational responsibility.');
  } else if (input.projectType === 'Technical') {
    ask('platform','Where will people use it?', 'Defines the delivery platform.', ['Web','Mobile','Web and mobile','Desktop','API only','Embedded']);
    const delivery = /\b(delivery|courier|dispatch|logistics)\b/i.test(text);
    if (delivery || /\b(shop|store|checkout|orders?|payments?|marketplace|e-commerce)\b/i.test(text))
      ask('payments','How will customers pay?', 'Defines the payment integration.', ['Online','On delivery','Both','No payments'],
        offline && ['Online','Both'].includes(answers.payments) ? 'Online payments conflict with the offline-only constraint. Edit the constraint or payment choice.' : undefined);
    if (delivery) ask('tracking','Which delivery updates are needed?', 'Live tracking adds location processing.', ['Live GPS','Status updates','No tracking'],
      offline && answers.tracking === 'Live GPS' ? 'Live location sharing needs a connection. Change tracking or edit the offline constraint.' : undefined);
  }
  if (research || track==='AI/ML' || /\b(machine learning|prediction|predictive|classifier|dataset|ml)\b/i.test(text))
    ask('dataSource','Where will the data come from?', 'Specify a dataset, collection method or provider.');
  if (/\b(healthcare|patients?|hospital|medical|biometric|banking|personal data)\b/i.test(text) || (fields.some(f=>f.field==='answers.tracking') && answers.tracking === 'Live GPS'))
    ask('privacy','How will sensitive information be handled?', 'Specify access, retention or anonymization requirements.');
  const warnings:string[] = [];
  if (input.budget === 0) warnings.push('Use free services or local infrastructure. Check usage limits before deployment.');
  if (input.teamSize === 1 && features.length >= 5) warnings.push('A solo contributor may need to defer some features.');
  if (input.timeline && !invalidTime && input.teamSize && features.length) {
    const unit = input.timeline.trim().toLowerCase().split(/[0-9. ]+/).pop() || '';
    const days = parseFloat(input.timeline) * (unit.startsWith('week') ? 7 : unit.startsWith('month') ? 30 : unit.startsWith('year') ? 365 : 1);
    if (days * input.teamSize < features.length) warnings.push('There is less than one person-day per deliverable. Review the scope before committing.');
  }
  const done = fields.length-questions.length;
  return {track,ready:!questions.length, questions, fields, domains, warnings, completed:done, total:fields.length,
    completeness:Math.round(done*100/fields.length)};
}

export function requireComplete(input: RawProjectInput) {
  const result = review(input);
  if (!result.ready) throw new AppError('Clarify requirements before analysis.',422,
    result.questions.map(q => ({...q,message:q.issue || q.prompt})));
}
export const checkRequirements: RequestHandler = (req,_res,next) => {
  try { requireComplete(req.body); next(); } catch (error) { next(error); }
};
