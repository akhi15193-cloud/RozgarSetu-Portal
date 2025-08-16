import { read, write } from './store'

const KEY = 'hhh_billing_v1'

function init() {
  const s = read(KEY, null)
  if (s) return s
  const seed = {
    plans: [
      { id: 'free',    name: 'Free',    price: 0,    monthlyCredits: 0,   features: ['Basic dashboard'] },
      { id: 'starter', name: 'Starter', price: 499,  monthlyCredits: 50,  features: ['Kanban', 'Saved views', 'Connect (credits)'] },
      { id: 'pro',     name: 'Pro',     price: 1499, monthlyCredits: 250, features: ['Bulk actions', 'Analytics+', 'Priority support'] }
    ],
    users: {}
  }
  write(KEY, seed)
  return seed
}
function keyFor(u){ return `${u?.role||'anon'}:${u?.email||'anon'}` }

export function billing(){
  const s = init()
  return {
    plans: () => s.plans,
    getUser(u){
      if(!u) return null
      const k = keyFor(u)
      if (!s.users[k]) {
        s.users[k] = { planId: 'free', credits: 10, lastRefillAt: Date.now() } // demo 10 credits
        write(KEY, s)
      }
      return s.users[k]
    },
    creditsOf(u){ const uo=this.getUser(u); return uo?uo.credits:0 },
    setPlan(u, planId){
      const k = keyFor(u)
      const acct = this.getUser(u)
      acct.planId = planId
      const plan = s.plans.find(p=>p.id===planId)
      if (plan) acct.credits += plan.monthlyCredits
      s.users[k] = acct
      write(KEY, s)
      return acct
    },
    canSpend(u,n=1){ return this.creditsOf(u) >= n },
    spend(u,n=1){
      const k = keyFor(u), acct = this.getUser(u)
      if (!acct || acct.credits < n) return false
      acct.credits -= n
      s.users[k] = acct
      write(KEY, s)
      return true
    },
    grant(u, n=10){
      const k = keyFor(u), acct = this.getUser(u)
      acct.credits += n
      s.users[k] = acct
      write(KEY, s)
      return acct.credits
    }
  }
}
