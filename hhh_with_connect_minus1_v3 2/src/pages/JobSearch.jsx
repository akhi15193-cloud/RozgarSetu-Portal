import React, { useMemo, useState } from 'react'
import { recruiterApi } from '../services/recruiterApi'
import { candidateApi } from '../services/candidateApi'
import JobDetailModal from '../components/JobDetailModal.jsx'

export default function JobSearch(){
  const params = new URLSearchParams(window.location.search);
  const domain = params.get('domain') || '';

  const domainMapping = {
    'IT & Software':['react','javascript','node','typescript','frontend','backend','fullstack','css','html','next','angular','devops','aws'],
    'Data Science':['data','python','ml','machine','analytics','pandas','sql','ai','deep','nlp','powerbi'],
    'Marketing':['marketing','seo','content','social','brand','ppc','growth','sem','performance','campaign'],
    'Finance':['finance','account','treasury','fp&a','audit','excel','analyst','tax','ca','cfa'],
    'Design':['design','ui','ux','figma','designer','product design','ux research']
  };

  const me = candidateApi.profile() || {}
  const jobs = recruiterApi.allJobs()

  const [q,setQ] = useState('')
  const [loc,setLoc] = useState('all')
  const [open,setOpen] = useState(null)

  const prefiltered = useMemo(()=>{
    if(!domain) return jobs
    const keys = (domainMapping[domain]||[]).map(s=>s.toLowerCase())
    if(keys.length===0) return jobs
    return jobs.filter(j=>{
      const title=(j.title||'').toLowerCase()
      const desc=(j.description||'').toLowerCase()
      const tags=(Array.isArray(j.tags)?j.tags:[]).map(x=>String(x).toLowerCase())
      return keys.some(k=> title.includes(k) || desc.includes(k) || tags.some(t=>t.includes(k)))
    })
  }, [jobs, domain])

  const locations = Array.from(new Set(prefiltered.map(j=>j.location))).filter(Boolean)

  const list = useMemo(()=>{
    let k = prefiltered
    if(q) k = k.filter(j => (j.title+' '+(j.tags||[]).join(' ')+' '+(j.description||'')).toLowerCase().includes(q.toLowerCase()))
    if(loc!=='all') k = k.filter(j => (j.location||'').toLowerCase()===loc.toLowerCase())
    return k.map(j=>({ j, score: recruiterApi.computeRelevancy(j, me) })).sort((a,b)=>b.score-a.score)
  }, [prefiltered, q, loc, me])

  function apply(j){ try{ candidateApi.apply(j); alert('Applied'); location.reload() }catch(e){ alert(e.message) } }

  return <div className="container-p" style={{padding:'24px 0'}}>
    <h1 className="h2">Job Search</h1>
    {domain && <div className="pill" style={{marginBottom:8}}>Domain: <b style={{marginLeft:6}}>{domain}</b> <a href="/jobs" className="btn-ghost" style={{marginLeft:8, padding:'2px 8px'}}>Clear</a></div>}
    <div style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr', gap:8}}>
      <input className="input" placeholder="Search by title or skills" value={q} onChange={e=>setQ(e.target.value)} />
      <select className="input" value={loc} onChange={e=>setLoc(e.target.value)}>
        <option value="all">All locations</option>
        {locations.map(l=><option key={l} value={l}>{l}</option>)}
      </select>
      <span></span>
    </div>
    <div style={{display:'grid', gap:8, marginTop:8}}>
      {list.map(({j,score})=>(
        <div key={j.id} className="card" style={{padding:12}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div onClick={()=>setOpen(j)} style={{cursor:'pointer'}}>
              <div className="h2" style={{margin:0}}>{j.title} <span style={{fontSize:12, marginLeft:8}}>Match: <b>{score}%</b></span></div>
              <div style={{fontSize:12,opacity:.7}}>{j.company} · {j.location} · {j.type} · {j.salary}</div>
              {(j.tags||[]).length>0 && <div style={{fontSize:12,opacity:.7, marginTop:4}}>Tags: {j.tags.join(', ')}</div>}
            </div>
            <div style={{display:'flex',gap:6}}>
              <button className="btn-ghost" onClick={()=>candidateApi.toggleSave(j.id)}>
                {candidateApi.savedJobs().includes(j.id)?'Saved ✓':'Save'}
              </button>
              <button className="btn" onClick={()=>apply(j)}>Apply</button>
            </div>
          </div>
        </div>
      ))}
      {list.length===0 && <div style={{fontSize:14,opacity:.7}}>No results for this domain yet.</div>}
    </div>
    <JobDetailModal job={open} candidateSkills={me.skills||[]} onClose={()=>setOpen(null)} />
  </div>
}