import React, { useMemo, useState } from 'react'
import ConnectButton from '../components/ConnectButton'
import { recruiterApi } from '../services/recruiterApi'
import { downloadCSV } from '../utils/export'
import { read, write, premium } from '../services/store'

export default function RecruiterCandidates(){
  const jobs = recruiterApi.myJobs()
  const [q,setQ]=useState(''); const [status,setStatus]=useState('all')
  const [sel,setSel]=useState({})
  const isPro = premium.isEnabled()
  const [notesFor,setNotesFor]=useState(null)
  const [noteText,setNoteText]=useState('')

  const rows = useMemo(()=>{
    let all=[]
    jobs.forEach(j=> recruiterApi.applicants(j.id).forEach(a=> all.push({
      jobId:j.id, job:j.title, email:a.email, name:a.candidate?.name||a.email, status:a.status||'applied', relevancy: recruiterApi.computeRelevancy(j, a.candidate||{}),
      skills:(a.candidate?.skills||[]).join(', ')
    })))
    if(q) all = all.filter(r => (r.name||'').toLowerCase().includes(q.toLowerCase()) || (r.email||'').toLowerCase().includes(q.toLowerCase()))
    if(status!=='all') all = all.filter(r => r.status===status)
    return all.sort((a,b)=>b.relevancy-a.relevancy)
  }, [jobs,q,status])

  const allSelected = rows.length>0 && rows.every(r=>sel[key(r)])
  function key(r){ return r.jobId+'__'+r.email }
  function toggleAll(){ const m={}; if(!allSelected) rows.forEach(r=>m[key(r)]=true); setSel(m) }

  function bulk(action){
    if(!isPro){ alert('Upgrade to use bulk actions.'); return }
    const ids = Object.keys(sel).filter(k=>sel[k])
    if(ids.length===0){ alert('Select at least one candidate'); return }
    const grouped = {}
    rows.forEach(r=>{ if(ids.includes(key(r))) { grouped[r.jobId]=grouped[r.jobId]||[]; grouped[r.jobId].push(r) } })
    Object.entries(grouped).forEach(([jid, candidates])=>{
      candidates.forEach(c=>{
        if(action==='shortlist') recruiterApi.setStatus(jid, c.email, 'shortlisted')
        if(action==='reject') recruiterApi.setStatus(jid, c.email, 'rejected')
      })
    })
    if(action==='export'){ const exp = rows.filter(r=>ids.includes(key(r))); downloadCSV('candidates.csv', exp) }
    alert('Done'); location.reload()
  }

  function openNotes(r){
    setNotesFor(r)
    const k='hh_notes_'+key(r)
    setNoteText(read(k,'')||'')
  }
  function saveNote(){
    const k='hh_notes_'+key(notesFor)
    write(k, noteText||'')
    alert('Saved'); setNotesFor(null); setNoteText('')
  }

  return <div className="container-p" style={{padding:'24px 0'}}>
    <h1 className="h2">Candidates</h1>
    <div style={{display:'flex',gap:8,margin:'8px 0'}}>
      <input className="input" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)} />
      <select className="input" value={status} onChange={e=>setStatus(e.target.value)}>
        <option value="all">All</option><option value="applied">Applied</option><option value="shortlisted">Shortlisted</option><option value="interview">Interview</option><option value="offer">Offer</option><option value="hired">Hired</option><option value="rejected">Rejected</option>
      </select>
      <button className="btn-ghost" onClick={()=>downloadCSV('candidates_all.csv', rows)}>Export All CSV</button>
    </div>
    <div style={{display:'flex',gap:8,margin:'8px 0'}}>
      <button className="btn-ghost" onClick={()=>bulk('export')}>Export Selected</button>
    </div>
    <div className="card" style={{padding:0, overflowX:'auto'}}>
      <table className="table" style={{width:'100%'}}>
        <thead><tr><th><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th><th>Name</th><th>Email</th><th>Job</th><th>Relevancy</th><th>Status</th><th>Skills</th><th></th></tr></thead>
        <tbody>
          {rows.map((r,i)=>(
            <tr key={i}>
              <td><input type="checkbox" checked={!!sel[key(r)]} onChange={e=>setSel({...sel,[key(r)]:e.target.checked})} /></td>
              <td>{r.name}</td><td>{r.email}</td><td>{r.job}</td><td>{r.relevancy}%</td><td className="capitalize">{r.status}</td><td>{r.skills}</td>
              <td style={{textAlign:'right'}}><button className="btn-ghost" onClick={()=>openNotes(r)}>Notes</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
}
