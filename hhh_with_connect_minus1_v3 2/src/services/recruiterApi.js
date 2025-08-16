import { read, write, auth } from './store'
const JOBS_KEY='hh_jobs', APPS_KEY='hh_apps'

export const recruiterApi = {
  allJobs(){ return read(JOBS_KEY, []) },
  myJobs(){ const me=auth.me(); return this.allJobs().filter(j=> j.ownerEmail===me?.email) },
  applicants(jobId){ const apps=read(APPS_KEY, {}); return apps[jobId]||[] },
  setStatus(jobId, email, status){
    // record history
    const histKey = 'hh_hist_'+jobId+'__'+email
    const apps=read(APPS_KEY, {}); const arr=apps[jobId]||[]
    let prev='applied'; arr.forEach(a=>{ if(a.email===email){ prev=a.status||'applied' } })
    const when=new Date().toISOString()
    const hist = read(histKey, [])||[]; hist.push({ when, from: prev, to: status }); write(histKey, hist)
    apps[jobId]=arr.map(a=> a.email===email?{...a,status}:a ); write(APPS_KEY, apps)
  },
  createJob(job){ const all=this.allJobs(); write(JOBS_KEY,[job,...all]) },
  updateJob(id, patch){ const all=this.allJobs(); const i=all.findIndex(j=>j.id===id); if(i>=0){ all[i]={...all[i],...patch}; write(JOBS_KEY,all) } },
  deleteJob(id){ const all=this.allJobs().filter(j=>j.id!==id); write(JOBS_KEY,all); const apps=read(APPS_KEY, {}); delete apps[id]; write(APPS_KEY, apps) },
  toggleArchive(id){ const all=this.allJobs(); const i=all.findIndex(j=>j.id===id); if(i>=0){ all[i].archived=!all[i].archived; write(JOBS_KEY,all) } },
  cloneJob(id){ const all=this.allJobs(); const j=all.find(x=>x.id===id); if(!j) return; const copy={...j, id:'j_'+Math.random().toString(36).slice(2,9), postedAt:new Date().toISOString(), views:0, featured:false}; write(JOBS_KEY,[copy,...all]) },
  computeRelevancy(job, cand){ const jt=(job.tags||[]).map(s=>s.toLowerCase()); const cs=(cand.skills||[]).map(s=>s.toLowerCase()); const match = jt.filter(s=>cs.includes(s)).length; return Math.round((match / Math.max(1,jt.length))*100) }
}
