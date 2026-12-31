'use client'
import {useRef,useState} from 'react'
import {downloadPrice,type DownloadTier} from '@/lib/campus-templates'
export type CheckoutPayload={slug:string;draft:unknown;template:string;accent:string;background:string;image:string;photo:string;watermark:string}
type Attempt={token:string;reference:string;payload:string}
async function request(body:unknown){return fetch('/api/toolkit/download',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'})}
async function digest(s:string){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(d)).map(a=>a.toString(16).padStart(2,'0')).join('')}
export default function ToolkitCheckout({payload,tier,onClose,onDownloaded}:{payload:CheckoutPayload;tier:DownloadTier;onClose:()=>void;onDownloaded:()=>void}){
 const [email,setEmail]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[attempt,setAttempt]=useState<Attempt|null>(null),[done,setDone]=useState(false)
 const active=useRef(false),paidFile=useRef<Blob|null>(null)
 const price=downloadPrice(payload.slug,tier)
 async function retrieve(a:Attempt){
  if(active.current)return;active.current=true;setBusy(true);setError('')
  try{const res=await request({action:'download',token:a.token,payload:a.payload});if(!res.ok){const e=await res.json();throw new Error(e.error||'Download not ready.')}
   const blob=await res.blob();paidFile.current=blob;const url=URL.createObjectURL(blob),link=document.createElement('a')
   link.href=url;link.download=payload.slug+'.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(url),15000);setDone(true);onDownloaded()
  }catch(e){setError(e instanceof Error?e.message:'Something went wrong. Retry your download.')}finally{active.current=false;setBusy(false)}
 }
 async function begin(e:React.FormEvent){e.preventDefault();if(active.current||attempt)return;active.current=true;setBusy(true);setError('')
  try{
   const key=process.env.NEXT_PUBLIC_FLW_PUBLIC_KEY,checkout=(window as any).FlutterwaveCheckout
   if(!key||typeof checkout!=='function')throw new Error('Payment service is not ready. Refresh the page and try again.')
   const snapshot=JSON.stringify(payload),hash=await digest(snapshot),res=await request({action:'create',slug:payload.slug,tier,hash,email:email.trim().toLowerCase()})
   const result=await res.json();if(!res.ok)throw new Error(result.error||'Could not start checkout.')
   const a={token:result.token,reference:result.reference,payload:snapshot};setAttempt(a)
   const modal=checkout({public_key:key,tx_ref:a.reference,amount:result.amount,currency:'NGN',payment_options:'card,banktransfer,ussd',customer:{email:email.trim().toLowerCase()},customizations:{title:'FindOneCampus',description:'Professional document download'},callback:()=>{active.current=false;modal?.close?.();void retrieve(a)},onclose:()=>{if(active.current){active.current=false;setBusy(false)} }})
  }catch(e){setError(e instanceof Error?e.message:'Checkout failed.');active.current=false;setBusy(false)}
 }
 return <div className="foc-tk-overlay" role="presentation">
 <section className="foc-tk-modal" role="dialog" aria-modal="true" aria-labelledby="tk-payment-title">
  <button className="campus-outline foc-tk-close" type="button" disabled={busy} aria-label="Close payment" onClick={()=>{if(attempt&&!done&&!window.confirm('Close checkout? If you have paid, retry the download first and keep your payment reference.'))return;onClose()}}>×</button>
  <h2 id="tk-payment-title">{done?'Your PDF is ready':'Download your document'}</h2>
  <p className="foc-tk-price">₦{price.toLocaleString()}</p>
  <p className="campus-small">{tier==='branded'?'Half-price download with the FindOneCampus watermark. Your uploaded logo, photograph and custom watermark will not be included.':'Full-price download without FindOneCampus branding, including your permitted logo, photograph and custom watermark.'} No account required. Your document is processed temporarily after payment and is not stored by the Toolkit.</p>
  {!attempt&&<form onSubmit={begin}><label className="campus-field"><span>Email for payment receipt</span><input autoFocus className="campus-input" type="email" required value={email} onChange={e=>setEmail(e.target.value)} maxLength={254}/></label><button type="submit" className="campus-action" disabled={busy}>{busy?'Opening checkout…':'Pay ₦'+price.toLocaleString()}</button></form>}
  {attempt&&<div><p className="campus-small" style={{overflowWrap:'anywhere'}}>Payment reference: <strong>{attempt.reference}</strong></p><button type="button" className="campus-action" disabled={busy} onClick={()=>retrieve(attempt)}>{busy?'Checking payment…':done?'Download again':'Retry download'}</button>{!done&&<p className="campus-small">If payment was cancelled or is still pending, check your Flutterwave receipt before starting another payment.</p>}</div>}
  {done&&payload.slug==='business-name'&&<button type="button" className="campus-outline" disabled={busy} onClick={async()=>{if(!paidFile.current)return;setBusy(true);setError('');try{const {saveLogoPng}=await import('@/lib/campus-logo-png');await saveLogoPng(paidFile.current,tier==='branded'?'business-logo-branded':'business-logo')}catch{setError('PNG export is unavailable in this browser. Your PDF is still ready.')}finally{setBusy(false)}}}>Download PNG (1800 px)</button>}
  {error&&<p role="alert" className="foc-tk-error">{error}</p>}
 </section></div>
}
