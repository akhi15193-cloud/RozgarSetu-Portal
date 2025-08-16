import React from 'react'
import { auth } from '../services/store'
import { billing } from '../services/billing'

export default function CommunityConnect({ post }){
  const me = auth.me()
  const bill = billing()
  if(!post || post.role !== 'candidate') return null

  function onConnect(){
    if(!me){ alert('Login required'); return }
    if(me.role!=='employer'){ alert('Only recruiters can connect'); return }
    if(!bill.canSpend(me, 1)){ alert('Not enough credits. See Plans.'); return }
    bill.spend(me, 1)
    alert(`You unlocked ${post.name||post.email||'candidate'} (−1 credit).`)
  }

  return <button className="btn-ghost" onClick={onConnect}>Connect (−1)</button>
}
