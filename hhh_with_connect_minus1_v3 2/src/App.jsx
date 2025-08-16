import React from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'

import Plans from './pages/Plans';
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import EmployerDashboard from './pages/EmployerDashboard.jsx'
import RecruiterCandidates from './pages/RecruiterCandidates.jsx'
import RecruiterPipeline from './pages/RecruiterPipeline.jsx'
import RecruiterAnalyticsPro from './pages/RecruiterAnalyticsPro.jsx'
import RecruiterSettings from './pages/RecruiterSettings.jsx'
import RecruiterJobsRollup from './pages/RecruiterJobsRollup.jsx'
import RecruiterSchedule from './pages/RecruiterSchedule.jsx'
import CandidateBooking from './pages/CandidateBooking.jsx'
import CandidateDashboard from './pages/CandidateDashboard.jsx'
import JobSearch from './pages/JobSearch.jsx'
import CandidateProfile from './pages/CandidateProfile.jsx'
import CandidateApplications from './pages/CandidateApplications.jsx'
import SavedJobs from './pages/SavedJobs.jsx'
import Alerts from './pages/Alerts.jsx'
import PrepResources from './pages/PrepResources.jsx'
import CandidateAnalytics from './pages/CandidateAnalytics.jsx'
import Community from './pages/Community.jsx'
import { auth } from './services/store'
import AdminDashboard from './pages/AdminDashboard.jsx'

function RequireRole({role, children}){
  const u = auth.me()
  const list = Array.isArray(role)? role : [role]
  if (!u || !list.includes(u.role)) {
    return <div className="container-p" style={{padding:'24px'}}>
      <div className="card" style={{padding:16}}>
        <div className="h2">Access restricted</div>
        <p style={{margin:'8px 0'}}>You need to be logged in as <b>{list.join(' or ')}</b>.</p>
        <button className="btn" onClick={()=>{ localStorage.setItem('hh_user', JSON.stringify({ role:list[0], email:list[0]==='candidate'?'candidate@example.com':'recruiter@technova.co', name:list[0]==='candidate'?'Demo Candidate':'Demo Recruiter', company:'TechNova Systems', isPremium:true })); location.reload() }}>Switch to {list[0]} (demo)</button>
      </div>
    </div>
  }
  return children
}

export default function App(){
  return <div>
    <Navbar />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/employer/dashboard" element={<RequireRole role={['employer','admin']}><EmployerDashboard /></RequireRole>} />
      <Route path="/recruiter/candidates" element={<RequireRole role={['employer','admin']}><RecruiterCandidates /></RequireRole>} />
      <Route path="/recruiter/pipeline" element={<RequireRole role={['employer','admin']}><RecruiterPipeline /></RequireRole>} />
      <Route path="/recruiter/analytics" element={<RequireRole role={['employer','admin']}><RecruiterAnalyticsPro /></RequireRole>} />
      <Route path="/recruiter/settings" element={<RequireRole role={['employer','admin']}><RecruiterSettings /></RequireRole>} />
      <Route path="/recruiter/jobs-rollup" element={<RequireRole role={['employer','admin']}><RecruiterJobsRollup /></RequireRole>} />
      <Route path="/recruiter/schedule" element={<RequireRole role={['employer','admin']}><RecruiterSchedule /></RequireRole>} />
      <Route path="/candidate/booking" element={<RequireRole role={'candidate'}><CandidateBooking /></RequireRole>} />
      <Route path="/candidate/dashboard" element={<RequireRole role={'candidate'}><CandidateDashboard /></RequireRole>} />
      <Route path="/jobs" element={<JobSearch />} />
      <Route path="/candidate/profile" element={<RequireRole role={'candidate'}><CandidateProfile /></RequireRole>} />
      <Route path="/candidate/applications" element={<RequireRole role={'candidate'}><CandidateApplications /></RequireRole>} />
      <Route path="/candidate/saved" element={<RequireRole role={'candidate'}><SavedJobs /></RequireRole>} />
      <Route path="/candidate/alerts" element={<RequireRole role={'candidate'}><Alerts /></RequireRole>} />
      <Route path="/candidate/prep" element={<RequireRole role={'candidate'}><PrepResources /></RequireRole>} />
      <Route path="/candidate/analytics" element={<RequireRole role={'candidate'}><CandidateAnalytics /></RequireRole>} />
                  <Route path="/community" element={<Community />} />
      <Route path="/admin" element={<RequireRole role={'admin'}><AdminDashboard /></RequireRole>} />
          <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
    
  <Route path="/plans" element={<Plans/>} />
</Routes>
  </div>
}
