
import React, { useState, useMemo } from 'react'
import { candidateApi } from '../services/candidateApi'

export default function CandidateProfile(){
  const [p,setP]=useState(()=> candidateApi.profile())
  const [tab,setTab]=useState('profile') // 'profile' | 'resume'
  const resumeKind = useMemo(()=>{
    const src=p.resumeSrc||''
    if(src.startsWith('data:application/pdf') || src.toLowerCase().endsWith('.pdf')) return 'pdf'
    if(src) return 'image'
    return null
  },[p.resumeSrc])

  function save(){ candidateApi.saveProfile(p); alert('Profile saved') }

  function onResumeFile(e){
    const file=e.target.files?.[0]; if(!file) return
    if(!/^(application\/pdf|image\/)/.test(file.type||'')){
      alert('Please upload a PDF or image'); return
    }
    const reader=new FileReader()
    reader.onload=()=>{ setP(prev=>({...prev, resumeSrc: reader.result })) }
    reader.readAsDataURL(file)
  }

  function onResumeUrl(){
    const u = prompt('Paste a public resume URL (PDF or image):'); if(!u) return
    setP(prev=>({...prev, resumeSrc: u }))
  }
  function clearResume(){ setP(prev=>({...prev, resumeSrc: '' })) }

  return (
    <div className="container-p" style={{padding:'24px 0'}}>
      <h1 className="h2">Candidate Profile</h1>

      {/* tabs */}
      <div style={{display:'flex', gap:8, margin:'12px 0'}}>
        <button className={`btn-ghost ${tab==='profile'?'active':''}`} onClick={()=>setTab('profile')}>Profile</button>
        <button className={`btn-ghost ${tab==='resume'?'active':''}`} onClick={()=>setTab('resume')}>Resume</button>
        <div style={{marginLeft:'auto'}} />
        <button className="btn" onClick={save}>Save</button>
      </div>

      {tab==='profile' && (
        <div className="card" style={{padding:16, display:'grid', gridTemplateColumns:'1fr 1fr', gap:8}}>
          <input className="input" placeholder="Full name" value={p.name||''} onChange={e=>setP({...p, name:e.target.value})} />
          <input className="input" placeholder="Title (e.g., Frontend Engineer)" value={p.title||''} onChange={e=>setP({...p, title:e.target.value})} />
          <input className="input" placeholder="Email" value={p.email||''} onChange={e=>setP({...p, email:e.target.value})} />
          <input className="input" placeholder="Phone" value={p.phone||''} onChange={e=>setP({...p, phone:e.target.value})} />
          <input className="input" placeholder="Location" value={p.location||''} onChange={e=>setP({...p, location:e.target.value})} />
          <input className="input" placeholder="Skills (comma separated)" value={(p.skills||[]).join(', ')} onChange={e=>setP({...p, skills:e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} />
          <textarea className="input" style={{gridColumn:'1/3', minHeight:80}} placeholder="Summary" value={p.summary||''} onChange={e=>setP({...p, summary:e.target.value})} />
        </div>
      )}

      {tab==='resume' && (
        <div className="card" style={{padding:16}}>
          <div style={{display:'flex', gap:8, alignItems:'center', marginBottom:8}}>
            <input type="file" accept="application/pdf,image/*" onChange={onResumeFile} />
            <button className="btn-ghost" onClick={onResumeUrl}>Use URL</button>
            {p.resumeSrc && <button className="btn-ghost" onClick={clearResume}>Remove</button>}
          </div>
          {!p.resumeSrc ? (
            <div style={{opacity:.7, fontSize:12}}>No resume added yet.</div>
          ) : (
            resumeKind==='pdf'
              ? <iframe title="resume" src={p.resumeSrc} style={{width:'100%', height:'72vh', border:'none', background:'var(--panel)'}} />
              : <img alt="resume" src={p.resumeSrc} style={{maxWidth:'100%', height:'72vh', objectFit:'contain'}} />
          )}
          <div style={{marginTop:8, display:'flex', gap:8}}>
            <button className="btn-ghost" onClick={()=>window.print()}>Print</button>
          </div>
        </div>
      )}
    </div>
  )
}
