import React,{useLayoutEffect,useRef} from 'react';
import {C,HEADING} from './ui';

export default function DeleteDraftDialog({title,cancel,remove}:{title:string;cancel:()=>void;remove:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{const dialog=ref.current!;dialog.showModal();return ()=>dialog.close();},[]);
  const button:React.CSSProperties={padding:'12px 16px',minHeight:46,borderRadius:10,font:'inherit',fontWeight:600,cursor:'pointer'};
  return <dialog className="telly-delete-draft" ref={ref} aria-labelledby="delete-draft-title" aria-describedby="delete-draft-note" onCancel={e=>{e.preventDefault();cancel();}} onClick={e=>{if(e.target===ref.current)cancel();}} style={{width:'min(340px, calc(100vw - 40px))',padding:0,border:0,borderRadius:18,background:C.paper,color:C.ink,boxShadow:'0 12px 42px #26261c33',fontFamily:'system-ui'}}>
    <style>{'.telly-delete-draft::backdrop{background:rgba(38,38,28,.44)}'}</style>
    <div style={{padding:22}}><h2 id="delete-draft-title" style={{margin:'0 0 8px',fontSize:21,lineHeight:'28px',fontFamily:HEADING,fontWeight:400,letterSpacing:-0.2}}>Delete this draft?</h2>
    <p id="delete-draft-note" style={{margin:'0 0 20px',lineHeight:1.45}}>“{title}” will be removed from All posts.</p>
    <div style={{display:'flex',gap:8}}><button autoFocus onClick={cancel} style={{...button,flex:1,border:'1px solid '+C.line,background:C.paper,color:C.ink}}>Keep draft</button>
    <button onClick={remove} style={{...button,flex:1,border:0,background:C.clayText,color:C.paper}}>Delete draft</button></div></div>
  </dialog>;
}
