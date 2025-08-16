import React, { useMemo, useState } from 'react'
import ConnectButton from '../components/ConnectButton'
import { recruiterApi } from '../services/recruiterApi'
import { downloadCSV } from '../utils/export'
import { read, write, notify } from '../services/store'
import { getResume, setResume, clearResume, hasResume } from '../services/resumeStore'
const STATUS_META=[
  { key:'applied', label:'Applied', icon:'📥' },
  { key:'shortlisted', label:'Shortlisted', icon:'⭐' },
  { key:'interview', label:'Interview', icon:'📅' },
  { key:'offer', label:'Offer', icon:'📨' },
  { key:'hired', label:'Hired', icon:'✅' },
  { key:'rejected', label:'Rejected', icon:'❌' },
]
export default function RecruiterJobsRollup(){
  const jobs = recruiterApi.myJobs()
  const [openJobs,setOpenJobs]=useState({})
  const [openBuckets,setOpenBuckets]=useState({})
  const [selected,setSelected]=useState({})
  const [profile,setProfile]=useState(null)
  const data = useMemo(()=> jobs.map(j=>{
    const apps=recruiterApi.applicants(j.id)
    const groups=STATUS_META.reduce((acc,s)=>{ acc[s.key]=apps.filter(a=>(a.status||'applied')===s.key); return acc },{})
    return { job:j, groups, total:apps.length }
  }), [jobs])
  const keySel=(jid,st,email)=>jid+'__'+st+'__'+email
  function toggleJob(id){ setOpenJobs(o=>({...o,[id]:!o[id]})) }
  function toggleBucket(id, st){ const k=id+'__'+st; setOpenBuckets(o=>({...o,[k]:!o[k]})) }
  function exportBucket(job, st, list){ const rows=list.map(a=>({ jobId:job.id, jobTitle:job.title, candidate:a.candidate?.name||a.email, email:a.email, status:a.status||'applied', skills:(a.candidate?.skills||[]).join('|') })); downloadCSV(`${job.title.replace(/\s+/g,'_')}_${st}.csv`, rows) }
  function moveAll(job, from,to,list){ if(from===to) return; if(!confirm(`Move ${list.length} from ${from} → ${to}?`)) return; list.forEach(a=>recruiterApi.setStatus(job.id,a.email,to)); alert('Updated'); location.reload() }
  function moveSelected(job,from,to,list){ const chosen=list.filter(a=>selected[keySel(job.id,from,a.email)]); if(chosen.length===0){ alert('Select at least one'); return } ; if(!confirm(`Move ${chosen.length} from ${from} → ${to}?`)) return; chosen.forEach(a=>recruiterApi.setStatus(job.id,a.email,to)); alert('Updated'); location.reload() }
  function saveNote(jid,email,text){ write('hh_notes_'+jid+'__'+email, text||'') }
  function getNote(jid,email){ return read('hh_notes_'+jid+'__'+email,'')||'' }
  function ProfileModal({data,onClose}){

  function ResumePane({candidate, jobId}){
    const id = (candidate?.email||'') ? (jobId ? (jobId+'__'+candidate.email) : (candidate.email)) : 'unknown';
    const [tab, setTab] = React.useState('resume');
    const [res, setRes] = React.useState(()=> getResume(id));
    const [url, setUrl] = React.useState('');
    const dropRef = React.useRef(null);
    React.useEffect(()=>{ setRes(getResume(id)) }, [id]);
    function accept(file){
      const r = new FileReader();
      r.onload = () => {
        const dataUrl = r.result;
        const kind = (file.type||'').includes('pdf') ? 'pdf' : 'image';
        const payload = { kind, dataUrl, name:file.name };
        setRes(payload); setResume(id, payload); setTab('resume');
      };
      r.readAsDataURL(file);
    }
    function onFile(e){ const f = e.target.files?.[0]; if(f) accept(f) }
    React.useEffect(()=>{
      const el = dropRef.current; if(!el) return;
      const prevent=e=>{ e.preventDefault(); e.stopPropagation(); };
      const over=e=>{ prevent(e); el.classList.add('dropping') };
      const leave=e=>{ prevent(e); el.classList.remove('dropping') };
      const drop=e=>{ prevent(e); el.classList.remove('dropping'); const f=e.dataTransfer?.files?.[0]; if(f) accept(f) };
      el.addEventListener('dragover',over); el.addEventListener('dragleave',leave); el.addEventListener('drop',drop);
      return ()=>{ el.removeEventListener('dragover',over); el.removeEventListener('dragleave',leave); el.removeEventListener('drop',drop); };
    },[]);
    function saveUrl(){
      const u=(url||'').trim(); if(!u) return;
      const lower=u.toLowerCase(); const kind = lower.endsWith('.pdf') ? 'pdf' : 'image';
      const payload = { kind, url: u };
      setRes(payload); setResume(id, payload); setTab('resume');
    }
    const styleFrame = { width:'100%', height: '72vh', border:'none', background:'var(--panel)' };
    const styleImg   = { maxWidth:'100%', height:'72vh', objectFit:'contain', display:'block', margin:'0 auto' };
    return (<div style={{display:'grid', gap:8}}>
      <div style={{display:'flex', gap:8, alignItems:'center'}}>
        <button className={`btn-ghost ${tab==='resume'?'active':''}`} onClick={()=>setTab('resume')}>Resume</button>
        <button className={`btn-ghost ${tab==='upload'?'active':''}`} onClick={()=>setTab('upload')}>Upload</button>
        <button className={`btn-ghost ${tab==='url'?'active':''}`} onClick={()=>setTab('url')}>Use URL</button>
        {res && <span className="pill" style={{marginLeft:8}}>Saved</span>}
        {res && <button className="btn-ghost" style={{marginLeft:'auto'}} onClick={()=>{ clearResume(id); setRes(null); }}>Clear</button>}
      </div>
      {tab==='resume' && ( res ? (res.dataUrl ? (res.kind==='pdf' ? <iframe title="resume" src={res.dataUrl} style={styleFrame}/> : <img alt="resume" src={res.dataUrl} style={styleImg}/>) : (res.kind==='pdf' ? <iframe title="resume" src={res.url} style={styleFrame}/> : <img alt="resume" src={res.url} style={styleImg}/>)) : (<div style={{opacity:.6, fontSize:12, padding:12}}>No resume added. Upload a PDF/image or paste a public URL.</div>) )}
      {tab==='upload' && (<div ref={dropRef} className="card" style={{padding:16, textAlign:'center', border:'1px dashed var(--border)'}}><div style={{fontSize:12, opacity:.7, marginBottom:8}}>Drag & drop a PDF/image here, or choose a file</div><input type="file" accept="application/pdf,image/*" onChange={onFile}/></div>)}
      {tab==='url' && (<div className="card" style={{padding:12, display:'grid', gap:8}}><input className="input" placeholder="https://example.com/resume.pdf or image URL" value={url} onChange={e=>setUrl(e.target.value)} /><div style={{display:'flex', gap:8}}><button className="btn" onClick={saveUrl}>Save</button><button className="btn-ghost" onClick={()=>setTab('resume')}>Cancel</button></div><div style={{fontSize:12, opacity:.6}}>Tip: use a direct/public link.</div></div>)}
    </div>);
  }

    if(!data) return null
    const { job, a } = data
    const skills = (a.candidate?.skills||[]).join(', ')
    const noteKey = 'hh_notes_'+job.id+'__'+a.email
    const noteLogKey = 'hh_notes_log_'+job.id+'__'+a.email
    const resumeKey = 'hh_resume_'+job.id+'__'+a.email
    const histKey = 'hh_hist_'+job.id+'__'+a.email
    const noteVal = read(noteKey,'')||''
    const noteLog = read(noteLogKey, [])||[]
    const history = read(histKey, [])||[]
    const resumeSrc = read(resumeKey, '')||''
    function onUploadFile(e){ const f=e.target.files?.[0]; if(!f) return; const rd=new FileReader(); rd.onload=(ev)=>{ write(resumeKey, ev.target.result); alert('Resume saved') }; rd.readAsDataURL(f) }
    function addResumeByUrl(){ const url=prompt('Paste resume URL'); if(!url) return; write(resumeKey,url); alert('Saved') }
    const isPDF=(src)=> typeof src==='string' && (src.startsWith('data:application/pdf') || src.toLowerCase().endsWith('.pdf'))
    return (<div className="nav" style={{position:'fixed',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,.4)'}}>
      <div className="card" style={{padding:16, maxWidth:900, width:'95%'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div className="h2">Candidate Profile</div><button className="btn-ghost" onClick={onClose}>Close</button></div>
        <div style={{display:'grid',gridTemplateColumns:'1.1fr 0.9fr', gap:12, marginTop:8}}>
          <div className="card" style={{padding:12}}>
            <ResumePane candidate={a} jobId={job.id} />
          </div>
          <div className="card" style={{padding:12}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div style={{fontWeight:600}}>Resume</div>
              <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                <label className="btn-ghost">Upload<input type="file" accept="application/pdf,image/*" onChange={onUploadFile} style={{display:'none'}} /></label>
                <button className="btn-ghost" onClick={addResumeByUrl}>Use URL</button>
                {resumeSrc && <a className="btn-ghost" href={resumeSrc} download={`resume_${a.email}.pdf`}>Download Resume</a>}
                <button className="btn-ghost" onClick={()=>window.print()}>Print Profile</button>
              </div>
            </div>
            <div style={{marginTop:8, height:420, border:'1px solid #e5e7eb', borderRadius:8, overflow:'hidden', background:'#fff'}}>
              {!resumeSrc ? <div style={{fontSize:12,opacity:.7, padding:12}}>No resume added. Upload a PDF/image or paste a URL.</div> :
                (isPDF(resumeSrc) ? <iframe src={resumeSrc} title="Resume" style={{width:'100%', height:'100%', border:'0'}}></iframe> : <img src={resumeSrc} alt="Resume" style={{width:'100%', height:'100%', objectFit:'contain'}} />)}
            </div>
          </div>
        </div>
      </div>
    </div>)
  }
  return <div className="container-p" style={{padding:'24px 0'}}>
    <h1 className="h2">All Jobs (Rollup)</h1>
    {data.length===0 ? <div style={{fontSize:14,opacity:.7}}>No jobs yet.</div> :
      data.map(({job,groups,total}) => (
        <div key={job.id} className="card" style={{padding:12, margin:'12px 0'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div><div className="h2" style={{margin:0}}>{job.title} {job.featured && <span style={{fontSize:12,marginLeft:8,background:'#FEF3C7',border:'1px solid #FDE68A',padding:'2px 6px',borderRadius:8}}>Featured</span>}</div><div style={{fontSize:12,opacity:.7}}>{job.company} · {job.location} · {job.type}</div></div>
            <button className="btn-ghost" onClick={()=>toggleJob(job.id)}>{openJobs[job.id]?'Collapse':'Expand'}</button>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(6, 1fr)',gap:8, marginTop:8}}>
            {STATUS_META.map(s=>{
              const list=(groups[s.key]||[]); const count=list.length; const k=job.id+'__'+s.key
              const allChecked = count>0 && list.every(a=> selected[keySel(job.id,s.key,a.email)] )
              return <div key={s.key} className="card" style={{padding:8, opacity:count>0?1:.6}}>
                <button onClick={()=>toggleBucket(job.id,s.key)} className="btn-ghost" style={{width:'100%'}}>{s.icon} {s.label} • <b>{count}</b></button>
                {openBuckets[k] && (<div style={{marginTop:6}}>
                  <div style={{display:'flex',gap:6,flexWrap:'wrap', alignItems:'center', marginBottom:6}}>
                    <label style={{display:'flex',alignItems:'center',gap:6}}><input type="checkbox" checked={allChecked} onChange={()=> setSelected(prev=>{ const m={...prev}; list.forEach(a=> m[keySel(job.id,s.key,a.email)] = !allChecked ); return m }) } /> Select all</label>
                    <button className="btn-ghost" onClick={()=>exportBucket(job,s.key,list)}>Export all</button>
                    <button className="btn-ghost" onClick={()=>exportBucket(job,s.key,list.filter(a=>selected[keySel(job.id,s.key,a.email)]))}>Export selected</button>
                    <details><summary className="btn-ghost">Move selected →</summary><div className="card" style={{position:'absolute',padding:6}}>{STATUS_META.filter(x=>x.key!==s.key).map(x=>(<button key={x.key} className="btn-ghost" onClick={()=>moveSelected(job,s.key,x.key,list)}>{x.label}</button>))}</div></details>
                    <details><summary className="btn-ghost">Move all →</summary><div className="card" style={{position:'absolute',padding:6}}>{STATUS_META.filter(x=>x.key!==s.key).map(x=>(<button key={x.key} className="btn-ghost" onClick={()=>moveAll(job,s.key,x.key,list)}>{x.label}</button>))}</div></details>
                  </div>
                  {list.map((a,i)=>(<div key={i} className="card" style={{padding:8, marginBottom:6}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center', gap:8}}>
                      <label style={{display:'flex',alignItems:'center',gap:6}}>
                        <input type="checkbox" checked={!!selected[keySel(job.id,s.key,a.email)]} onChange={e=> setSelected(prev=>({ ...prev, [keySel(job.id,s.key,a.email)]: e.target.checked })) } />
                        <div><div style={{fontWeight:600}}>{a.candidate?.name || a.email}</div><div style={{fontSize:12,opacity:.7}}>{a.email}</div></div>
                      </label>
                      <div style={{display:'flex',gap:6}}>
                        <button className="btn-ghost" onClick={()=>setProfile({ job, a })}>Open Profile</button>
                        <details><summary className="btn-ghost">Actions ▾</summary><div className="card" style={{position:'absolute',padding:6, right:0}}>
                          {STATUS_META.filter(x=>x.key!==s.key).map(x=>(<button key={x.key} className="btn-ghost" onClick={()=>{ recruiterApi.setStatus(job.id,a.email,x.key); alert('Moved'); location.reload() }}>{'Move to '+x.label}</button>))}
                          <button className="btn-ghost" onClick={()=>{ const prev=read('hh_notes_'+job.id+'__'+a.email,''); const t=prompt('Note for '+(a.candidate?.name||a.email), prev||''); if(t!==null){ write('hh_notes_'+job.id+'__'+a.email, t); alert('Saved') }}}>Add/Edit Note</button>
                        </div></details>
                      </div>
                    </div>
                  </div>))}
                  {count===0 && <div style={{fontSize:12,opacity:.7}}>No candidates</div>}
                </div>)}
              </div>
            })}
          </div>
          {openJobs[job.id] && (<div style={{marginTop:8, overflowX:'auto'}}>
            <table className="table" style={{width:'100%'}}><thead><tr><th>Candidate</th><th>Status</th><th>Skills</th></tr></thead><tbody>
              {Object.values(groups).flat().map((a,i)=>(<tr key={i}><td>{a.candidate?.name || a.email}</td><td className="capitalize">{a.status||'applied'}</td><td>{(a.candidate?.skills||[]).join(', ')}</td></tr>))}
              {total===0 && <tr><td colSpan="3" style={{opacity:.7}}>No applications yet.</td></tr>}
            </tbody></table>
          </div>)}
        </div>
      ))}
    <ProfileModal data={profile} onClose={()=>setProfile(null)} />
  </div>
}
