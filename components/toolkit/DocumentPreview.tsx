import type { CampusDoc,DocSection } from '@/lib/campus-documents'
import {templateFor,safeColour,darkInk,readableAccent,customPaper,type DownloadTier,cvDesignFor,cvSideDesign,cvTint} from '@/lib/campus-templates'
import {cvGroups,type CvGroup} from '@/lib/campus-cv-layout'
const Mark=()=> <div aria-hidden="true" className="foc-watermarks"><img src="/toolkit/foc-watermark.png" alt="" draggable={false}/></div>
export default function DocumentPreview({doc,tier='clean'}:{doc:CampusDoc;tier?:DownloadTier}){
 if(tier==='branded')doc={...doc,image:undefined,photo:undefined,watermark:undefined}
 const slug=doc.slug||'',t=templateFor(slug,doc.style),a=safeColour(doc.accent,t.accent)
 const bg=customPaper(slug)?safeColour(doc.background,t.background):'#FFFFFF'
 const style={'--doc-accent':readableAccent(a,bg),'--doc-brand':a,'--doc-paper':bg,'--doc-ink':darkInk(bg),'--doc-block-ink':darkInk(a),'--doc-font':'Campus'+t.font} as React.CSSProperties
 const marked=tier==='branded'||!!doc.watermark
 const mark=<>{doc.watermark&&<img src={doc.watermark} alt="" aria-hidden="true" className="foc-custom-watermark"/>}{tier==='branded'&&<Mark/>}</>
 if(slug==='business-name'){
  const name=doc.title||'Your brand',words=name.trim().split(/\s+/),initials=words.slice(0,2).map(w=>w[0]).join('').toUpperCase(),cut=Math.ceil(words.length/2)
  return <div className={'foc-logo-preview foc-design-'+t.layout} style={style}>
   {t.layout==='monogram'&&<strong className="foc-logo-initials">{initials}</strong>}
   <h2>{t.layout==='stacked'&&words.length>1?<>{words.slice(0,cut).join(' ').toUpperCase()}<br/>{words.slice(cut).join(' ').toUpperCase()}</>:name}</h2>
   {doc.subtitle&&<p>{doc.subtitle}</p>}{marked&&mark}
  </div>
 }
 if(slug==='business-card'){
  const v=doc.card||{},center=t.layout==='center'||t.layout==='frame'
  const panel=t.layout==='split'||t.layout==='sidebar'
  const cls='foc-print-card foc-design-'+t.layout+(t.portrait?' foc-portrait':'')+(center?' foc-card-centre':'')
  return <div className="foc-card-preview" style={style}>
   <p className="campus-small">Front · {t.portrait?'55 × 90':'90 × 55'} mm</p>
   <div className={cls}>
    {(doc.photo||doc.image)&&<img alt="Your uploaded image" src={doc.photo||doc.image}/>}
    {!doc.photo&&!doc.image&&panel&&<span className="foc-card-initials">{(v.business||v.name||'').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()}</span>}
    <div className="foc-card-copy"><h2>{v.name||'Your name'}</h2><p>{v.role||'Professional title'}</p><strong>{v.business}</strong><p>{v.tagline}</p></div>
    {marked&&mark}
   </div>
   <p className="campus-small">Back · {t.portrait?'55 × 90':'90 × 55'} mm</p>
   <div className={cls+' foc-card-reverse'}>{doc.image&&<img className="foc-card-back-logo" alt="Organization logo" src={doc.image}/>}<div className="foc-card-copy"><h2>{v.business||v.name||'Business name'}</h2>{[v.email,v.phone,v.website,v.location].filter(Boolean).map((s,i)=><p key={i}>{s}</p>)}</div>{marked&&mark}</div>
  </div>
 }
 if(slug==='cv-builder'){
  const design=cvDesignFor(t.id),{main,side,contact}=cvGroups(doc,design),hasSide=cvSideDesign(design),light=design==='side-right-light'
  const content=(item:DocSection,i:number)=><div key={i} className="foc-cv-entry">{item.lead&&<p className="foc-doc-lead">{item.lead}</p>}{item.meta&&<p className="foc-doc-meta">{item.meta}</p>}{item.text&&<p>{item.text}</p>}{!!item.bullets?.length&&<ul>{item.bullets.map((b,j)=><li key={j}>{b}</li>)}</ul>}</div>
  const groups=(items:CvGroup[])=>items.map((group,i)=><section className="foc-cv-group" key={i}>{group.heading&&<h3>{group.heading}</h3>}<div>{group.items.map(content)}</div></section>)
  return <article className={'campus-document foc-paper foc-cv foc-cv-'+design} style={{...style,'--cv-tint':cvTint(a)} as React.CSSProperties} aria-label="CV preview">
   <div className="foc-cv-main"><header><h2>{doc.title}</h2>{doc.headline&&<p className="foc-doc-headline">{doc.headline}</p>}{(!hasSide||light)&&<p className="campus-document-subtitle">{contact.join(' · ')}</p>}</header>
   {main.length?groups(main):<p className="campus-document-empty">Your experience and education will appear here.</p>}</div>
   {hasSide&&<aside className="foc-cv-side">{doc.photo&&<img className="foc-cv-photo" src={doc.photo} alt="Profile photograph"/>}{groups(side)}</aside>}{marked&&mark}
  </article>
 }
 const cover=slug==='business-proposal'&&['executive','atelier','signature','folio'].includes(t.id)
 return <>{cover&&<article className={'foc-paper foc-proposal-cover foc-proposal-'+t.id} style={style}>{doc.image&&<img className="foc-doc-logo" src={doc.image} alt="Organization logo"/>}<p className="foc-proposal-label">BUSINESS PROPOSAL</p><h2>{doc.title}</h2><div>{doc.sections.filter(s=>s.heading==='Prepared for'||s.heading==='Prepared by').map(s=><p key={s.heading}><small>{s.heading}</small><strong>{s.text}</strong></p>)}<p>{doc.subtitle}</p></div>{marked&&mark}</article>}<article className={'campus-document foc-doc-'+t.layout+' foc-paper foc-kind-'+slug+(slug==='letterhead'?' foc-letterhead':'')} style={style} aria-label="Document preview">
  <header>{doc.image&&<img className="foc-doc-logo" src={doc.image} alt="Your uploaded image"/>}<h2>{doc.title}</h2>{doc.headline&&<p className="foc-doc-headline">{doc.headline}</p>}{doc.subtitle&&<p className="campus-document-subtitle">{doc.subtitle}</p>}</header>
  {doc.sections.length===0&&<p className="campus-document-empty">Your information will appear here as you complete the form.</p>}
  {doc.sections.map((s,i)=><section key={i}>{s.heading&&<h3>{s.heading}</h3>}{s.lead&&<p className="foc-doc-lead">{s.lead}</p>}{s.meta&&<p className="foc-doc-meta">{s.meta}</p>}{s.text&&<p>{s.text}</p>}{s.bullets&&s.bullets.length>0&&<ul>{s.bullets.map((b,j)=><li key={j}>{b}</li>)}</ul>}{s.table&&<div className="overflow-x-auto"><table><thead><tr>{s.table.heads.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{s.table.rows.map((r,j)=><tr key={j}>{r.map((c,k)=><td key={k}>{c}</td>)}</tr>)}</tbody></table></div>}</section>)}
  {marked&&mark}
 </article></>
}
