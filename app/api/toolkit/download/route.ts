import {NextResponse} from 'next/server'
import {createHash,createHmac,randomUUID,timingSafeEqual} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {getTool} from '@/lib/campus-toolkit'
import {buildDocument,emptyDraft,fieldValues} from '@/lib/campus-documents'
import {downloadPrice,templateFor,safeColour,organisationLogoAllowed,photoAllowed,watermarkAllowed} from '@/lib/campus-templates'
import {renderPdf,pdfFilename} from '@/lib/campus-pdf-render'
import {rasterPreview} from '@/lib/campus-preview-render'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'no-store'}
const fail=(error:string,status=400)=>NextResponse.json({error},{status,headers})
const hex=(s:string)=>createHash('sha256').update(s).digest('hex')
const sign=(s:string,key:string)=>createHmac('sha256',key).update('foc-toolkit-v1:'+s).digest('hex')
const eq=(a:string,b:string)=>a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
const safe=(x:unknown,max:number)=>typeof x==='string'&&x.length<=max?x:undefined
const emailOk=(s:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)&&s.length<=254
async function font(name:string){
 switch(name){
 case 'DejaVuSans.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/DejaVuSans.ttf'))).toString('base64')
 case 'DejaVuSans-Bold.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/DejaVuSans-Bold.ttf'))).toString('base64')
 case 'DejaVuSerif.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/DejaVuSerif.ttf'))).toString('base64')
 case 'DejaVuSerif-Bold.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/DejaVuSerif-Bold.ttf'))).toString('base64')
 case 'DejaVuSansCondensed.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/DejaVuSansCondensed.ttf'))).toString('base64')
 case 'DejaVuSansCondensed-Bold.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/DejaVuSansCondensed-Bold.ttf'))).toString('base64')
 case 'PlayfairDisplay_400Regular.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/PlayfairDisplay_400Regular.ttf'))).toString('base64')
 case 'PlayfairDisplay_700Bold.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/PlayfairDisplay_700Bold.ttf'))).toString('base64')
 case 'Jost_400Regular.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/Jost_400Regular.ttf'))).toString('base64')
 case 'Jost_700Bold.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/Jost_700Bold.ttf'))).toString('base64')
 case 'Raleway_400Regular.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/Raleway_400Regular.ttf'))).toString('base64')
 case 'Raleway_700Bold.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/Raleway_700Bold.ttf'))).toString('base64')
 case 'Caveat_400Regular.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/Caveat_400Regular.ttf'))).toString('base64')
 case 'Caveat_700Bold.ttf':return (await readFile(path.join(process.cwd(),'public/toolkit/Caveat_700Bold.ttf'))).toString('base64')
 default:throw new Error('Unknown font')
 }
}
export async function POST(request:Request){
 const secret=process.env.FLW_SECRET_KEY
 try{
  if(Number(request.headers.get('content-length')||0)>950000)return fail('Document is too large.',413)
  const raw=await request.text()
  if(raw.length>950000)return fail('Document is too large. Please use a smaller image.',413)
  const body=JSON.parse(raw)
  if(body.action==='create'){
   if(!secret||!process.env.NEXT_PUBLIC_FLW_PUBLIC_KEY)return fail('Checkout is not configured.',503)
   const tier=body.tier
   if(tier!=='branded'&&tier!=='clean')return fail('Select a download option.')
   const tool=getTool(body.slug),price=tool&&downloadPrice(tool.slug,tier)
   if(!tool||!price||!/^([a-f0-9]{64})$/.test(body.hash||'')||typeof body.email!=='string'||!emailOk(body.email))return fail('Invalid checkout details.')
   const reference='FOC-TK-'+randomUUID(),expires=Date.now()+24*60*60*1000
   const claims=Buffer.from(JSON.stringify({reference,slug:tool.slug,tier,price,hash:body.hash,email:body.email.toLowerCase(),expires})).toString('base64url')
   return NextResponse.json({reference,amount:price,token:claims+'.'+sign(claims,secret)},{headers})
  }
  const preview=body.action==='preview'
  if(!preview&&body.action!=='download')return fail('Choose a download option and complete payment first.',402)
  if(typeof body.payload!=='string'||body.payload.length>700000)return fail('Invalid document request.')
  let c:{tier:'branded'|'clean';slug:string;price:number;reference:string;email:string;hash:string;expires:number}
  if(preview){
   if(body.tier!=='branded'&&body.tier!=='clean')return fail('Select a preview option.')
   if(!Number.isSafeInteger(body.page)||body.page<1)return fail('Invalid preview page.')
   c={tier:body.tier,slug:'',price:0,reference:'',email:'',hash:'',expires:0}
  }else{
   if(!secret)return fail('Checkout is not configured.',503)
   if(typeof body.token!=='string'||body.token.length>2000)return fail('Invalid download request.')
   const [claims,sig,extra]=body.token.split('.')
   if(extra||!claims||!sig||!/^[a-f0-9]{64}$/.test(sig)||!eq(sig,sign(claims,secret)))return fail('Invalid checkout authorization.',403)
   c=JSON.parse(Buffer.from(claims,'base64url').toString('utf8'))
   if(Date.now()>c.expires||hex(body.payload)!==c.hash)return fail('Checkout expired or the document changed. Restore the paid version or contact support.',403)
   if(c.tier!=='branded'&&c.tier!=='clean')return fail('Invalid download tier.',403)
  }
  const p=JSON.parse(body.payload),tool=getTool(p.slug)
  if(!tool||(!preview&&(tool.slug!==c.slug||downloadPrice(tool.slug,c.tier)!==c.price)))return fail('Invalid document type.',403)
  const draft=emptyDraft(tool)
  for(const field of tool.fields){
   const value=safe(p.draft?.values?.[field.key],field.kind==='textarea'?8000:tool.slug==='business-card'?100:500)
   if(value===undefined||field.required&&!value.trim()||field.options&&!field.options.includes(value))return fail('Check the document fields.')
   draft.values[field.key]=value
  }
  for(const rep of tool.repeats||[]){
   const rows=p.draft?.rows?.[rep.key]
   if(!Array.isArray(rows)||rows.length>40)return fail('Too many document entries.')
   draft.rows[rep.key]=rows.map((r:Record<string,unknown>)=>{const v=fieldValues(rep.fields);for(const f of rep.fields){const s=safe(r[f.key],f.kind==='textarea'?8000:500);if(s===undefined)throw new Error('Invalid document fields');v[f.key]=s}return v})
  }
  if(tool.slug==='business-name'&&!draft.values.brandName?.trim())return fail('Enter your business name.')
  if(tool.slug==='interview-practice'){
   for(const [key,val] of Object.entries(p.draft?.answers||{}).slice(0,60)){const answer=safe(val,8000);if(key.length<=500&&answer!==undefined)draft.answers[key]=answer}
  }
  const t=templateFor(tool.slug,p.template)
  const validImage=(v:unknown)=>!v||(typeof v==='string'&&v.length<=180000&&/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(v))
  // Half-price requests never receive customer imagery, even if manually forged.
  const image=c.tier==='clean'&&organisationLogoAllowed(tool.slug)?p.image:undefined
  const photo=c.tier==='clean'&&photoAllowed(tool.slug,t.id)?p.photo:undefined
  const customWatermark=c.tier==='clean'&&watermarkAllowed(tool.slug)?p.watermark:undefined
  if(![image,photo,customWatermark].every(validImage))return fail('Invalid document image. Please use a smaller image.')
  const doc={...buildDocument(tool,draft,t.id),slug:tool.slug,style:t.id,accent:safeColour(p.accent,t.accent),background:safeColour(p.background,t.background),image:image||undefined,photo:photo||undefined,watermark:customWatermark||undefined}
  // Payment status is checked against the server-signed, document-bound reference.
  // Verification by reference allows recovery even if the checkout callback was missed.
  if(!preview){
  const res=await fetch('https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref='+encodeURIComponent(c.reference),{headers:{Authorization:'Bearer '+secret},cache:'no-store',signal:AbortSignal.timeout(12000)})
  const verified=await res.json(),tx=verified?.data
  if(!res.ok||verified.status!=='success'||tx?.status!=='successful'||tx.tx_ref!==c.reference||tx.currency!=='NGN'||Math.round(Number(tx.amount)*100)!==c.price*100||String(tx.customer?.email||'').toLowerCase()!==c.email)return fail('Payment has not been confirmed. If you paid, use Retry download rather than paying again.',402)
  }
  // Only the branded tier receives the locally bundled official seal.
  const brandLogo=c.tier==='branded'
   ? 'data:image/png;base64,'+(await readFile(path.join(process.cwd(),'public/toolkit/foc-watermark.png'))).toString('base64')
   : undefined
  const pdf=await renderPdf(doc,font,c.tier==='branded',brandLogo)
  const bytes=pdf.output('arraybuffer')
  if(preview){
   const result=await rasterPreview(bytes,body.page)
   return NextResponse.json(result,{headers})
  }
  return new NextResponse(bytes,{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+pdfFilename(doc.title).replace(/[^a-zA-Z0-9_.-]/g,'_')+'"'}})
 }catch{return fail('Unable to complete the request. If you already paid, keep your reference and retry the download.',500)}
}
