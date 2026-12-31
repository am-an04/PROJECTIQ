import {outcomes,outcomeAction,portfolio} from './outcomes'
import {ideaSchema,propose} from '../guide/idea'
import {mentorSchema,mentor} from '../guide/mentor'
import {execution,actionSchema} from './execution'
import { projectService } from './project.service';
import { sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { Router } from 'express';
import { authenticateJwt } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validation.middleware';
import { reviewSchema, createProjectSchema, updateProjectSchema } from './project.schema';
import {
  createProjectHandler,
  listProjectsHandler,
  getProjectHandler,
  updateProjectHandler,
  deleteProjectHandler
} from './project.controller';

import {evidenceFields} from '../evaluation/rubric';
import { checkRequirements, review } from '../../core/requirement/clarification';
import { requirementService } from '../../core/requirement/requirement.service';
import { scoringService } from '../../core/scoring/scoring.service';

import {careerSchema} from '../career/career'
import {insights,lessonSchema,refine} from '../insights/insights'
const router = Router();

router.use(authenticateJwt);
router.post('/idea',validateBody(ideaSchema),(req,res)=>sendSuccess(res,propose(req.body),'Proposed requirements'))
router.post('/:id/mentor',validateBody(mentorSchema),async(req:AuthenticatedRequest,res,next)=>{
 try{return sendSuccess(res,await mentor(req.params.id,req.user!.userId,req.body),'Project guidance')}catch(error){next(error)}
})
router.get('/outcomes/monitor',async(req:AuthenticatedRequest,res,next)=>{
 try{return sendSuccess(res,await portfolio(req.user!.userId),'Outcome monitoring')}catch(e){next(e)}
})
router.get('/outcomes/export',async(req:AuthenticatedRequest,res,next)=>{
 try{return res.set('Cache-Control','no-store').attachment('projectiq-outcomes.csv').type('text/csv').send(await portfolio(req.user!.userId,true))}catch(e){next(e)}
})
router.get('/:id/outcome',async(req:AuthenticatedRequest,res,next)=>{
 try{return sendSuccess(res,await outcomes(req.params.id,req.user!.userId),'Outcome')}catch(e){next(e)}
})
router.post('/:id/outcome',validateBody(outcomeAction),async(req:AuthenticatedRequest,res,next)=>{
 try{return sendSuccess(res,await outcomes(req.params.id,req.user!.userId,req.body),'Outcome updated')}catch(e){next(e)}
})
router.get('/:id/execution',async(req:AuthenticatedRequest,res,next)=>{
 try{return sendSuccess(res,await execution(req.params.id,req.user!.userId),'Execution board')}catch(e){next(e)}
})
router.post('/:id/execution',validateBody(actionSchema),async(req:AuthenticatedRequest,res,next)=>{
 try{return sendSuccess(res,await execution(req.params.id,req.user!.userId,req.body),'Execution updated')}catch(e){next(e)}
})
router.get('/:id/insights',async(req:AuthenticatedRequest,res,next)=>{
 try{return sendSuccess(res,await insights(req.params.id,req.user!.userId),'Project insights')}catch(e){next(e)}
})
router.post('/:id/lessons',validateBody(lessonSchema),async(req:AuthenticatedRequest,res,next)=>{
 try{return sendSuccess(res,await insights(req.params.id,req.user!.userId,req.body),'Learning progress updated')}catch(e){next(e)}
})
router.post('/:id/career',validateBody(careerSchema),async(req:AuthenticatedRequest,res,next)=>{
 try{
 const {userId,role}=req.user!
 return sendSuccess(res,await projectService.saveCareer(req.params.id,userId,role,req.body),'Career profile saved')
 }catch(err){next(err)}
})
router.post('/review', validateBody(reviewSchema), (req, res) => {
  const result=review(req.body);
  if (result.ready) {
    const input=createProjectSchema.parse(req.body);
    const ranking=scoringService.rank(input,requirementService.analyzeRequirements(input));
    result.warnings=[...new Set([...result.warnings,...ranking.warnings])];
  }
  return sendSuccess(res,{...result,refinement:result.ready?refine(req.body):undefined,evidenceFields:evidenceFields(result.track)},'Requirements reviewed');
});

router.post('/analyze', validateBody(reviewSchema), checkRequirements, validateBody(createProjectSchema), async (req, res, next) => {
  try {
    const project = await projectService.createAnalyzedProject((req as AuthenticatedRequest).user!.userId, req.body);
    return sendSuccess(res, project, 'Project analyzed and saved', 201);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/analyze', validateBody(updateProjectSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const {userId,role} = req.user!;
    const project = await projectService.analyzeExisting(req.params.id, userId, role, req.body);
    return sendSuccess(res, project, 'Analysis saved');
  } catch (error) { next(error); }
});

router.post('/', validateBody(reviewSchema), createProjectHandler);
router.get('/', listProjectsHandler);
router.get('/:id', getProjectHandler);
router.put('/:id', validateBody(updateProjectSchema), updateProjectHandler);
router.delete('/:id', deleteProjectHandler);

export const projectRoutes = router;
