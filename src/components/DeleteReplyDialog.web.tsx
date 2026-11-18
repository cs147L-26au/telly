import React,{useLayoutEffect,useRef} from 'react';
import {C,HEADING} from './ui';
type Props={recipient:string;cancel:()=>void;remove:()=>void};
export default function DeleteReplyDialog({recipient,cancel,remove}:Props){
  const ref=useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  const button:React.CSSProperties={padding:'12px 16px',minHeight:46,borderRadius:10,font:'inherit',fontWeight:600,cursor:'pointer'};
  return <dialog className="telly-delete-dialog" ref={ref} aria-labelledby="delete-reply-title" aria-describedby="delete-reply-note" onCancel={e=>{e.preventDefault();cancel();}} onClick={e=>{if(e.target===ref.current)cancel();}} style={{width:'min(320px, calc(100vw - 40px))',padding:0,border:0,borderRadius:18,background:C.paper,color:C.ink,boxShadow:'0 12px 42px #26261c33',fontFamily:'system-ui'}}>
    <style>{'.telly-delete-dialog::backdrop{background:rgba(38,38,28,.44)}'}</style>
    <div style={{padding:22}}><h2 id="delete-reply-title" style={{margin:'0 0 8px',fontSize:21,lineHeight:'28px',fontFamily:HEADING,fontWeight:400,letterSpacing:-0.2}}>Delete reply to @{recipient}?</h2>
    <p id="delete-reply-note" style={{margin:'0 0 20px',lineHeight:1.45}}>Their question will return to Inbox.</p>
    <div style={{display:'flex',gap:8}}><button autoFocus onClick={cancel} style={{...button,flex:1,border:'1px solid '+C.line,background:C.paper,color:C.ink}}>Keep reply</button>
    <button onClick={remove} style={{...button,flex:1,border:0,background:C.clayText,color:C.paper}}>Delete reply</button></div></div>
  </dialog>;
}
