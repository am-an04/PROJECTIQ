import { z } from 'zod';
import { PROJECT_TYPES, DOMAINS, EXPERIENCE_LEVELS } from '../../config/constants';

export const createProjectSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  features: z.array(z.string()).default([]),
  projectType: z.enum(PROJECT_TYPES).default('Technical'),
  domain: z.string().min(2, 'Domain is required'),
  budget: z.number().min(0).default(5000),
  timeline: z.string().optional().default('8 Weeks'),
  teamSize: z.number().min(1).default(2),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).default('Intermediate'),
  targetUsers: z.string().optional().default('General Public'),
  expectedScale: z.string().optional().default('Medium'),
  preferredTechnologies: z.array(z.string()).default([]),
  constraints: z.array(z.string()).default([]),
  deploymentPreference: z.string().optional().default('Docker Cloud')
});

export const updateProjectSchema = createProjectSchema.partial();
