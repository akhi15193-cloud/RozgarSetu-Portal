import React from 'react'
import { auth } from '../services/store'
import { billing } from '../services/billing'

export default function Plans(){
  const me = auth.me()
  const bill = billing()
  const plans = bill.plans()
  const my = me ? bill.getUser(me) : null

  function choose(p){
    if(!me){ alert('Login to choose a plan'); return }
    bill.setPlan(me, p.id)
    alert(`Switched to ${p.name}. Credits: ${bill.creditsOf(me)}`)
  }

  return (
    <div className="container-p" style={{padding:'24px 0'}}>
      <h1 className="h2">Plans & Credits</h1>
      {me && (
        <div className="card" style={{padding:12, margin:'12px 0'}}>
          <b>{me.email}</b> ({me.role}) · <b>Credits:</b> {bill.creditsOf(me)} · Plan: {my?.planId||'free'}
        </div>
      )}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:12}}>
        {plans.map(p=>(
          <div key={p.id} className="card" style={{padding:16}}>
            <div className="h2" style={{margin:0}}>{p.name}</div>
            <div style={{opacity:.7, margin:'6px 0'}}>₹ {p.price}/mo</div>
            <div style={{fontSize:12,opacity:.8}}>Monthly credits: {p.monthlyCredits}</div>
            <ul style={{fontSize:12,opacity:.8, margin:'8px 0 12px'}}>
              {p.features.map(f=><li key={f}>{f}</li>)}
            </ul>
            <button className="btn" onClick={()=>choose(p)}>
              {my?.planId===p.id?'Current plan':'Choose plan'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
