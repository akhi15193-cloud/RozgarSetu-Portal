import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { read, auth } from '../services/store'
import { recruiterApi } from '../services/recruiterApi'

function useDarkMode(){
  const [dark,setDark]=useState(()=> localStorage.getItem('hh_theme')==='dark')
  useEffect(()=>{
    const rt=document.documentElement
    if(dark){ rt.classList.add('dark') } else { rt.classList.remove('dark') }
    localStorage.setItem('hh_theme', dark?'dark':'light')
  },[dark])
  return [dark,setDark]
}

function useReveal(){
  useEffect(()=>{
    const els=[...document.querySelectorAll('.reveal')]
    const io=new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target) } })
    },{threshold:.12})
    els.forEach(el=>io.observe(el))
    return ()=>io.disconnect()
  },[])
}

function Particles(){
  const ref=useRef(null)
  useEffect(()=>{
    const canvas=ref.current; if(!canvas) return
    const ctx=canvas.getContext('2d')
    let w,h,raf
    const DPR=window.devicePixelRatio||1
    function resize(){ w=canvas.clientWidth; h=240; canvas.width=w*DPR; canvas.height=h*DPR; canvas.style.height=h+'px'; ctx.setTransform(1,0,0,1,0,0); ctx.scale(DPR,DPR) }
    resize(); window.addEventListener('resize', resize)
    const dots=Array.from({length:60}).map(()=>({ x:Math.random()*w, y:Math.random()*h, vx:(Math.random()-.5)*0.6, vy:(Math.random()-.5)*0.6 }))
    function step(){
      ctx.clearRect(0,0,w,h)
      for(const d of dots){
        d.x+=d.vx; d.y+=d.vy
        if(d.x<0||d.x>w) d.vx*=-1
        if(d.y<0||d.y>h) d.vy*=-1
      }
      for(let i=0;i<dots.length;i++){
        for(let j=i+1;j<dots.length;j++){
          const a=dots[i], b=dots[j]
          const dx=a.x-b.x, dy=a.y-b.y, dist=Math.hypot(dx,dy)
          if(dist<90){
            const alpha = 1 - dist/90
            ctx.strokeStyle = `rgba(14,165,233,${alpha*0.6})`
            ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke()
          }
        }
      }
      for(const d of dots){
        ctx.fillStyle='rgba(14,165,233,0.9)'
        ctx.beginPath(); ctx.arc(d.x,d.y,1.5,0,Math.PI*2); ctx.fill()
      }
      raf=requestAnimationFrame(step)
    }
    raf=requestAnimationFrame(step)
    return ()=>{ cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  },[])
  return <canvas ref={ref} style={{width:'100%', display:'block', borderRadius:12}}/>
}

function Chip({label,onClick}){
  return <button onClick={onClick} className="btn-ghost" style={{padding:'6px 10px', borderRadius:999, fontSize:12}}>{label}</button>
}

export default function Home(){
  const nav = useNavigate()
  const [typing, setTyping] = useState('React Developer')
  const [dark,setDark] = useDarkMode()
  useReveal()

  // Live search state (demo)
  const [searchTitle,setSearchTitle] = useState('Frontend React Developer')
  const [searchLoc,setSearchLoc] = useState('Bengaluru')
  const [results,setResults] = useState([])

  function doSearch(){
    try {
      const jobs = read('hh_jobs', []) || []
      const qt = (searchTitle || '').toLowerCase()
      const ql = (searchLoc || '').toLowerCase()
      const filtered = jobs.filter(j => {
        const matchesTitle = !qt || (j.title||'').toLowerCase().includes(qt)
        const matchesLoc = !ql || (j.location||'').toLowerCase().includes(ql)
        return matchesTitle && matchesLoc
      }).map(j => ({
        t: j.title,
        c: j.company,
        m: `${j.location} • ${j.salary||''}`
      }))
      setResults(filtered.slice(0,5))
    } catch { setResults([]) }
  }

  useEffect(()=>{
    const roles = ['React Developer','Data Analyst','UI/UX Designer','Backend Engineer','Marketing Manager']
    let i=0
    const id = setInterval(()=>{ i=(i+1)%roles.length; setTyping(roles[i]) }, 1500)
    return ()=>clearInterval(id)
  },[])

  return (
    <div>
      {/* HEADER */}
      <header className="container-p" style={{padding:'16px 0', display:'flex', alignItems:'center', gap:12}}>
        <div className="h2" style={{fontWeight:800}}>HireHorizonHub</div>
        <div style={{marginLeft:'auto', display:'flex', gap:8}}>
          <button className="btn-ghost" onClick={()=>setDark(d=>!d)}>{dark?'☀️ Light':'🌙 Dark'}</button>
          <Link to="/community" className="btn-ghost">Community</Link>
          <Link to="/login" className="btn-ghost">Plans</Link>
        <Link to="/login" className="btn-ghost">Login</Link>
          <Link to="/signup" className="btn-ghost">Plans</Link>
        <Link to="/signup" className="btn">Sign up</Link>
        </div>
      </header>

      {/* HERO */}
      <section className="container-p section reveal">
        <div className="hero card tilt" style={{padding:28}}>
          <div className="blob b1"></div><div className="blob b2"></div>
          <div className="hero-grid">
            <div>
              <span className="badge">✨ Smart matching + fast apply</span>
              <h1 className="h2" style={{fontSize:36, marginTop:10}}>Land your next role faster</h1>
              <p style={{opacity:.8, marginTop:8}}>A modern Indian job portal with <b>Match%</b> and recruiter pipelines. Beautiful, fast, and community-driven.</p>
              <div style={{display:'flex', gap:8, marginTop:14, flexWrap:'wrap'}}>
                <button className="btn" onClick={()=>nav('/signup?as=candidate')}>I’m a Candidate</button>
                <button className="btn-ghost" onClick={()=>nav('/signup?as=employer')}>I’m a Recruiter</button>
                <Link to="/jobs" className="btn-ghost">Browse Jobs</Link>
              </div>
              <div style={{display:'flex', gap:8, marginTop:14, flexWrap:'wrap'}}>
                <span className="pill">Trending: <b>{typing}</b></span>
                <span className="pill">Avg. time-to-apply <b>~60s</b></span>
                <span className="pill">Community posts <b>2k+</b></span>
              </div>
            </div>
            <div>
              <div className="hero-demo">
                <div style={{fontSize:12,opacity:.7, marginBottom:6}}>Live Search (demo)</div>
                <div className="hero-inputs">
                  <input className="input" value={searchTitle} onChange={e=>setSearchTitle(e.target.value)} placeholder="Job title" />
                  <select className="input" value={searchLoc} onChange={e=>setSearchLoc(e.target.value)}>
                    {['Bengaluru','Hyderabad','Pune','Delhi NCR','Remote'].map(loc=>(<option key={loc} value={loc}>{loc}</option>))}
                  </select>
                  <button className="btn" onClick={doSearch}>Search</button>
                </div>
                <div style={{marginTop:10, display:'grid', gap:8}}>
                  {results.length===0? (
                    <div style={{fontSize:12,opacity:.7}}>No results. Use the search above.</div>
                  ) : (
                    results.map((j,i)=>(
                      <div key={i} className="card" style={{padding:10, borderRadius:12, border:'1px solid var(--border)'}}>
                        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                          <div>
                            <div style={{fontWeight:600}}>{j.t}</div>
                            <div style={{fontSize:12,opacity:.7}}>{j.c}</div>
                          </div>
                          <div className="pill">{j.m}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
          <div style={{marginTop:16}}><Particles/></div>
        </div>
      </section>

      {/* FEATURES (growth-oriented) */}
      <section className="container-p section reveal">
        <div className="feature-grid">
          <div className="feature tilt">
            <div className="dot"></div>
            <div className="h2">Smart Match%</div>
            <p style={{opacity:.8}}>We compare your skills with job tags to compute a transparent match score.</p>
          </div>

          <div className="feature tilt" onClick={()=>nav('/signup?as=candidate')} style={{cursor:'pointer'}}>
            <div className="dot"></div>
            <div className="h2">Instant Job Alerts</div>
            <p style={{opacity:.8}}>Get email alerts for roles that match your skills & location. Zero spam.</p>
            <div style={{marginTop:8,fontSize:12,opacity:.7,textDecoration:'underline'}}>Create alert</div>
          </div>

          <div className="feature tilt" onClick={()=>nav('/jobs')} style={{cursor:'pointer'}}>
            <div className="dot"></div>
            <div className="h2">Top Companies Hiring</div>
            <p style={{opacity:.8}}>Explore featured employers and active openings this week.</p>
            <div style={{marginTop:8,fontSize:12,opacity:.7,textDecoration:'underline'}}>Browse jobs</div>
          </div>
        </div>
      </section>

      {/* DOMAIN CARDS */}
      <section className="container-p section reveal">
        <h2 className="h2" style={{marginBottom:12}}>Popular Domains</h2>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(160px,1fr))',gap:12}}>
          {['IT & Software','Data Science','Marketing','Finance','Design'].map((d,i)=>(
            <div key={i} className="card tilt" style={{padding:16,cursor:'pointer'}} onClick={()=>nav('/jobs?domain='+encodeURIComponent(d))}>
              <div style={{fontWeight:600, marginBottom:4}}>{d}</div>
              <div style={{fontSize:12,opacity:.7}}>Explore jobs in {d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED JOBS */}
      <section className="container-p section reveal">
        <h2 className="h2" style={{marginBottom:12}}>Featured Jobs</h2>
        <HomeJobList />
      </section>

      {/* TRENDING SKILLS */}
      <section className="container-p section reveal">
        <h2 className="h2" style={{marginBottom:12}}>Trending Skills</h2>
        <div style={{display:'flex', flexWrap:'wrap', gap:8}}>
          {['React','Node','Python','SQL','SEO','Figma','AWS','Power BI'].map(s=>(
            <Chip
              key={s}
              label={s}
              onClick={()=>nav('/jobs?domain='+encodeURIComponent(
                s==='SEO' ? 'Marketing' :
                s==='Figma' ? 'Design' :
                (['React','Node','Python','SQL','AWS'].includes(s) ? 'IT & Software' : 'Data Science')
              ))}
            />
          ))}
        </div>
      </section>

      {/* LOGO MARQUEE */}
      <section className="container-p section reveal">
        <div className="card">
          <div className="marquee">
            <div className="track">
              {['TechNova','DataCraft','DevUp','CloudYatra','FinSwift','AdTechly','TechNova','DataCraft','DevUp','CloudYatra','FinSwift','AdTechly'].map((n,i)=>(
                <div key={i} className="logo-chip">{n}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container-p section reveal">
        <div className="testi">
          {[
            {q:'The Match% was spot on — saved me hours.', a:'Priya, SDE-1'},
            {q:'Pipeline + notes made our hiring day 2x faster.', a:'Akhilesh, Recruiter'},
            {q:'The UI and speed are great.', a:'Rohit, Analyst'}
          ].map((t,i)=>(
            <div key={i} className="quote tilt"><div>{t.q}</div><div style={{marginTop:8, fontSize:12, opacity:.7}}>— {t.a}</div></div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-p section reveal">
        <div className="cta tilt">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center', flexWrap:'wrap', gap:12}}>
            <div><div className="h2" style={{margin:0}}>Ready to get started?</div><div style={{opacity:.8}}>Join free. Upgrade anytime.</div></div>
            <div>
              <Link to="/signup" className="btn" style={{marginRight:8}}>Create account</Link>
              <Link to="/login" className="btn-ghost">Plans</Link>
        <Link to="/login" className="btn-ghost">Login</Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="container-p" style={{padding:'24px 0', opacity:.8, fontSize:12}}>
        <div style={{display:'flex', flexWrap:'wrap', gap:12, justifyContent:'space-between'}}>
          <div>
            <div style={{fontWeight:600}}>HireHorizonHub</div>
            <div style={{fontSize:12, marginTop:4}}>Building bridges between candidates and recruiters.</div>
          </div>
          <div style={{display:'flex',gap:16}}>
            <a href="#" className="btn-ghost" style={{fontSize:12,padding:4}}>About</a>
            <a href="#" className="btn-ghost" style={{fontSize:12,padding:4}}>Contact</a>
            <a href="/community" className="btn-ghost" style={{fontSize:12,padding:4}}>Community</a>
          </div>
        </div>
        <div style={{marginTop:12}}>© {new Date().getFullYear()} HireHorizonHub — Demo build</div>
      </footer>
    </div>
  )
}

/** Home jobs snippet (unchanged) */
function HomeJobList(){
  const nav = useNavigate()
  const jobs = recruiterApi.allJobs().slice(0,6)
  function handleApply(j){
    const me = auth.me()
    if(!me){ nav('/signup?as=candidate'); return }
    nav('/jobs')
  }
  if(jobs.length===0){ return <div style={{fontSize:14,opacity:.7}}>No jobs yet. Recruiters will post soon.</div> }
  return (
    <div style={{display:'grid',gap:8}}>
      {jobs.map(j => (
        <div key={j.id} className="card" style={{padding:12}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div>
              <div className="h2" style={{margin:0}}>{j.title}</div>
              <div style={{fontSize:12,opacity:.7}}>{j.company} · {j.location} · {j.type} · {j.salary}</div>
            </div>
            <div style={{display:'flex',gap:6}}>
              <button className="btn-ghost" onClick={()=>nav('/jobs')}>View</button>
              <button className="btn" onClick={()=>handleApply(j)}>Apply</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
