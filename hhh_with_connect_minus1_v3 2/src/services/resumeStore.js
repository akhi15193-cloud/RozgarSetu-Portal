
const KEY = 'hh_resumes';
function read(){ try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
function write(m){ localStorage.setItem(KEY, JSON.stringify(m)) }
export function getResume(id){ return read()[id] || null }
export function setResume(id, payload){ const m=read(); m[id]=payload; write(m) }
export function clearResume(id){ const m=read(); delete m[id]; write(m) }
export function hasResume(id){ return !!getResume(id) }
