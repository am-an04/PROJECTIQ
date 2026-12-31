"""Rebuild the local forecasting bundle. Never imports the web service."""
import argparse
from pathlib import Path
import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.metrics import accuracy_score, brier_score_loss, roc_auc_score, mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier, XGBRegressor

ROOT = Path(__file__).resolve().parent / 'models'
SEED = 905
FEATURES = ['difficulty','experience','team','budget','features','weeks','hours','specialist','regulated']
TARGETS = ['accepted','late','duration','monthly','complexity']

def simulate(n=6000):
    rng = np.random.default_rng(SEED)
    difficulty, experience = rng.integers(0,4,(2,n))
    team = rng.integers(1,13,n)
    budget = rng.choice([0,100,500,1000,2500,5000,10000,25000,50000,100000,150000],n)
    features = rng.integers(1,26,n)
    weeks = rng.integers(1,53,n)
    hours = rng.integers(5,46,n)
    specialist, regulated = rng.binomial(1,0.26,(2,n))
    complexity = np.clip(10+15*difficulty+features*1.35+9*specialist+6*regulated+rng.normal(0,5,n),1,100)
    effort = (35+features*14+complexity*2.4)*(1.45-0.17*experience)
    duration = np.maximum(0.5,1+effort/(hours*team**0.72)*rng.lognormal(0,0.28,n))
    monthly = np.maximum(0,(8+features*3+team*5+specialist*85+regulated*38+15*difficulty**2)*rng.lognormal(0,0.23,n))
    # Outcomes depend on simulated execution. Only planning-time fields are input features.
    margin = np.clip((weeks-duration)/weeks,-2,1)
    funding = np.log1p(budget/(100+effort*4))
    logit = 0.15+0.6*experience-0.028*complexity+1.3*margin+0.38*funding
    accepted = rng.binomial(1,1/(1+np.exp(-logit)))
    return pd.DataFrame(dict(project_id=np.arange(n),difficulty=difficulty,experience=experience,
        team=team,budget=budget,features=features,weeks=weeks,hours=hours,specialist=specialist,
        regulated=regulated,accepted=accepted,duration=duration,monthly=monthly,complexity=complexity))

def validate(df):
    fields=FEATURES+['accepted','duration','monthly','complexity']
    if len(df)<200 or df.project_id.isna().any() or df.project_id.duplicated().any():
        raise ValueError('Supply at least 200 distinct projects with unique project_id values')
    if not np.isfinite(df[fields].to_numpy(dtype=float)).all():
        raise ValueError('Missing or non-finite values')
    for key,limit in [('difficulty',3),('experience',3),('specialist',1),('regulated',1),('accepted',1)]:
        if not df[key].isin(range(limit+1)).all():
            raise ValueError('Invalid category in '+key)
    if (df[['budget','monthly']]<0).any().any() or (df[['team','features','weeks','hours','duration']]<=0).any().any() or not df.complexity.between(0,100).all():
        raise ValueError('Invalid feature or target range')
    if (df[['team','features']]%1!=0).any().any() or (df.hours>80).any():
        raise ValueError('Invalid team, features or hours')
    df=df.copy()
    df['late']=(df.duration>df.weeks).astype(int)
    return df

def fit(df,source,output,*,phase12=False):
    df=validate(df)
    train,hold=train_test_split(df,test_size=0.4,random_state=SEED)
    valid,test=train_test_split(hold,test_size=0.5,random_state=SEED)
    if phase12:
        from sklearn.calibration import CalibratedClassifierCV
        from sklearn.frozen import FrozenEstimator
        train,cal=train_test_split(train,test_size=.25,random_state=SEED)
        for part in [train,cal,valid,test]:
            for key in ('accepted','late'):
                if part[key].value_counts().reindex([0,1],fill_value=0).min()<5:
                    raise ValueError('Need at least five of each class per split for '+key)
    sizes=[len(x) for x in (train,valid,test)]
    stats=dict(source=source,seed=SEED,train=sizes[0],validation=sizes[1],test=sizes[2],results={})
    if phase12:
        stats.update(calibration=len(cal),schema=12)
    models={}
    for key in TARGETS:
        binary=key in ('accepted','late')
        if binary and any(part[key].nunique()!=2 for part in [train,valid,test]):
            raise ValueError('Both classes required in every split for '+key)
        rf=RandomForestClassifier if binary else RandomForestRegressor
        xgb=XGBClassifier if binary else XGBRegressor
        candidates={'Random Forest':rf(n_estimators=64,max_depth=10,min_samples_leaf=7,n_jobs=1,random_state=SEED),
                    'XGBoost':xgb(n_estimators=95,max_depth=4,learning_rate=.08,tree_method='hist',n_jobs=1,random_state=SEED)}
        def loss(y,p):
            return float(brier_score_loss(y,p) if binary else mean_absolute_error(y,p))
        def predict(model,part):
            x=part[FEATURES].to_numpy(dtype=float)
            return model.predict_proba(x)[:,1] if binary else model.predict(x)
        losses={}
        raw={}
        for name,m in candidates.items():
            m.fit(train[FEATURES].to_numpy(dtype=float),train[key].to_numpy())
            if phase12 and binary:
                raw[name]=m
                m=CalibratedClassifierCV(FrozenEstimator(m),method='sigmoid',n_jobs=1,ensemble=False)
                m.fit(cal[FEATURES].to_numpy(dtype=float),cal[key].to_numpy())
                candidates[name]=m
            losses[name]=loss(valid[key],predict(m,valid))
        winner=min(losses,key=losses.get)
        models[key]=candidates[winner]
        baseline=train[key].mean() if binary else train[key].median()
        result=dict(selected=winner,metric='Brier' if binary else 'MAE',baseline=loss(test[key],np.full(len(test),baseline)),models=[])
        for name,m in candidates.items():
            p=predict(m,test)
            row=dict(name=name,validationLoss=losses[name],testLoss=loss(test[key],p))
            if binary:
                if phase12:
                    row.update(rawBrier=loss(test[key],predict(raw[name],test)))
                    if name==winner:
                        bins=np.minimum((p*5).astype(int),4)
                        result['reliability']=[dict(index=i,n=int((bins==i).sum()),
                            forecast=float(p[bins==i].mean()),observed=float(test[key].to_numpy()[bins==i].mean()))
                            for i in range(5) if (bins==i).any()]
                row.update(accuracy=float(accuracy_score(test[key],p>=.5)),auc=float(roc_auc_score(test[key],p)))
            else:
                if phase12 and name==winner:
                    errors=np.sort(np.abs(cal[key].to_numpy()-predict(m,cal)))
                    radius=float(errors[min(len(errors)-1,int(np.ceil((len(errors)+1)*.9))-1)])
                    result.update(radius=radius,coverage=float(np.mean(np.abs(test[key].to_numpy()-p)<=radius)))
                row.update(r2=float(r2_score(test[key],p)))
            result['models'].append(row)
        stats['results'][key]=result
        print(key,winner,result['metric'],[round(r['testLoss'],4) for r in result['models']],flush=True)
    limits={f:[float(train[f].min()),float(train[f].max())] for f in FEATURES}
    output.mkdir(parents=True,exist_ok=True)
    temp=output/'phase9.tmp'
    joblib.dump(dict(models=models,features=FEATURES,limits=limits,benchmark=stats),temp,compress=3)
    os.replace(temp,output/'phase9.joblib')
    (output/'phase9_metrics.json').write_text(json.dumps(stats,indent=2,allow_nan=False),encoding='utf-8')

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--csv',type=Path)
    ap.add_argument('--output',type=Path,default=ROOT)
    args=ap.parse_args()
    fit(pd.read_csv(args.csv) if args.csv else simulate(),'user CSV' if args.csv else 'synthetic',args.output)
