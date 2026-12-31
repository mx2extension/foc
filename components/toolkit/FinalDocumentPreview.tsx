'use client'
import {useEffect,useRef,useState} from 'react'
import {downloadPrice,type DownloadTier} from '@/lib/campus-templates'
import type {CheckoutPayload} from './ToolkitCheckout'

type PreviewResult={image:string;page:number;total:number}
export default function FinalDocumentPreview({payload,tier:initialTier,onClose,onPurchase}:{payload:CheckoutPayload;tier:DownloadTier;onClose:()=>void;onPurchase:(tier:DownloadTier)=>void}){
 const [tier,setTier]=useState(initialTier)
 const [page,setPage]=useState(1)
 const [result,setResult]=useState<PreviewResult|null>(null)
 const [error,setError]=useState('')
 const [loading,setLoading]=useState(true)
 const [retry,setRetry]=useState(0)
 const [zoom,setZoom]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const scroll=useRef<HTMLDivElement>(null)
 const cache=useRef(new Map<string,PreviewResult>())
 useEffect(()=>{
  const el=dialog.current
  if(!el)return
  el.showModal()
  return ()=>{if(el.open)el.close()}
 },[])
 useEffect(()=>{
  const controller=new AbortController()
  const key=tier+':'+page
  const cached=cache.current.get(key)
  setError('')
  setResult(cached||null)
  setLoading(!cached)
  scroll.current?.scrollTo({top:0,left:0})
  if(cached)return ()=>controller.abort()
  async function load(){
   try{
    const snapshot=tier==='branded'?{...payload,image:'',photo:'',watermark:''}:payload
    const res=await fetch('/api/toolkit/download',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:controller.signal,body:JSON.stringify({action:'preview',tier,page,payload:JSON.stringify(snapshot)})})
    const data=await res.json()
    if(!res.ok)throw new Error(data.error||'Preview unavailable.')
    if(typeof data.image!=='string'||!data.image.startsWith('data:image/jpeg;base64,')||!Number.isInteger(data.total)||data.total<1||!Number.isInteger(data.page))throw new Error('Invalid preview response.')
    if(controller.signal.aborted)return
    if(cache.current.size>=12)cache.current.delete(cache.current.keys().next().value!)
    cache.current.set(key,data)
    setResult(data)
   }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'Could not load the preview.')}
   finally{if(!controller.signal.aborted)setLoading(false)}
  }
  void load()
  return ()=>controller.abort()
 },[payload,tier,page,retry])
 function choose(next:DownloadTier){
  if(next===tier)return
  setResult(null);setLoading(true);setError('');setPage(1);setTier(next)
 }
 function go(next:number){
  setResult(null);setLoading(true);setError('');setPage(next)
 }
 const price=downloadPrice(payload.slug,tier)
 const hasUploads=!!(payload.image||payload.photo||payload.watermark)
 return <dialog ref={dialog} className="foc-final-preview" aria-labelledby="foc-final-title" onCancel={e=>{e.preventDefault();onClose()}}>
  <header className="foc-final-head">
   <div><h2 id="foc-final-title">Preview your document</h2><p>Choose the version you want to download.</p></div>
   <button type="button" className="campus-outline foc-final-close" onClick={onClose} aria-label="Close preview">×</button>
  </header>
  <div className="foc-final-options" role="group" aria-label="Download version">
   {(['clean','branded'] as const).map(option=><button type="button" key={option} aria-pressed={tier===option} className={'foc-final-option '+(tier===option?'is-active':'')} onClick={()=>choose(option)}>
    <span>{option==='clean'?'Professional':'FOC branded'}</span><strong>₦{downloadPrice(payload.slug,option).toLocaleString()}</strong>
    <small>{option==='clean'?'No FOC branding':'With FOC seal'}</small>
   </button>)}
  </div>
  <div className="foc-final-note"><span>{tier==='clean'?(hasUploads?'Your uploaded branding is included.':'No FindOneCampus watermark.'):(hasUploads?'FOC seal only; uploaded images are excluded.':'Includes the FindOneCampus seal.')}</span><button type="button" className="campus-text-button" disabled={!result||loading} aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}>{zoom?'Fit page':'Zoom in'}</button></div>
  <div ref={scroll} className={'foc-final-stage '+(zoom?'is-zoomed':'')} aria-busy={loading}>
   {loading?<p role="status"><i className="fas fa-spinner fa-spin" aria-hidden="true"/> Preparing preview…</p>:error?<div role="alert"><p>{error}</p><button className="campus-outline" type="button" onClick={()=>{setLoading(true);setRetry(n=>n+1)}}>Retry preview</button></div>:result&&<img draggable={false} src={result.image} alt={`Preview of page ${result.page} of ${result.total}`}/>}
  </div>
  <footer className="foc-final-footer">
   <div className="foc-final-pages">
    <button className="campus-outline" type="button" disabled={loading||!result||page<=1} onClick={()=>go(page-1)} aria-label="Previous page">‹</button>
    <span>{result?`Page ${result.page} of ${result.total}`:'Page '+page}</span>
    <button className="campus-outline" type="button" disabled={loading||!result||page>=result.total} onClick={()=>go(page+1)} aria-label="Next page">›</button>
   </div>
   <p className="foc-final-caption">The “PREVIEW ONLY” mark is not included in the purchased PDF.</p>
   <button type="button" className="campus-action" disabled={loading||!result||!!error} onClick={()=>onPurchase(tier)}>Continue to payment · ₦{price.toLocaleString()}</button>
  </footer>
 </dialog>
}
