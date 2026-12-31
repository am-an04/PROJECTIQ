import { useState, useRef, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, ClipboardList } from 'lucide-react'
import { api } from '../api'
import { useProjects, type WizardData } from '../context/ProjectContext'

type Field = {field:string, prompt:string, reason?:string, choices?:string[], issue?:string}
type Review = {
  refinement?:{brief:string}
  evidenceFields:{id:string,title:string,action:string,priority:string}[],
  track:string, ready:boolean, questions:Field[], fields:Field[], domains:{domain:string}[],
  warnings:string[], completed:number, total:number, completeness:number
}

const idea:Field[] = [
  {field:'priority',prompt:'Recommendation priority',choices:['Balanced','Familiar tools','Low overhead','Fast delivery'],reason:'Shift ranking toward your skills, lower operating costs or a faster start.'},
  {field:'title',prompt:'Project title'},
  {field:'projectType',prompt:'Project type',choices:['Technical','Non-Technical','Research']},
  {field:'description',prompt:'Describe the problem and your idea'},
  {field:'features',prompt:'Essential features or deliverables',reason:'Separate items with commas.'},
  {field:'domain',prompt:'Domain',reason:'Leave blank for automatic detection.'}
]
const optional:Field[] = [
  {field:'existingSkills',prompt:'Existing skills',reason:'For example, Java, React, Python or SQL.'},
  {field:'requiredTechnologies',prompt:'Required tools',reason:'One per role. Separate tools with commas.'},
  {field:'excludedTechnologies',prompt:'Excluded tools',reason:'For example, Docker, MongoDB.'},
  {field:'constraints',prompt:'Constraints',reason:'Separate items with commas.'},
  {field:'preferredTechnologies',prompt:'Preferred tools',reason:'Separate items with commas.'},
  {field:'deploymentPreference',prompt:'Deployment preference'}
]
const resourceFields:Field[]=[
 {field:'hoursPerWeek',prompt:'Hours per person each week',reason:'1–80 hours. Defaults to 15, with 80% available for focused work.'},
 {field:'effortHours',prompt:'Total work hours',reason:'Leave blank to estimate from workflow, scope and experience.'},
 {field:'hourlyRate',prompt:'Labor per work hour (USD)'},
 {field:'fixedCost',prompt:'One-time expenses (USD)'},
 {field:'monthlyCost',prompt:'Recurring expenses per 30 days (USD)'},
 {field:'reservePercent',prompt:'Cost reserve (%)',reason:'0–100%. Defaults to 10%.'}
]
function payload(form:WizardData, review:Review|null) {
  const resources:Record<string,number>={}
  const evidence:{id:string,note:string}[]=[]
  const input: Record<string,unknown> = {resources,evidence}
  const answers:WizardData = {}
  for (const [key,raw] of Object.entries(form)) {
    const value = raw.trim()
    if(key==='evidenceTrack')continue
    if(key.startsWith('evidence.')){
      if(value&&review?.ready)evidence.push({id:key.slice(9),note:value})
    }else if(resourceFields.some(f=>f.field===key)){
      if(value) resources[key]=Number(value)
    } else if (key.startsWith('answers.')) {
      if (value && (!review?.ready || review.fields.some(f=> f.field === key))) answers[key.slice(8)] = value
    } else if (['features','constraints','preferredTechnologies','existingSkills','requiredTechnologies','excludedTechnologies'].includes(key)) {
      input[key] = value.split(',').map(v=>v.trim()).filter(Boolean)
    } else if (value && ['budget','teamSize'].includes(key)) {
      input[key] = Number(value)
    } else if (value) input[key] = value
  }
  return {workflow:'Auto',priority:'Balanced',domain:'Auto',existingSkills:[],requiredTechnologies:[],excludedTechnologies:[],constraints:[],preferredTechnologies:[],deploymentPreference:'',...input,answers}
}

export function RequirementsForm() {
  const {wizardData:form,setWizardData,editingId,createProjectFromWizard,setWizardStep,resetWizard} = useProjects()
  const [review,setReview] = useState<Review|null>(null)
  const [editing,setEditing] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const top = useRef<HTMLDivElement>(null)
  const ready = review?.ready && !editing
  const fields = !review ? [...idea,{field:'workflow',prompt:'Workflow',reason:'Auto uses the project description and domain.',choices:form.projectType==='Technical'?['Auto','Software','AI/ML']:form.projectType==='Research'?['Auto','Research']:['Auto','Business','Marketing','Management','General']}] : editing ? review.fields : review.questions
  function change(key:string,value:string) {
    setWizardData(prev=>{
      const next = {...prev,[key]:value}
      if(key==='projectType') {next.workflow='Auto';next.deploymentPreference=''}
      if (key === 'projectType'||key==='workflow') for (const k of Object.keys(next)) {
        if (k.startsWith('answers.') && k !== 'answers.outcome') delete next[k]
      }
      return next
    })
    setError('')
  }
  async function submit(e:FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const body = payload(form,ready ? review : null)
      if (ready) {
        await createProjectFromWizard(body)
        setWizardStep(2)
      } else {
        const response = await api.projects.review(body)
        const checked=response.data.data
        setWizardData(prev=>{
          const next={...prev,evidenceTrack:checked.track} as WizardData
          if(prev.evidenceTrack && prev.evidenceTrack!==checked.track)
            for(const key of Object.keys(next)) if(key.startsWith('evidence.')) delete next[key]
          return next
        })
        setReview(checked)
        setEditing(false)
      }
    } catch (err:any) {
      const response = err.response?.data
      setError(response?.errors?.[0]?.message || response?.message ||
        (ready ? 'Save could not be confirmed. Check Projects before retrying.' : 'Cannot reach the requirement service. Please retry.'))
      if (err.response?.status === 422 || err.response?.status === 409) setReview(null)
    } finally {
      setBusy(false)
      top.current?.scrollIntoView({block:'start'})
    }
  }

  function control({field,prompt,reason,choices,issue}:Field) {
    const numeric = field==='teamSize'||field==='budget'||resourceFields.some(f=>f.field===field)
    const props = {
      id:'iq-'+field, name:field, value:form[field] || (field==='workflow'?'Auto':field==='priority'?'Balanced':''),
      className:'mt-2 block w-full rounded-xl border border-white/10 bg-[#091610] p-3 text-sm text-white focus:border-emerald-400 outline-none',
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>change(field,e.target.value)
    }
    return <div key={field} className={field==='description' ? 'sm:col-span-2' : ''}>
      <label htmlFor={props.id} className="text-sm font-medium text-slate-200">{prompt}</label>
      {choices ? <select {...props}><option value="">Choose an option</option>{choices.map(c=><option key={c}>{c}</option>)}</select>
        : field==='description' ? <textarea {...props} rows={4} minLength={10} required />
        : <input {...props} type={numeric?'number':'text'} min={['hoursPerWeek','teamSize','effortHours'].includes(field)?1:0} max={field==='hoursPerWeek'?80:field==='reservePercent'?100:undefined} step={['effortHours','teamSize'].includes(field)?1:'0.01'}
            minLength={field==='title'?3:undefined} required={field==='title'} />}
      {reason && <p className="mt-1.5 text-xs text-slate-400">{reason}</p>}
      {issue && <p className="mt-1 text-xs text-amber-300">{issue}</p>}
    </div>
  }

  return <div ref={top} className="scroll-mt-24">
    <form onSubmit={submit} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 border border-emerald-500/20">
      <header className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-300">
          {ready ? <CheckCircle2 size={18}/> : <ClipboardList size={18}/>}
          {editingId?'Update saved project':'New project'}
        </div>
        <h2 className="text-2xl font-bold">{!review?'Start with your idea':ready?'Confirm your requirements':editing?'Edit your answers':'Clarify the scope'}</h2>
        {review ? <>
          <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-300">
            <span>{form.title} · {review.track} · {review.domains.map(d=>d.domain).slice(0,3).join(' / ')}</span>
            <span>{review.completed} of {review.total} answered at last check</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden bg-white/10"><div className="h-full bg-emerald-400" style={{width:review.completeness+'%'}}/></div>
        </> : <p className="text-sm text-slate-400">ProjectIQ checks your idea for missing details before recommending a plan.</p>}
      </header>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {review?.warnings.map(w=><p key={w} className="text-sm text-amber-300">{w}</p>)}
      <fieldset disabled={busy} className="space-y-5">
        {ready && review ? <>
          <p className="text-sm text-slate-300">{form.description}</p>
          {review.refinement && <section className="rounded-xl bg-emerald-500/10 p-4 text-sm"><h3 className="text-emerald-300 mb-2">Refined brief · {form.priority || 'Balanced'}</h3>{review.refinement.brief}</section>}
          <dl className="divide-y divide-white/10">
            {[...review.fields,...[...optional,...resourceFields].filter(f=>form[f.field])].map(f=><div key={f.field} className="grid sm:grid-cols-2 gap-2 py-3 text-sm">
              <dt className="text-slate-400">{f.prompt}</dt><dd className="break-words">{form[f.field]}</dd>
            </div>)}
          </dl>
          <details className="rounded-xl border border-emerald-400/20 p-4">
            <summary className="cursor-pointer text-emerald-300">Design review notes (optional)</summary>
            <p className="text-xs text-slate-300 py-3">Record completed checks only. Leave unfinished work blank. Each note is self-reported and included in exports. Omit secrets and personal data.</p>
            <div className="grid sm:grid-cols-2 gap-5">{review.evidenceFields.map(q=>{
              const key='evidence.'+q.id
              return <label key={q.id} className="text-sm font-semibold">{q.title} · {q.priority}
              <span className="block text-xs text-slate-400 font-normal my-2">{q.action}</span>
              <textarea rows={3} className="rounded-xl p-3 w-full bg-[#091610] text-sm font-normal" name={key} minLength={12} maxLength={600} placeholder="Describe the result or reference a record" value={form[key]||''} onChange={ev=>change(key,ev.target.value)}/></label>
            })}</div>
          </details>
          {editingId && <p className="text-sm text-amber-300">Saving replaces this analysis. The previous scores are retained for comparison when the workflow stays the same.</p>}
          <button type="button" className="text-sm text-emerald-300" onClick={()=>setEditing(true)}>Edit answers</button>
        </> : <div className="grid sm:grid-cols-2 gap-5">{fields.map(control)}</div>}
        {(!review||editing)&&<details className="text-sm text-slate-300"><summary className="cursor-pointer">Team hours and project costs</summary>
         <p className="mt-3">Enter 0 for free items. Blank costs stay unknown. Include hosting or other subscriptions in recurring expenses.</p>
         <div className="mt-4 grid sm:grid-cols-2 gap-4">{resourceFields.map(control)}</div></details>}
        {!review && <details className="text-sm text-slate-300"><summary className="cursor-pointer">Skills, tools and constraints</summary>
          <p className="my-3 text-xs text-slate-400">{form.projectType!=='Technical'?'Choose methods relevant to your work, such as Kanban for coordination or thematic analysis for interviews.':'Supported choices include React, Next.js, Vue, Angular, Flutter, React Native, Node.js, FastAPI, NestJS, Spring Boot, MongoDB, PostgreSQL, SQLite, Redis, Docker, JupyterLab, Kanban, Agile Scrum and Design Thinking. Eligibility depends on your project type and platform.'}</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-4">{optional.filter(f=>form.projectType==='Technical'||f.field!=='deploymentPreference').map(control)}</div></details>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          {review ? <button type="button" onClick={()=>{setReview(null);setEditing(false);setError('')}} className="text-sm text-slate-300">Edit idea</button>
            : <button type="button" onClick={resetWizard} className="text-sm text-slate-400">Start over</button>}
          <button type="submit" className="flex gap-2 items-center rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-black disabled:opacity-60" disabled={busy}>
            {busy?(ready?'Analyzing and saving…':'Checking…'):ready?'Analyze and save':review?'Check answers':'Review requirements'} <ArrowRight size={16}/>
          </button>
        </div>
      </fieldset>
    </form>
  </div>
}
