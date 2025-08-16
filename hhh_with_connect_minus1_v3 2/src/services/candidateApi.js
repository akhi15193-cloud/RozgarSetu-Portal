
import { read, write, auth } from './store'
const PROFILE_KEY = 'hh_cand_profile'
const SAVED_KEY = 'hh_saved'
const ALERTS_KEY = 'hh_alerts'
const APPS_KEY = 'hh_apps'

export const candidateApi = {
  me(){ return auth.me() },

  profile(){
    const stored = read(PROFILE_KEY, null)
    if(stored) return stored
    const u = auth.me() || {}
    return {
      name: u.name || 'Demo Candidate',
      email: u.email || 'candidate@example.com',
      title: 'Software Engineer',
      phone: '',
      location: 'Bengaluru',
      skills: ['React','JavaScript','CSS'],
      summary: '',
      resumeSrc: '' // dataURL or public URL (pdf/image)
    }
  },

  saveProfile(p){ write(PROFILE_KEY, p) },

  saved(){ return read(SAVED_KEY, []) },
  setSaved(arr){ write(SAVED_KEY, arr) },

  alerts(){ return read(ALERTS_KEY, []) },
  setAlerts(arr){ write(ALERTS_KEY, arr) },

  appsMap(){ return read(APPS_KEY, {}) },

  apply(job){
    const me = auth.me() || {}
    const p = this.profile()
    if(!(p.resumeSrc) || !(p.skills && p.skills.length>0)){
      throw new Error('Please upload a resume and add skills before applying.')
    }
    const apps = read(APPS_KEY, {})
    const arr = apps[job.id] || []
    if(arr.find(a=>a.email===(me.email||p.email))){
      throw new Error('Already applied to this job.')
    }
    // push application, include resume for recruiter viewer
    const resume = p.resumeSrc
    let resumeData = '', resumeUrl=''
    if(resume.startsWith('data:')){ resumeData = resume }
    else { resumeUrl = resume }

    const application = {
      email: me.email || p.email,
      name: p.name,
      skills: p.skills,
      status: 'applied',
      resumeData,
      resumeUrl,
      createdAt: Date.now()
    }
    arr.push(application)
    apps[job.id] = arr
    write(APPS_KEY, apps)
    return true
  }
}
