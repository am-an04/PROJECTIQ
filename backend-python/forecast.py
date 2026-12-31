"""Local Phase 9 inference. The bundle must be produced by a trusted training run."""
from train_phase12 import resolve, release_id, REGISTRY
import logging
import hashlib
import joblib
import numpy as np
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router=APIRouter()
version='unavailable'
bundle=None
try:
    pointer=REGISTRY/'active.txt'
    selected=pointer.read_text().strip() if pointer.exists() else 'demo'
    path=resolve(selected)
    version='p9-'+hashlib.sha256(path.read_bytes()).hexdigest()[:10] if selected=='phase9' else release_id(path)
    loaded=joblib.load(path)
    for model in loaded['models'].values():
        model.set_params(n_jobs=1)
    bundle=loaded
except Exception:
    logging.exception('Selected bundle unavailable. Check the local registry and restart.')

class Plan(BaseModel):
    difficulty: int=Field(ge=0,le=3)
    experience: int=Field(ge=0,le=3)
    team: int=Field(ge=1)
    budget: float=Field(ge=0,allow_inf_nan=False)
    features: int=Field(ge=1)
    weeks: float=Field(gt=0,allow_inf_nan=False)
    hours: float=Field(gt=0,le=80,allow_inf_nan=False)
    specialist: int=Field(ge=0,le=1)
    regulated: int=Field(ge=0,le=1)

@router.get('/api/v1/models/benchmark')
def benchmark():
    if bundle is None:
        raise HTTPException(503,'Forecast models unavailable')
    return bundle['benchmark']

@router.post('/api/v1/predict/project')
def predict(data: Plan):
    report=benchmark()
    plan=data.model_dump()
    warnings=[]
    for key,(low,high) in bundle['limits'].items():
        if not low<=plan[key]<=high:
            warnings.append(f'{key} = {plan[key]:g} is outside the training range {low:g}–{high:g}.')
    changes=[('team',data.team+1),('weeks',round(data.weeks+2,3)),
             ('hours',min(data.hours+5,80)),('features',max(1,data.features-1)),
             ('budget',round(data.budget+500,2))]
    changes=[(k,v) for k,v in changes if v!=plan[k] and bundle['limits'][k][0]<=v<=bundle['limits'][k][1]]
    rows=[plan]+[dict(plan,**{k:v}) for k,v in changes]
    x=np.asarray([[r[f] for f in bundle['features']] for r in rows],dtype=float)
    out={}
    for name,m in bundle['models'].items():
        y=m.predict_proba(x)[:,1] if name in ('accepted','late') else m.predict(x)
        if not np.isfinite(y).all():
            raise HTTPException(503,'Invalid model output')
        if name=='complexity':
            y=np.clip(y,0,100)
        elif name=='duration':
            y=np.maximum(.1,y)
        elif name=='monthly':
            y=np.maximum(0,y)
        out[name]=[float(value) for value in y]
    details=[]
    for i,(field,value) in enumerate(changes,1):
        def delta(key,multiplier=1):
            return round((out[key][i]-out[key][0])*multiplier,2)
        details.append(dict(field=field,before=plan[field],after=value,acceptance=delta('accepted',100),
                           risk=delta('late',100),weeks=delta('duration'),cost=delta('monthly')))
    score=round(out['complexity'][0])
    intervals={}
    for key in ('duration','monthly','complexity'):
        result=report['results'][key]
        if 'radius' in result:
            y=out[key][0]
            low=max(0,y-result['radius'])
            high=y+result['radius']
            intervals[key]=[round(low,2),round(min(100,high) if key=='complexity' else high,2)]
    return dict(intervals=intervals,modelVersion=version,applicable=True,isFallback=False,
                successProbability=round(out['accepted'][0],4),lateRisk=round(out['late'][0],4),
                timelineWeeks=round(out['duration'][0],1),estimatedMonthlyCost=round(out['monthly'][0],2),
                complexityScore=score,complexityRating='High' if score>=70 else 'Medium' if score>=40 else 'Low',
                benchmark=report,inputs=plan,warnings=warnings,sensitivity=details)
