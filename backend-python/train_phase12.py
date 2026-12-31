"""Local versioned training and promotion. No server-side file upload or model deserialization from users."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile
import pandas as pd
from train_phase9 import FEATURES, ROOT, simulate, fit

REGISTRY = ROOT / 'registry'
COLUMNS = ['project_id', *FEATURES, 'accepted', 'duration', 'monthly', 'complexity']

def resolve(name, registry=REGISTRY):
    if name == 'phase9':
        return ROOT / 'phase9.joblib'
    if name == 'demo':
        return ROOT / 'phase12' / 'phase9.joblib'
    if not re.fullmatch('p12-[a-f0-9]{16}',name):
        raise ValueError('Unknown release name')
    path = registry / name / 'phase9.joblib'
    if release_id(path) != name:
        raise ValueError('Release file does not match its version')
    return path

def release_id(path):
    return 'p12-' + hashlib.sha256(path.read_bytes()).hexdigest()[:16]

def promote(name, registry=REGISTRY):
    if not resolve(name,registry).is_file():
        raise ValueError('Missing model')
    registry.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w',dir=registry,delete=False) as f:
        f.write(name)
    os.replace(f.name,registry/'active.txt')

def load_csv(paths):
    rows=[]
    for path in paths:
        data=pd.read_csv(path,dtype={'project_id':str})
        if set(data.columns)!=set(COLUMNS):
            raise ValueError('Expected exactly '+', '.join(COLUMNS))
        data['project_id']=data.project_id.str.strip()
        if data.project_id.isna().any() or (data.project_id=='').any():
            raise ValueError('Empty project identifier')
        rows.append(data[COLUMNS])
    return pd.concat(rows,ignore_index=True).sort_values('project_id').reset_index(drop=True)

def train(data, source, registry=REGISTRY):
    registry.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=registry) as tmp:
        out=Path(tmp)/'candidate'
        fit(data,source,out,phase12=True)
        name=release_id(out/'phase9.joblib')
        if not (registry/name).exists():
            out.rename(registry/name)
        return name

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    options=parser.add_mutually_exclusive_group(required=True)
    options.add_argument('--csv',nargs='+',type=Path)
    options.add_argument('--demo',action='store_true')
    options.add_argument('--activate')
    options.add_argument('--list',action='store_true')
    args=parser.parse_args()
    if args.list:
        print('Active after restart:',(REGISTRY/'active.txt').read_text().strip() if (REGISTRY/'active.txt').exists() else 'demo')
        for path in sorted(REGISTRY.glob('p12-*/phase9_metrics.json')):
            report=json.loads(path.read_text())
            print(path.parent.name,report['source'],{k:v['selected'] for k,v in report['results'].items()})
    elif args.activate:
        promote(args.activate)
        print('Restart the Python service to use',args.activate)
    else:
        name=train(simulate() if args.demo else load_csv(args.csv),'synthetic' if args.demo else 'user CSV')
        print('Candidate',name,'Review',REGISTRY/name/'phase9_metrics.json','before activation.')
