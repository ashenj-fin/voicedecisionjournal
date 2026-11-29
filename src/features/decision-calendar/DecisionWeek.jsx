import React from 'react';
import {CalendarDays} from 'lucide-react';
import {dateKey} from '../../domain.js';
export default function DecisionWeek({entry,entries,onDay,onMonth}) {
  const selected=dateKey(entry), d=new Date(`${selected}T12:00:00`);
  const start=new Date(d);start.setDate(d.getDate()-(d.getDay()+6)%7);
  const keys=Array.from({length:7},(_,i)=>{const day=new Date(start);day.setDate(start.getDate()+i);return {day,key:`${day.getFullYear()}-${String(day.getMonth()+1).padStart(2,'0')}-${String(day.getDate()).padStart(2,'0')}`};});
  return <section className="decision-week" aria-label="Decision calendar">
    <div className="week-heading"><strong><CalendarDays size={17}/> Decision calendar</strong><button className="text-button" onClick={()=>onMonth(selected.slice(0,7))}>Open month</button></div>
    <p>{d.toLocaleDateString('en-IN',{month:'long',year:'numeric'})} · Your saved decision is highlighted</p>
    <div className="week-days">{keys.map(({day,key})=>{
      const count=entries.filter(e=>dateKey(e)===key).length;
      return <button key={key} className={key===selected?'current':''} aria-current={key===selected?'date':undefined} aria-label={`${day.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}, ${count} ${count===1?'decision':'decisions'}`} onClick={()=>onDay(key)}>
        <span>{day.toLocaleDateString('en-IN',{weekday:'short'})}</span><strong>{day.getDate()}</strong><small>{count?`${count} saved`:'—'}</small>
      </button>;
    })}</div>
  </section>;
}
