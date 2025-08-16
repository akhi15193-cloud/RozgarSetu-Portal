import React, { useMemo } from 'react'
import { recruiterApi } from '../services/recruiterApi'
import { candidateApi } from '../services/candidateApi'
export default function CandidateDashboard(){
  const me = candidateApi.profile()
  const jobs = recruiterApi.allJobs()
  const applications = candidateApi.applications()
  const saved = candidateApi.savedJobs()
  const recommended = useMemo(()=> jobs.map(j=>({ j, score: recruiterApi.computeRelevancy(j, { skills: me.skills||[] }) })).sort((a,b)=>b.score-a.score).slice(0,5), [jobs, me.skills])
  return <div className="container-p" style={{padding:'24px 0'}}>
    <h1 className="h2">Candidate Dashboard</h1>
    <div className="card" style={{padding:16, margin:'12px 0'}}>
      <div style={{fontWeight:600, marginBottom:6}}>Overview</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>
        <Stat title="Applications" value={applications.length} />
        <Stat title="Saved Jobs" value={saved.length} />
        <Stat title="Alerts" value={candidateApi.alerts().length} />
        <Stat title="Profile Completeness" value={Math.min(100, (me.skills?.length?30:0)+(me.resumeSrc?50:0)+(me.summary?20:0))+'%'} />
      </div>
    </div>
    <div className="card" style={{padding:16, margin:'12px 0'}}>
      <div style={{fontWeight:600, marginBottom:6}}>Recommended Jobs</div>
      <div style={{display:'grid',gap:8}}>
        {recommended.map(({j,score})=>(<div key={j.id} className="card" style={{padding:12}}>
          <div className="h2" style={{margin:0}}>{j.title} <span style={{fontSize:12, marginLeft:8}}>Match: <b>{score}%</b></span></div>
          <div style={{fontSize:12,opacity:.7}}>{j.company} · {j.location} · {j.type} · {j.salary}</div>
        </div>))}
        {recommended.length===0 && <div style={{fontSize:14,opacity:.7}}>No recommendations yet.</div>}
      </div>
    </div>
  </div>
}
function Stat({title,value}){ return <div className="card" style={{padding:12}}><div style={{fontSize:12,opacity:.7}}>{title}</div><div style={{fontSize:22,fontWeight:700}}>{value}</div></div> }
