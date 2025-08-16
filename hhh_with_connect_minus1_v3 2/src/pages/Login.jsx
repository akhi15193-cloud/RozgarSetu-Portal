import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../services/store'

export default function Login(){
  const nav = useNavigate()
  const [role,setRole]=useState('candidate')
  const [email,setEmail]=useState('candidate@example.com')
  const [name,setName]=useState('Demo Candidate')
  const [company,setCompany]=useState('TechNova Systems')

  function submit(e){
    e.preventDefault()
    const mappedRole = role==='recruiter' ? 'employer' : (role==='admin' ? 'admin' : 'candidate')
    const u = login({ role: mappedRole, email, name, company, isPremium: role==='recruiter' })
    // Redirect based on role
    if(u.role==='employer') nav('/employer/dashboard')
    else if(u.role==='admin') nav('/admin')
    else nav('/candidate/dashboard')
  }

  return <div className="container-p" style={{padding:'48px 0'}}>
    <div className="card" style={{padding:24, maxWidth:560, margin:'0 auto'}}>
      <div className="h2">Login</div>
      <form onSubmit={submit} style={{display:'grid', gap:8, marginTop:12}}>
        <select className="input" value={role} onChange={e=>setRole(e.target.value)}>
          <option value="candidate">I’m a Candidate</option>
          <option value="recruiter">I’m a Recruiter</option>
          <option value="admin">I’m an Admin</option>
        </select>
        <input className="input" placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        {role==='recruiter' && <input className="input" placeholder="Company" value={company} onChange={e=>setCompany(e.target.value)} />}
        <button className="btn" type="submit">Login</button>
      </form>
      <div style={{marginTop:8}}><a className="btn-ghost" onClick={()=>nav('/signup')}>Create an account</a></div>
    </div>
  </div>
}
