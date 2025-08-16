import { read, write } from './store'
const JOBS_KEY='hh_jobs', APPS_KEY='hh_apps'
export function seedDemoIfNeeded(){
  if(localStorage.getItem('hh_seeded_full_v1')) return
  const user={ role:'employer', email:'recruiter@technova.co', name:'Akhilesh Recruiter', company:'TechNova Systems', isPremium:true }
  localStorage.setItem('hh_user', JSON.stringify(user))
  localStorage.setItem('hh_company_name','TechNova Systems')
  localStorage.setItem('hh_company_logo','https://avatars.githubusercontent.com/u/9919?s=200&v=4')
  const job1={ id:'job001', title:'Frontend React Developer', company:'TechNova Systems', location:'Bengaluru', salary:'₹8–12 LPA', type:'Full-time', tags:['react','javascript','css'], description:'Build UI features and improve performance.', ownerEmail:user.email, postedAt:new Date().toISOString(), views:42, featured:false, logo:localStorage.getItem('hh_company_logo') }
  const job2={ id:'job002', title:'Data Analyst', company:'TechNova Systems', location:'Hyderabad', salary:'₹6–9 LPA', type:'Full-time', tags:['sql','python','excel'], description:'Analyze data, build dashboards, support decisions.', ownerEmail:user.email, postedAt:new Date().toISOString(), views:37, featured:true, logo:localStorage.getItem('hh_company_logo') }
  write(JOBS_KEY,[job1,job2])
  const apps={}
  apps[job1.id]=[
    { email:'priya@example.com', status:'applied', candidate:{ name:'Priya Sharma', skills:['react','node.js','css'] } },
    { email:'ananya@example.com', status:'shortlisted', candidate:{ name:'Ananya Gupta', skills:['react','typescript'] } }
  ]
  apps[job2.id]=[
    { email:'rohit@example.com', status:'interview', candidate:{ name:'Rohit Verma', skills:['sql','python','excel'] } }
  ]
  write(APPS_KEY,apps)
  // History + resumes
  write('hh_hist_'+job1.id+'__'+'priya@example.com', [{when:new Date().toISOString(), from:'-', to:'applied'}])
  write('hh_hist_'+job1.id+'__'+'ananya@example.com', [{when:new Date().toISOString(), from:'applied', to:'shortlisted'}])
  write('hh_hist_'+job2.id+'__'+'rohit@example.com', [{when:new Date().toISOString(), from:'shortlisted', to:'interview'}])
  write('hh_resume_'+job1.id+'__'+'priya@example.com', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf')
  write('hh_resume_'+job2.id+'__'+'rohit@example.com', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf')
  // Scheduler
  const today=new Date()
  const fmt=(d)=>{ const p=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes()) }
  write('hh_slots_'+job1.id,[{id:Date.now(),when:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()+1,14,0)),status:'open'},{id:Date.now()+1,when:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()+2,16,0)),status:'open'}])
  write('hh_slots_'+job2.id,[{id:Date.now()+2,when:fmt(new Date(today.getFullYear(),today.getMonth(),today.getDate()+3,11,30)),status:'open'}])
  // Revenue
  write('hh_revenue',[{id:Date.now()-100000,type:'boost',amount:299,currency:'INR',jobId:job2.id},{id:Date.now()-50000,type:'plan-pro',amount:999,currency:'INR',who:user.email}])
  // Community seed
  write('hh_posts',[
    { id:'p1', title:'Best React interview prep?', body:'Share your favorite resources and tips!', category:'IT', author:'Priya S', createdAt:new Date().toISOString(), approved:true, comments:[{id:'c1', author:'Ananya', text:'react.dev/learn + coding exercises', createdAt:new Date().toISOString()}] },
    { id:'p2', title:'SQL vs NoSQL for analytics roles', body:'What do recruiters expect?', category:'Data', author:'Rohit V', createdAt:new Date().toISOString(), approved:true, comments:[] },
  ])
  
// Extra domain demo jobs so domain filters always have content
try {
  const JOBS_KEY='hh_jobs';
  const jobsExt = (read(JOBS_KEY, []) || []);
  const exists = id => jobsExt.some(j => j.id === id);
  const more = [
    { id:'jobMKT1', title:'SEO Specialist', company:'GrowthVerse', location:'Remote', type:'Full-time', salary:'₹8–12 LPA', tags:['marketing','seo','content'], featured:true, logo: localStorage.getItem('hh_company_logo') },
    { id:'jobMKT2', title:'Content Marketing Manager', company:'BrandLift', location:'Delhi NCR', type:'Full-time', salary:'₹12–18 LPA', tags:['marketing','content','social'], logo: localStorage.getItem('hh_company_logo') },
    { id:'jobDS1', title:'Machine Learning Engineer', company:'DataCraft', location:'Bengaluru', type:'Full-time', salary:'₹18–28 LPA', tags:['data','ml','python','pandas'], logo: localStorage.getItem('hh_company_logo') },
    { id:'jobFIN1', title:'Finance Analyst', company:'FinSwift', location:'Mumbai', type:'Full-time', salary:'₹10–16 LPA', tags:['finance','excel','fp&a'], logo: localStorage.getItem('hh_company_logo') },
    { id:'jobDES1', title:'UI/UX Designer', company:'CloudYatra', location:'Pune', type:'Full-time', salary:'₹10–15 LPA', tags:['design','ui','ux','figma'], logo: localStorage.getItem('hh_company_logo') }
  ];
  const merged = jobsExt.concat(more.filter(j => !exists(j.id)));
  write(JOBS_KEY, merged);
} catch (e) {}

localStorage.setItem('hh_seeded_full_v1','1')
}
