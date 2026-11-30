import React,{useEffect,useRef,useState} from 'react';
import {Plus,ImagePlus} from 'lucide-react';
export default function AttachmentPicker({onChange,busy,recordingBusy,count=0,locale='en'}){
 const [open,setOpen]=useState(false),root=useRef(null),toggle=useRef(null),file=useRef(null);
 useEffect(()=>{
  if(!open)return;
  const outside=e=>{if(!root.current?.contains(e.target))setOpen(false);};
  const escape=e=>{if(e.key==='Escape'){e.preventDefault();setOpen(false);toggle.current?.focus();}};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
 },[open]);
 return <div className="attachment-picker" ref={root}>
  <button ref={toggle} type="button" className="icon-button attach" disabled={busy} aria-label={locale==='hi'?'अटैचमेंट जोड़ें':'Add attachment'} aria-expanded={open} aria-controls="attachment-options" onClick={()=>setOpen(v=>!v)}><Plus size={21} aria-hidden="true"/></button>
  {open&&<div className="attachment-options" id="attachment-options" role="group" aria-label="Attachment options">
   <button type="button" aria-label="Add photo or screenshot" disabled={recordingBusy||count>=3} onClick={()=>{file.current?.click();setOpen(false);}}><ImagePlus size={23} aria-hidden="true"/><span><strong>Add photo or screenshot</strong><small>Attach context to this decision</small></span></button>
   <p>{recordingBusy?'Finish recording or processing, then choose a photo.':count>=3?'Three images attached. Remove one to add another.':'JPEG, PNG or WebP · up to 5 MB each · 3 images'}</p>
   <small>Saved with your words. Image contents aren’t analysed.</small>
  </div>}
  <input ref={file} hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={onChange}/>
 </div>;
}
