import React from 'react'
import { auth } from '../services/store'
import { billing } from '../services/billing'

/**
 * Reusable Connect button for recruiters to unlock a candidate's contact.
 * Consumes 1 credit. Keeps existing styles: uses .btn
 * Props:
 *   candidate: { name?, email? }
 */
export default function ConnectButton({ candidate }){
  const me = auth.me()
  const bill = billing()

  function onConnect(){
    if(!me){ alert('Login required'); return }
    if(me.role!=='employer'){ alert('Only recruiters can connect'); return }
    if(!bill.canSpend(me, 1)){ alert('Not enough credits. Go to Plans to buy/upgrade.'); return }
    bill.spend(me, 1)
    alert(`Contact unlocked: ${candidate?.name||candidate?.email||'candidate'} (−1 credit).`)
  }

  return <button className="btn" onClick={onConnect}>Connect (−1)</button>
}
