import React, { useState } from 'react'
import { premium, plans, getCredits, addCredits } from '../services/store'

/**
 * Allow recruiters to upload a company logo. The image is stored as a
 * base64 encoded string in localStorage under the key
 * `hh_company_logo`. The logo is then used when posting jobs and
 * displayed in the recruiter settings page for reference.
 */
export default function RecruiterSettings(){
  const [isPro,setIsPro] = useState(premium.isEnabled())
  const [credits,setCredits] = useState(getCredits())
  const [logoSrc,setLogoSrc] = useState(()=> localStorage.getItem('hh_company_logo') || '')
  function togglePlan(){ const v = premium.set(!isPro); setIsPro(v) }
  function buyCredits(){ const next = addCredits(5); setCredits(next) }

  function uploadLogo(e){
    const file = e.target.files && e.target.files[0]
    if(!file) return
    const reader = new FileReader()
    reader.onload = (ev)=>{
      const src = ev.target.result
      localStorage.setItem('hh_company_logo', src)
      setLogoSrc(src)
    }
    reader.readAsDataURL(file)
  }
  return <div className="container-p" style={{padding:'24px 0'}}>
    <h1 className="h2">Recruiter Settings</h1>
    <div className="card" style={{padding:16, margin:'12px 0'}}>
      <div style={{fontWeight:600, marginBottom:8}}>Plan</div>
      <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
        <div>Current: <b>{isPro?'Pro (Premium)':'Free'}</b></div>
        <button className="btn" onClick={togglePlan}>{isPro?'Switch to Free (demo)':'Upgrade to Pro (demo)'}</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginTop:12}}>
        {plans.map(p=>(
          <div key={p.id} className="card" style={{padding:10}}>
            <div style={{fontWeight:600}}>{p.name}</div>
            <div>₹{p.price}/mo</div>
            <ul style={{fontSize:12,opacity:.8,listStyle:'none',padding:0,margin:0}}>{p.perks.map((x,i)=><li key={i}>• {x}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
    <div className="card" style={{padding:16, margin:'12px 0'}}>
      <div style={{fontWeight:600, marginBottom:8}}>Credits</div>
      <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
        <div>Balance: <b>{credits}</b> credit{credits===1?'':'s'}</div>
        <button className="btn" onClick={buyCredits}>Buy 5 credits (₹299 demo)</button>
      </div>
      <p style={{fontSize:12, opacity:.7, marginTop:8}}>Each time you use a premium feature without a subscription, one credit is deducted.</p>
    </div>

    <div className="card" style={{padding:16, margin:'12px 0'}}>
      <div style={{fontWeight:600, marginBottom:8}}>Company Branding</div>
      <div style={{display:'flex',alignItems:'center',gap:16,flexWrap:'wrap'}}>
        <div>
          <div style={{fontSize:14,marginBottom:4}}>Upload logo:</div>
          <input type="file" accept="image/*" onChange={uploadLogo} />
        </div>
        {logoSrc && (
          <div style={{display:'flex',flexDirection:'column',alignItems:'center'}}>
            <img src={logoSrc} alt="Logo preview" style={{width:64,height:64,objectFit:'cover',borderRadius:8,border:'1px solid var(--border)'}} />
            <div style={{fontSize:12,opacity:.7,marginTop:4}}>Current logo</div>
          </div>
        )}
      </div>
      <p style={{fontSize:12, opacity:.7, marginTop:8}}>This logo will appear on your job postings and recruiter dashboard.</p>
    </div>
  </div>
}
