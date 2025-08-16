import React, { useMemo, useState } from 'react'
import ConnectButton from '../components/ConnectButton'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { recruiterApi } from '../services/recruiterApi'
import { read, premium } from '../services/store'
const COLUMNS_PREMIUM = ['applied','shortlisted','interview','offer','hired','rejected']
const COLUMNS_FREE = ['applied','shortlisted']
export default function RecruiterPipeline(){
  const appsMap = read('hh_apps', {})
  const isPro = premium.isEnabled()
  const cols = isPro? COLUMNS_PREMIUM : COLUMNS_FREE
  const data = useMemo(()=>{
    const byStatus = Object.fromEntries(cols.map(c=>[c,[]]))
    Object.entries(appsMap).forEach(([jid,arr])=>{
      arr.forEach(a=>{
        const st=(a.status||'applied').toLowerCase()
        if(byStatus[st]) byStatus[st].push({ ...a, jid })
      })
    })
    return byStatus
  }, [appsMap,isPro])
  const [state,setState]=useState(data)
  function onDragEnd(result){
    const {source,destination} = result; if(!destination) return
    const from=source.droppableId,to=destination.droppableId
    if(from===to && source.index===destination.index) return
    if(!isPro && !COLUMNS_FREE.includes(to)){ alert('Upgrade to use full pipeline'); return }
    const next={...state}; const item=next[from].splice(source.index,1)[0]; item.status=to; next[to].splice(destination.index,0,item); setState(next)
    const apps = read('hh_apps', {}); const list=apps[item.jid]||[]; apps[item.jid]=list.map(a=> a.email===item.email ? {...a, status: to} : a ); localStorage.setItem('hh_apps', JSON.stringify(apps))
  }
  return <div className="container-p" style={{padding:'24px 0'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h1 className="h2">Pipeline</h1>{!isPro && <button className="btn">Upgrade</button>}</div>
    <DragDropContext onDragEnd={onDragEnd}>
      <div style={{display:'grid',gridTemplateColumns:`repeat(${cols.length}, 1fr)`,gap:8}}>
        {cols.map(col=> (
          <Droppable droppableId={col} key={col}>
            {(provided)=>(
              <div ref={provided.innerRef} {...provided.droppableProps} className="card" style={{padding:8,minHeight:300}}>
                <div style={{fontWeight:600, marginBottom:6, textTransform:'capitalize'}}>{col}</div>
                {state[col]?.map((a,idx)=>(
                  <Draggable draggableId={a.jid+'_'+a.email} index={idx} key={a.jid+'_'+a.email}>
                    {(p)=>(<div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps} className="card" style={{padding:8, marginBottom:6}}>
                      <div style={{fontSize:14,fontWeight:600}}>{a.candidate?.name||a.email}</div>
                      <div style={{fontSize:12,opacity:.7}}>{a.email}</div>
                    </div>)}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  </div>
}
