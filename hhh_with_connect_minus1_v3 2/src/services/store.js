export function read(key, fallback){ try{ const v = localStorage.getItem(key); return v? JSON.parse(v) : fallback }catch{return fallback} }
export function write(key, value){ localStorage.setItem(key, JSON.stringify(value)) }

export const auth = { me(){ try{ return JSON.parse(localStorage.getItem('hh_user')||'null') }catch{return null} } }

export const plans = [
  { id:'free', name:'Free', price:0, limits:{ jobs:3 }, perks: ['Basic posting','Basic analytics'] },
  { id:'pro', name:'Pro', price:999, limits:{ jobs:999 }, perks: ['Unlimited jobs','Full pipeline','Advanced analytics','Scheduler','Bulk actions','Notes'] },
  { id:'enterprise', name:'Enterprise', price:4999, limits:{ jobs:9999 }, perks: ['Everything in Pro','Team collaboration','API export'] },
]

/**
 * Simple helper to manage premium status. A recruiter is considered
 * “premium” if either the `isPremium` flag on their account is true
 * or they have at least one credit remaining. Credits are a new
 * monetisation mechanism used to unlock pro features for a limited
 * time. See `getCredits`, `addCredits` and `useCredits` below.
 */
export const premium = {
  /**
   * Returns true if the current user has premium status. This is true
   * whenever the logged in user has `isPremium` set, or they have
   * non‑zero credits. Checking credits here allows consumers to rely
   * on a single function to gate features.
   */
  isEnabled(){
    try {
      const u = JSON.parse(localStorage.getItem('hh_user') || 'null');
      if (u?.isPremium) return true;
      // fallback: check credits
      const creds = parseInt(localStorage.getItem('hh_credits') || '0', 10);
      return creds > 0;
    } catch {
      return false;
    }
  },
  /**
   * Enables or disables premium subscription. This does not modify
   * credits. Use this when a recruiter buys a subscription plan.
   */
  set(on){
    try {
      const u = JSON.parse(localStorage.getItem('hh_user') || 'null') || {};
      u.isPremium = !!on;
      localStorage.setItem('hh_user', JSON.stringify(u));
      return u.isPremium;
    } catch {
      return false;
    }
  }
}

/**
 * Returns the current credit balance for the logged‑in user. Credits
 * accumulate when a recruiter purchases a credit pack and are
 * decremented when a pro feature is used without a subscription. If
 * the value cannot be parsed, 0 is returned.
 */
export function getCredits(){
  try {
    return parseInt(localStorage.getItem('hh_credits') || '0', 10) || 0;
  } catch {
    return 0;
  }
}

/**
 * Adds `n` credits to the user’s balance. Returns the new balance.
 */
export function addCredits(n){
  const current = getCredits();
  const next = current + (n || 0);
  localStorage.setItem('hh_credits', String(next));
  return next;
}

/**
 * Attempts to spend `n` credits. If sufficient credits exist, the
 * balance is decremented and the function returns true. Otherwise it
 * returns false and leaves the balance unchanged.
 */
export function useCredits(n){
  const current = getCredits();
  const needed = n || 1;
  if (current >= needed) {
    localStorage.setItem('hh_credits', String(current - needed));
    return true;
  }
  return false;
}


export function login({role, email, name, company, isPremium, location, skills, phone, summary}){
  // When creating a user, store additional profile data. Skills should be an array.
  const user = {
    role,
    email,
    name: name || (role==='candidate'?'Jobseeker':'Recruiter'),
    company: company || (role==='candidate'? undefined : 'Your Company'),
    isPremium: !!isPremium,
    location: location || '',
    skills: Array.isArray(skills) ? skills : (skills ? skills.toString().split(',').map(s=>s.trim()).filter(Boolean) : []),
    phone: phone || '',
    summary: summary || ''
  }
  localStorage.setItem('hh_user', JSON.stringify(user))
  return user
}
export function logout(){
  localStorage.removeItem('hh_user')
}
