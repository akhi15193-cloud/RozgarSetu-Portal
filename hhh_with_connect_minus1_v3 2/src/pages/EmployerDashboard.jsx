import React, { useState } from 'react'
import { recruiterApi } from '../services/recruiterApi'
import { read, write, auth, premium } from '../services/store'
import { downloadCSV, downloadXLSX } from '../utils/export'
import { Link } from 'react-router-dom'
import { QRCodeCanvas } from 'qrcode.react'

export default function EmployerDashboard(){
  const me = auth.me()
  const myJobs = recruiterApi.myJobs()
  const [title,setTitle]=useState('Frontend Developer (React)')
  const [location,setLocation]=useState('Remote')
  const [salary,setSalary]=useState('₹8–12 LPA')
  const [type,setType]=useState('Full-time')
  const [tags,setTags]=useState('react, javascript, css')
  const [description,setDescription]=useState('Build UI features and improve performance.')
  const [featured,setFeatured]=useState(false)
  const [previewJob,setPreviewJob]=useState(null)

  function post(e){
    e.preventDefault()
    if(!premium.isEnabled() && myJobs.filter(j=>!j.archived).length>=3){ alert('Free plan allows up to 3 active jobs. Upgrade to post more.'); return }
    const job = { id:'j_'+Math.random().toString(36).slice(2,9), title, company: me?.company||'Your Company', location, salary, type, tags: tags.split(',').map(s=>s.trim()).filter(Boolean), description, ownerEmail: me?.email, postedAt:new Date().toISOString(), views:0, featured, logo: localStorage.getItem('hh_company_logo') }
    recruiterApi.createJob(job); alert('Job posted'); location.reload()
  }
  function boost(job){
    recruiterApi.updateJob(job.id,{ featured:true })
    const rev = read('hh_revenue', []) || []
    rev.unshift({ id: Date.now(), type:'boost', amount:299, currency:'INR', jobId: job.id })
    write('hh_revenue', rev)
    const el=document.getElementById('job_'+job.id); if(el) el.classList.add('boost-pulse')
    alert('Boost purchased (simulated).')
  }

  return <div className="container-p" style={{padding:'24px 0'}}>
    <h1 className="h2">Recruiter Dashboard</h1>
    <div className="card" style={{padding:16, margin:'12px 0'}}>
      <div className="h2">Post Job</div>
      <form onSubmit={post} style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8}}>
        <input className="input" placeholder="Job title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input className="input" placeholder="Location" value={location} onChange={e=>setLocation(e.target.value)} />
        <input className="input" placeholder="Salary" value={salary} onChange={e=>setSalary(e.target.value)} />
        <select className="input" value={type} onChange={e=>setType(e.target.value)}><option>Full-time</option><option>Hybrid</option><option>Contract</option></select>
        <input className="input" placeholder="Required skills (comma separated)" value={tags} onChange={e=>setTags(e.target.value)} />
        <input className="input" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
        <label style={{display:'flex',alignItems:'center',gap:6}}><input type="checkbox" checked={featured} onChange={e=>setFeatured(e.target.checked)} /> Feature/Boost</label>
        <button className="btn" type="submit">Post Job</button>
      </form>
    </div>
    <div className="card" style={{padding:16}}>
      <div className="h2">My Jobs</div>
      <div style={{display:'grid',gap:8}}>
        {myJobs.map(j=>{
          const apps = recruiterApi.applicants(j.id)
          return <div key={j.id} id={'job_'+j.id} className="card" style={{padding:12}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <div className="h2" style={{margin:0}}>{j.title} {j.featured && <span style={{fontSize:12,marginLeft:8,background:'#FEF3C7',border:'1px solid #FDE68A',padding:'2px 6px',borderRadius:8}}>Featured</span>}</div>
                <div style={{fontSize:12,opacity:.7}}>{j.company} · {j.location} · {j.type} · {j.salary}</div>
              </div>
              <div style={{display:'flex',gap:6}}>
                <button className="btn-ghost" onClick={()=>setPreviewJob(j)}>Preview/Share</button>
                <button className="btn-ghost" onClick={()=>boost(j)}>Boost</button>
                <Link to="/recruiter/candidates" className="btn-ghost">View candidates ({apps.length})</Link>
              </div>
            </div>
          </div>
        })}
      </div>
    </div>
    {previewJob && (
      <div className="nav" style={{position:'fixed',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,.4)'}}>
        <div className="card" style={{padding:16, maxWidth:600, width:'90%'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div className="h2">Job Preview</div>
            <button className="btn-ghost" onClick={()=>setPreviewJob(null)}>Close</button>
          </div>
          <div className="card" style={{padding:12, marginTop:8}}>
            <div className="h2" style={{margin:0}}>{previewJob.title} {previewJob.featured && <span style={{fontSize:12,marginLeft:8,background:'#FEF3C7',border:'1px solid #FDE68A',padding:'2px 6px',borderRadius:8}}>Featured</span>}</div>
            <div style={{fontSize:12,opacity:.7}}>{previewJob.company} · {previewJob.location} · {previewJob.type} · {previewJob.salary}</div>
            <div style={{fontSize:14, marginTop:6}}>{previewJob.description}</div>
            {previewJob.tags?.length>0 && <div style={{fontSize:12,opacity:.7,marginTop:6}}>Tags: {previewJob.tags.join(', ')}</div>}
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginTop:8}}>
            <div>
              <div style={{fontWeight:600,fontSize:14,marginBottom:4}}>Quick Share (QR)</div>
              <div style={{background:'#fff',padding:8,display:'inline-block',border:'1px solid #e5e7eb',borderRadius:8}}>
              {/* QR code placeholder. Use inline styles with object notation instead of a string */}
              <div style={{width:'128px', height:'128px', display:'flex', alignItems:'center', justifyContent:'center', border:'1px dashed #e5e7eb'}}>QR</div>
              </div>
            </div>
            <div>
              <div style={{fontWeight:600,fontSize:14,marginBottom:4}}>Share link</div>
              <input className="input" readOnly value={location.origin + '/jobs/' + previewJob.id} onFocus={e=>e.target.select()} />
              <button className="btn-ghost" onClick={()=>{ navigator.clipboard.writeText(location.origin + '/jobs/' + previewJob.id); alert('Link copied!') }} style={{marginTop:8}}>Copy link</button>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
}
