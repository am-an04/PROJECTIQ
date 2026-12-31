import {evidenceSchema} from '../evaluation/rubric';
import { resourceSchema } from '../../core/feasibility/estimate';
import { tracks } from '../../core/workflow/workflow';
import { z } from 'zod';
import { PROJECT_TYPES, DOMAINS, EXPERIENCE_LEVELS } from '../../config/constants';

export const createProjectSchema = z.object({
  assumed:z.array(z.string().regex(/^[A-Za-z.]{1,48}$/)).max(30).optional(),
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  features: z.array(z.string()).default([]),
  evidence:evidenceSchema.optional(),
  resources:resourceSchema.optional(),
  priority:z.enum(['Balanced','Familiar tools','Low overhead','Fast delivery']).default('Balanced'),
  workflow:z.enum(tracks).default('Auto'),
  projectType: z.enum(PROJECT_TYPES).default('Technical'),
  domain: z.string().trim().min(2, 'Domain is required').default('Auto'),
  answers: z.object({
    offer:z.string().trim(),channel:z.string().trim(),approval:z.string().trim(),metric:z.string().trim(),
    outcome:z.string().trim(), platform:z.string().trim(),
    payments:z.string().trim(), tracking:z.string().trim(),
    dataSource:z.string().trim(), privacy:z.string().trim(),
    method:z.string().trim(), owner:z.string().trim()
  }).partial().default({}),
  budget: z.number().min(0).default(5000),
  timeline: z.string().optional().default('8 Weeks'),
  teamSize: z.number().int().min(1).default(2),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).default('Intermediate'),
  targetUsers: z.string().optional().default('General Public'),
  expectedScale: z.string().optional().default('Medium'),
  existingSkills: z.array(z.string().trim().min(1).max(90)).max(40).default([]),
  requiredTechnologies: z.array(z.string().trim().min(1).max(90)).max(40).default([]),
  excludedTechnologies: z.array(z.string().trim().min(1).max(90)).max(40).default([]),
  preferredTechnologies: z.array(z.string()).default([]),
  constraints: z.array(z.string()).default([]),
  deploymentPreference: z.string().optional().default('')
});

// Preserve omitted fields so the review can distinguish missing information from explicit values.
export const reviewSchema = createProjectSchema.partial().required({title:true,description:true});
export const updateProjectSchema = createProjectSchema.partial();
