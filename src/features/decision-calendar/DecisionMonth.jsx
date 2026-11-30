import React from 'react';
import {ChevronLeft,ChevronRight,Paperclip} from 'lucide-react';
import {groupDecisions,monthDays,todayKey} from './calendar.js';
export default function DecisionMonth({entries,month,day,onDay,onMonth,onToday,onLatest,onEntry,locale='en',hasAny}){
 const {offset,keys}=monthDays(month),groups=groupDecisions(entries),today=todayKey(),language=locale==='hi'?'hi-IN':'en-IN';
 const count=keys.reduce((n,k)=>n+(groups[k]?.length||0),0);
 return <section className="calendar paper decision-month" aria-label="Saved decision calendar">
  <div className="calendar-top">
   <div className="calendar-navigation"><button className="icon-button" aria-label="Previous month" onClick={()=>onMonth(-1)}><ChevronLeft size={20}/></button><button className="icon-button" aria-label="Next month" onClick={()=>onMonth(1)}><ChevronRight size={20}/></button><button className="secondary calendar-today" onClick={onToday}>Today</button></div>
   <h2>{new Date(`${month}-15T12:00:00`).toLocaleDateString(language,{month:'long',year:'numeric'})}</h2>
   <span className="muted">{count} {count===1?'decision':'decisions'} this month</span>
  </div>
  <p className="calendar-help">Select a day to see its decisions below. Open an entry to read your words and attachments.</p>
  <div className="calendar-grid">
   {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><span className="weekday" key={d}>{d}</span>)}
   {Array.from({length:offset},(_,i)=><div className="calendar-blank" key={`blank-${i}`} aria-hidden="true"/>)}
   {keys.map(key=>{const items=groups[key]||[];return <div key={key} className={`calendar-day ${items.length?'has-entry':''} ${day===key?'selected-day':''}`}>
    <button className="calendar-date" aria-label={`${key}, ${items.length} ${items.length===1?'decision':'decisions'}`} aria-pressed={day===key} aria-current={key===today?'date':undefined} onClick={()=>onDay(day===key?'':key)}><span>{Number(key.slice(-2))}</span><small className="day-count">{items.length?`${items.length} saved`:''}</small></button>
    <div className="calendar-events">{items.slice(0,2).map(e=><button key={e.id} className={`calendar-event ${e.example?'example-event':''}`} onClick={()=>onEntry(e)} title={e.decision} aria-label={`Open decision: ${e.decision}${e.attachments?.length?', has attachments':''}`}>
     <span className="event-meta">{new Date(e.committedAt).toLocaleTimeString(language,{hour:'2-digit',minute:'2-digit',timeZone:e.example?'Asia/Kolkata':undefined})}{e.attachments?.length>0&&<Paperclip size={12} aria-hidden="true"/>}{e.example&&' · Demo'}</span><strong>{e.asset?.symbol?`${e.asset.symbol} · `:''}{e.decision}</strong>
    </button>)}{items.length>2&&<button className="calendar-more" onClick={()=>onDay(key)}>+{items.length-2} more</button>}</div>
   </div>;})}
  </div>
  {!count&&<div className="month-empty"><p>{hasAny?'No saved decisions match this month.':'Your confirmed decisions will appear here. Drafts appear after you choose Save decision.'}</p>{hasAny&&<button className="text-button" onClick={onLatest}>Go to latest saved decision</button>}</div>}
 </section>;
}
