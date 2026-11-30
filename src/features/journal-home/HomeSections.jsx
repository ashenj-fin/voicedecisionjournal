import React from 'react';
import {Mic,Check,BookOpen,ArrowUpRight,CalendarDays} from 'lucide-react';

export function HowItWorks(){
 const steps=[
  {icon:Mic,title:'Speak your decision',text:'Say what you’re deciding and why. Add a company or a photo if it helps.',note:'Act, wait or stop. It is still a decision.'},
  {icon:Check,title:'Check your words',text:'Read the transcript, correct anything misheard, then save your reason.',note:'You decide what gets saved.'},
  {icon:BookOpen,title:'Return with perspective',text:'Find the date in your calendar. Compare your earlier reason with what happened next.',note:'Keep the original. Record what changed.'},
 ];
 return <section className="home-section how-section" id="how-it-works" aria-labelledby="how-title">
   <div className="section-heading centered"><span className="eyebrow">How it works</span><h2 id="how-title">Speak. Remember. <span>Follow through.</span></h2><p>A short note now. A clearer memory when you decide again.</p></div>
   <div className="how-grid">{steps.map(({icon:Icon,title,text,note},i)=><article className="how-card" key={title}>
     <span className="step-number">{i+1}</span><span className="step-icon"><Icon size={25}/></span><h3>{title}</h3><p>{text}</p><small>{note}</small>
   </article>)}</div>
 </section>;
}
export function DecisionPreview(){
 return <div className="decision-preview" aria-label="Illustrative decision, not a saved entry">
   <div className="preview-top"><span><Mic size={16}/> YOUR WORDS, BEFORE THE OUTCOME</span><small>Illustrative example</small></div>
   <blockquote>“I’ll wait for the results. I want to see whether sales recover.”</blockquote>
   <div className="preview-bottom"><span><Check size={16}/> Your reason, before the outcome</span><span><CalendarDays size={16}/> Return when it matters</span></div>
 </div>;
}
export function NextDecision({onRecord}){
 return <section className="home-section final-record" aria-labelledby="final-title"><span className="eyebrow">Your next decision</span><h2 id="final-title">Keep the reason while it’s fresh.</h2><p>A few words are enough. Speak, check and save.</p><button className="primary" onClick={onRecord}><Mic size={18}/> Record my next decision <ArrowUpRight size={18}/></button><small>Your words today. Your perspective tomorrow.</small></section>;
}
export function FutureSelf({onJournal,hasEntries}){
 return <section className="home-section future-section" aria-labelledby="future-title">
   <div className="section-heading centered"><span className="language-note">English · हिन्दी · తెలుగు*</span><span className="eyebrow">A note to your future self</span><h2 id="future-title">Before your next decision,<br/><span>remember your last reason.</span></h2><p>When a price moves or results arrive, return to what you believed before you knew the outcome.</p></div>
   <DecisionPreview/>
   <p className="future-reflection">What did I believe then? What has changed now? Keep your later reflection beside your original reason.</p>
   {hasEntries&&<button className="text-button" onClick={onJournal}>Revisit my decisions <ArrowUpRight size={18}/></button>}
   <div className="capability-strip" aria-label="Journal capabilities"><span><Mic size={17}/> Voice or text</span><span><Check size={17}/> Check before saving</span><span><CalendarDays size={17}/> A calendar of decisions</span></div>
   <small className="language-footnote">* Telugu and mixed-language recognition are experimental. Check your transcript before saving.</small>
 </section>;
}
