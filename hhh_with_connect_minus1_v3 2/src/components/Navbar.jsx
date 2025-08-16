import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { auth, logout } from '../services/store'

export default function Navbar(){
  const u = auth.me()
  const nav = useNavigate()
  const loc = useLocation()
  if(loc.pathname==='/' ) return null
  return <nav className="nav">
    <div className="container-p" style={{display:'flex',alignItems:'center',height:56,gap:8}}>
      <Link to="/" className="btn-ghost">HireHorizonHub</Link>
      {u?.role==='employer' && (<>
        <Link to="/employer/dashboard" className="btn-ghost">Recruiter</Link>
        <Link to="/recruiter/pipeline" className="btn-ghost">Pipeline</Link>
        <Link to="/recruiter/analytics" className="btn-ghost">Analytics</Link>
        <Link to="/recruiter/candidates" className="btn-ghost">Candidates</Link>
        <Link to="/recruiter/jobs-rollup" className="btn-ghost">Jobs+</Link>
        <Link to="/recruiter/schedule" className="btn-ghost">Schedule</Link>
        <Link to="/recruiter/settings" className="btn-ghost">Settings</Link>
        <Link to="/community" className="btn-ghost">Community</Link>
      </>)}
      {u?.role==='admin' && (<>
        <Link to="/admin" className="btn-ghost">Admin</Link>
        <Link to="/community" className="btn-ghost">Community</Link>
      </>)}
      {u?.role==='candidate' && (<>
        <Link to="/candidate/dashboard" className="btn-ghost">Dashboard</Link>
        <Link to="/jobs" className="btn-ghost">Search</Link>
        <Link to="/candidate/applications" className="btn-ghost">Applications</Link>
        <Link to="/candidate/saved" className="btn-ghost">Saved</Link>
        <Link to="/candidate/alerts" className="btn-ghost">Alerts</Link>
        <Link to="/candidate/analytics" className="btn-ghost">Analytics</Link>
        <Link to="/candidate/profile" className="btn-ghost">Profile</Link>
        <Link to="/community" className="btn-ghost">Community</Link>
      </>)}
      <div style={{marginLeft:'auto', display:'flex', alignItems:'center', gap:8}}>
        {u ? (<>
          <span style={{fontSize:12,opacity:.8}}>{u.name} • {u.role}</span>
          <button className="btn-ghost" onClick={()=>{ logout(); nav('/') }}>Logout</button>
        </>) : (<>
          <Link to="/login" className="btn-ghost">Login</Link>
          <Link to="/signup" className="btn">Sign up</Link>
        </>)}
      </div>
    </div>
  </nav>
}
