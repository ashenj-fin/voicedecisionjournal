import {dateKey} from '../../domain.js';
export const todayKey=(now=new Date())=>dateKey({committedAt:now.toISOString()});
export function latestDay(entries,now=new Date()){
 const latest=[...entries].sort((a,b)=>b.committedAt.localeCompare(a.committedAt))[0];
 return latest?dateKey(latest):todayKey(now);
}
export function monthDays(month){
 const [year,n]=month.split('-').map(Number),first=new Date(year,n-1,1,12);
 return {offset:(first.getDay()+6)%7,keys:Array.from({length:new Date(year,n,0).getDate()},(_,i)=>`${month}-${String(i+1).padStart(2,'0')}`)};
}
export function groupDecisions(entries){
 const days={};
 for(const entry of [...entries].sort((a,b)=>a.committedAt.localeCompare(b.committedAt))){const key=dateKey(entry);(days[key]??=[]).push(entry);}
 return days;
}
