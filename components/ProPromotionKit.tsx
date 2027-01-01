'use client'
import {useEffect,useRef,useState} from 'react'
import {isActivePro} from '@/lib/active-pro'

type Provider = {id:string;full_name:string;profession:string;city?:string;country?:string;whatsapp?:string;membership?:string;membership_expires_at?:string|null;is_approved?:boolean;view_count?:number|null}
const designs=[
  {id:'editorial',label:'Editorial flyer',w:1080,h:1350,bg:'#F4F0E7',fg:'#22252A',accent:'#A52027'},
  {id:'studio',label:'Studio square',w:1080,h:1080,bg:'#20242D',fg:'#FFFFFF',accent:'#E9C681'},
  {id:'card',label:'Business card',w:1200,h:700,bg:'#183E38',fg:'#FFFFFF',accent:'#E6CF9F'},
] as const
const profileUrl=(id:string)=>'https://findoncampus.com/providers/'+encodeURIComponent(id)

// Only standard device fonts and Canvas: no uploads, API calls or generated files on the server.
function draw(canvas:HTMLCanvasElement,provider:Provider,design:typeof designs[number]){
  canvas.width=design.w;canvas.height=design.h
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const {w,h,bg,fg,accent}=design
  const m=72
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.fillStyle=accent
  if(design.id==='editorial'){ctx.fillRect(0,0,w,18);ctx.fillRect(0,h-155,w,155)}
  if(design.id==='studio'){ctx.fillRect(0,0,20,h);ctx.fillRect(w-20,0,20,h)}
  if(design.id==='card'){ctx.fillRect(0,0,22,h);ctx.fillRect(w-355,0,355,h);ctx.fillStyle=bg;ctx.fillRect(w-341,14,327,h-28)}
  const line=(value:string,x:number,y:number,width:number,size:number,color:string=fg,font='Arial',weight='400')=>{
    ctx.fillStyle=color;let s=size;ctx.font=weight+' '+s+'px '+font
    while(ctx.measureText(value).width>width&&s>19){s--;ctx.font=weight+' '+s+'px '+font}
    if(ctx.measureText(value).width>width){while(value.length>1&&ctx.measureText(value+'…').width>width)value=value.slice(0,-1);value+='…'}
    ctx.fillText(value,x,y)
  }
  const wrap=(value:string,x:number,y:number,width:number,size:number,maxLines:number,color:string=fg,font='Arial',weight='400')=>{
    ctx.font=weight+' '+size+'px '+font;const rows:string[]=[];let current=''
    for(const word of value.trim().split(/\s+/)){const next=current?current+' '+word:word;if(current&&ctx.measureText(next).width>width){rows.push(current);current=word}else current=next}
    if(current)rows.push(current)
    rows.slice(0,maxLines).forEach((row,i)=>line(row+(i===maxLines-1&&rows.length>maxLines?'…':''),x,y+i*size*1.22,width,size,color,font,weight))
  }
  const name=String(provider.full_name||'').trim().slice(0,120),title=String(provider.profession||'').trim().slice(0,120)
  const location=[provider.city,provider.country].filter(Boolean).join(', ')
  const initials=name.split(/\s+/).slice(0,2).map(s=>s[0]?.toUpperCase()).join('')
  line('FINDONECAMPUS',m,104,w-2*m,26,accent,'Arial','700')
  if(design.id==='card'){
    line(name,m,238,w-480,56,fg,'Georgia','700')
    wrap(title,m,310,w-480,34,2,fg)
    line(location,m,430,w-480,25)
    line(provider.whatsapp||'',m,480,w-480,26)
    line('Find my professional profile',m,590,w-480,25,accent)
    line(profileUrl(provider.id),m,635,w-2*m,23,fg)
    ctx.fillStyle=accent;ctx.beginPath();ctx.arc(w-178,245,91,0,Math.PI*2);ctx.fill()
    ctx.textAlign='center';line(initials,w-178,273,170,75,bg,'Georgia','700');ctx.textAlign='start'
  }else{
    ctx.fillStyle=accent;ctx.beginPath();ctx.arc(m+112,280,112,0,Math.PI*2);ctx.fill()
    ctx.textAlign='center';line(initials,m+112,314,200,94,bg,'Georgia','700');ctx.textAlign='start'
    wrap(name,m,480,w-2*m,76,2,fg,'Georgia','700')
    wrap(title,m,690,w-2*m,38,2,fg)
    line(location,m,795,w-2*m,30)
    line(provider.whatsapp||'',m,855,w-2*m,32,fg,'Arial','700')
    const footer=design.id==='editorial'?bg:accent
    line('Discover my professional profile',m,h-86,w-2*m,28,footer,'Arial','700')
    line(profileUrl(provider.id),m,h-38,w-2*m,24,footer)
  }
}
export default function ProPromotionKit({provider}:{provider:Provider}){
  const [open,setOpen]=useState(false)
  const [designIndex,setDesignIndex]=useState(0)
  const [message,setMessage]=useState('')
  const canvas=useRef<HTMLCanvasElement>(null)
  const design=designs[designIndex]
  const active=provider.is_approved&&isActivePro(provider)
  useEffect(()=>{if(open&&active&&canvas.current)draw(canvas.current,provider,design)},[open,active,provider,design])
  const download=()=>{
    if(!provider.is_approved||!isActivePro(provider)){setMessage('An active Pro membership is required.');return}
    if(!canvas.current)return
    draw(canvas.current,provider,design)
    canvas.current.toBlob(blob=>{if(!blob){setMessage('Unable to prepare image.');return}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='findonecampus-'+design.id+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)},'image/png')
  }
  const copy=async(value:string)=>{try{await navigator.clipboard.writeText(value);setMessage('Copied.')}catch{setMessage('Copy the profile link manually from the field below.')}}
  if(!active)return null
  return <section className="premium-card p-5 sm:p-8 mb-8">
    <div className="flex flex-wrap gap-3 justify-between items-center">
      <div><p className="text-xs text-accent font-semibold uppercase tracking-wide mb-2">Pro membership</p><h2 className="serif text-2xl">Promote your services</h2><p className="text-sm text-muted mt-2">Create professional flyers and business cards to share your public profile.</p></div>
      <button type="button" className="btn-secondary !py-2.5 !px-4 text-sm" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close design studio':'Create promotional design'}</button>
    </div>
    {typeof provider.view_count === 'number' && <p className="text-sm text-muted mt-4"><strong className="text-ink">{provider.view_count.toLocaleString('en-NG')}</strong> recorded profile views · not unique visitors</p>}
    {open&&<div className="mt-6 grid lg:grid-cols-2 gap-6">
      <div className="min-w-0">
        <label className="block text-sm font-medium mb-2" htmlFor="promo-design">Design</label>
        <select id="promo-design" className="form-input" value={designIndex} onChange={e=>setDesignIndex(Number(e.target.value))}>{designs.map((d,i)=><option key={d.id} value={i}>{d.label}</option>)}</select>
        <p className="text-xs text-muted mt-2">PNG · {design.w} × {design.h} pixels</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={download} className="btn-primary !py-3 !px-4 text-sm"><i className="fas fa-download" aria-hidden="true"/> Download PNG</button>
          <button type="button" onClick={()=>void copy(profileUrl(provider.id))} className="btn-secondary !py-3 !px-4 text-sm">Copy profile link</button>
          <button type="button" onClick={()=>void copy('Discover my services as '+provider.profession+' on FindOneCampus: '+profileUrl(provider.id))} className="btn-secondary !py-3 !px-4 text-sm">Copy share caption</button>
        </div>
        <label className="block text-sm font-medium mt-5 mb-2" htmlFor="promo-profile">Public profile</label>
        <input id="promo-profile" readOnly value={profileUrl(provider.id)} className="form-input text-xs" onFocus={e=>e.target.select()}/>
        <p role="status" className="text-xs text-muted mt-2">{message}</p>
      </div>
      <canvas ref={canvas} className="w-full h-auto rounded-lg shadow-sm self-start" aria-label="Promotional design preview"/>
    </div>}
  </section>
}
