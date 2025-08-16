
import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { to: '/recruiter', label: 'Overview', end: true },
  { to: '/recruiter/jobs', label: 'Jobs' },
  { to: '/recruiter/pipeline', label: 'Pipeline' },
  { to: '/recruiter/candidates', label: 'Candidates' },
  { to: '/recruiter/analytics', label: 'Analytics' },
  { to: '/recruiter/schedule', label: 'Schedule' },
  { to: '/recruiter/settings', label: 'Settings' },
]

export default function RecruiterLayout(){
  return (
    <div className="container-p" style={{paddingTop:16}}>
      <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:12}}>
        <div className="h2" style={{margin:0}}>Recruiter</div>
        <div style={{marginLeft:'auto'}} />
      </div>
      <div style={{display:'flex', gap:8, flexWrap:'wrap', marginBottom:12}}>
        {tabs.map(t=>(
          <NavLink key={t.to} to={t.to} end={t.end} className={({isActive}) => `btn-ghost ${isActive ? 'active' : ''}`} style={{padding:'6px 10px', borderRadius:999}}>
            {t.label}
          </NavLink>
        ))}
      </div>
      <div className="card" style={{padding:16}}>
        <Outlet/>
      </div>
    </div>
  )
}
