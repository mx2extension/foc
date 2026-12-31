import { jsPDF } from 'jspdf'
import type { CampusDoc } from './campus-documents'
import { templateFor, safeColour, darkInk, readableAccent, fontFiles, customPaper,cvDesignFor,cvTint } from './campus-templates'
import {cvGroups,type CvGroup} from './campus-cv-layout'
export {fontFiles} from './campus-templates'

export async function renderPdf(doc:CampusDoc,loadFont:(name:string)=>Promise<string>,watermarked=false,brandLogo?:string){
 if(watermarked)doc={...doc,image:undefined,photo:undefined,watermark:undefined}
 if(watermarked&&!brandLogo)throw new Error('Official watermark image is missing.')
 const slug=doc.slug||'',t=templateFor(slug,doc.style),accent=safeColour(doc.accent,t.accent),bg=customPaper(slug)?safeColour(doc.background,t.background):'#FFFFFF'
 const isCard=slug==='business-card',isLogo=slug==='business-name',portrait=isCard&&t.portrait
 const W=isLogo?120:isCard?portrait?55:90:210,H=isLogo?120:isCard?portrait?90:55:297
 const format:[number,number]=[W,H],orientation=W>H?'landscape':'portrait'
 const pdf=new jsPDF({unit:'mm',format,orientation,compress:true})
 const [normal,bold]=await Promise.all(fontFiles[t.font].map(loadFont))
 pdf.addFileToVFS('Normal.ttf',normal);pdf.addFont('Normal.ttf','Campus','normal')
 pdf.addFileToVFS('Bold.ttf',bold);pdf.addFont('Bold.ttf','Campus','bold')
 const set=(size:number,weight:'normal'|'bold',colour:string)=>{pdf.setFont('Campus',weight);pdf.setFontSize(size);pdf.setTextColor(colour)}
 const ink=darkInk(bg),hi=readableAccent(accent,bg),blockInk=darkInk(accent)
 const rect=(x:number,y:number,w:number,h:number,c:string)=>{pdf.setFillColor(c);pdf.rect(x,y,w,h,'F')}
 const border=(x:number,y:number,w:number,h:number,c:string)=>{pdf.setDrawColor(c);pdf.setLineWidth(.35);pdf.rect(x,y,w,h,'S')}
 const addPage=()=>pdf.addPage(format,orientation)
 const image=(x:number,y:number,w:number,h:number,source=doc.image)=>{
  if(!source)return
  const p=pdf.getImageProperties(source),scale=Math.min(w/p.width,h/p.height),iw=p.width*scale,ih=p.height*scale
  pdf.addImage(source,source.startsWith('data:image/png')?'PNG':'JPEG',x+(w-iw)/2,y+(h-ih)/2,iw,ih)
 }
 let officialSeal:ReturnType<typeof pdf.getImageProperties>|undefined
 const pageMark=(final=false)=>{
  if(watermarked){
   if(!final)return
   // Center-crop the existing circular seal without changing its artwork.
   const diameter=Math.min(W,H)*(isCard || isLogo ? .34 : .53)
   const seal=officialSeal||(officialSeal=pdf.getImageProperties(brandLogo!))
   const scale=diameter/Math.min(seal.width,seal.height)
   const iw=seal.width*scale,ih=seal.height*scale
   pdf.saveGraphicsState()
   pdf.circle(W/2,H/2,diameter/2,null)
   pdf.clip()
   pdf.discardPath()
   pdf.setGState(new (pdf.GState as unknown as {new (options:{opacity:number}):ReturnType<typeof pdf.GState>})({opacity:.22}))
   pdf.addImage(brandLogo!,'PNG',(W-iw)/2,(H-ih)/2,iw,ih,'official-foc-watermark')
   pdf.restoreGraphicsState()
   return
  }
  if(!doc.watermark)return
  const p=pdf.getImageProperties(doc.watermark)
  const scale=Math.min(W*.53/p.width,H*.41/p.height),iw=p.width*scale,ih=p.height*scale
  pdf.saveGraphicsState();pdf.setGState(new (pdf.GState as unknown as {new (options:{opacity:number}):ReturnType<typeof pdf.GState>})({opacity:.13}))
  pdf.addImage(doc.watermark,doc.watermark.startsWith('data:image/png')?'PNG':'JPEG',(W-iw)/2,(H-ih)/2,iw,ih)
  pdf.restoreGraphicsState()
 }
 const finish=()=>{if(watermarked){for(let i=1;i<=pdf.getNumberOfPages();i++){pdf.setPage(i);pageMark(true)}pdf.setPage(1)}return pdf}
 const fit=(value:string|undefined,size:number,y:number,target:number,weight:'normal'|'bold',c:string,x:number,align:'left'|'center'='left')=>{
  if(!value?.trim())return
  const single=value.replace(/\s+/g,' ').trim()
  set(size,weight,c);const tw=pdf.getTextWidth(single)
  if(tw>target)pdf.setFontSize(size*target/tw)
  pdf.text(single,x,y,{align})
 }
 if(isLogo){
  rect(0,0,W,H,bg);pageMark()
  const name=doc.title.trim(),initials=name.split(/\s+/).slice(0,2).map(w=>w.charAt(0)).join('').toUpperCase()
  if(t.layout==='frame'){
   border(8,8,W-16,H-16,hi);fit(name,32,58,94,'bold',hi,60,'center');fit(doc.subtitle,10,72,90,'normal',ink,60,'center')
  }else if(t.layout==='split'){
   rect(0,0,18,H,accent);fit(initials,30,36,85,'normal',hi,29);fit(name,28,62,83,'bold',hi,29);fit(doc.subtitle,10,77,83,'normal',ink,29)
  }else if(t.layout==='monogram'){
   fit(initials,t.font==='Caveat'?65:55,48,94,'normal',hi,60,'center')
   fit(name,23,70,104,'bold',hi,60,'center')
   fit(doc.subtitle,10,82,98,'normal',ink,60,'center')
  }else if(t.layout==='stacked'&&name.includes(' ')){
   const words=name.split(/\s+/),cut=Math.ceil(words.length/2)
   fit(words.slice(0,cut).join(' ').toUpperCase(),37,49,103,'bold',hi,60,'center')
   fit(words.slice(cut).join(' ').toUpperCase(),37,64,103,'bold',hi,60,'center')
   fit(doc.subtitle,10,80,100,'normal',ink,60,'center')
  }else{
   fit(name,t.font==='Caveat'?45:34,58,104,t.font==='Caveat'?'normal':'bold',hi,60,'center')
   fit(doc.subtitle,11,72,98,'normal',ink,60,'center')
  }
  return finish()
 }
 if(isCard){
  const v=doc.card||{},center=t.layout==='center'||t.layout==='frame',gap=portrait?5:6
  rect(0,0,W,H,bg)
  const panel=t.layout==='split'||t.layout==='sidebar',banner=t.layout==='banner'
  if(panel){if(portrait)rect(0,0,W,H*.35,accent);else rect(W*.68,0,W*.32,H,accent)}
  if(banner)rect(0,0,W,portrait?10:8,accent)
  if(t.layout==='frame')border(3,3,W-6,H-6,hi)
  pageMark()
  const x=center?W/2:gap,align=center?'center':'left'
  const w=panel&&!portrait?W*.68-2*gap:W-2*gap
  if(!doc.image&&!doc.photo&&panel){
   const initials=(v.business||v.name||'').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()
   fit(initials,portrait?26:19,portrait?19:29,portrait?W-12:W*.25,'bold',blockInk,portrait?W/2:W*.84,'center')
  }
  const frontImage=doc.photo||doc.image
  if(frontImage){
   if(portrait)image(W/2-12,7,24,22,frontImage)
   else if(center)image(W/2-7,4,14,11,frontImage)
   else image(W*.72,12,W*.24,25,frontImage)
  }
  const usable=frontImage&&!portrait&&!center&&!panel?W*.67-2*gap:w
  const y=portrait?43:center&&frontImage?23:20
  fit(v.name,portrait?21:15,y,usable,'bold',hi,x,align)
  fit(v.role,portrait?10:8,y+6,usable,'normal',ink,x,align)
  fit(v.business,portrait?12:9,y+13,usable,'bold',hi,x,align)
  fit(v.tagline,portrait?9:7,y+20,usable,'normal',ink,x,align)
  addPage();rect(0,0,W,H,accent);pageMark()
  if(t.layout==='frame')border(3,3,W-6,H-6,blockInk)
  const reverseCenter=portrait||center&&!doc.image,rx=reverseCenter?W/2:gap,ra=reverseCenter?'center':'left',rw=doc.image&&!portrait?W*.65-2*gap:W-2*gap
  if(doc.image){if(portrait)image(W/2-11,5,22,18);else image(W*.70,13,W*.25,26)}
  fit(v.business||v.name,portrait?18:13,portrait?(doc.image?31:22):13,rw,'bold',blockInk,rx,ra)
  const contact=[v.email,v.phone,v.website,v.location].filter(Boolean)
  contact.forEach((s,i)=>fit(s,portrait?10:8.2,(portrait?(doc.image?43:35):22)+i*(portrait?9:7),rw,'normal',blockInk,rx,ra))
  return finish()
 }
 if(slug==='cv-builder'){
  const design=cvDesignFor(t.id),{main,side,contact}=cvGroups(doc,design)
  const sideLeft=design==='side-left',sideRight=design==='side-right-dark'||design==='side-right-light'
  const hasSide=sideLeft||sideRight,sideDark=sideLeft||design==='side-right-dark',sideBg=sideDark?accent:cvTint(accent)
  const sideInk=sideDark?darkInk(accent):ink,sideHi=sideDark?sideInk:hi
  const sidebarWidth=64,mainX=sideLeft?sidebarWidth+12:18,mainW=hasSide?W-sidebarWidth-30:W-36
  const sideX=sideLeft?12:W-sidebarWidth+9,sideW=sidebarWidth-21
  const centered=design==='center'||design==='banded'||design==='academic',bannerHeader=design==='banner'
  const compact=design==='academic'||design==='banded',bodySize=compact?10.3:10.8,bodyLeading=compact?4.55:4.9
  const putText=(val:string|undefined,x:number,y:number,w:number,size:number,weight:'normal'|'bold',c:string,align:'left'|'center'='left')=>{
   if(!val)return y
   set(size,weight,c)
   const ls=pdf.splitTextToSize(val,w) as string[]
   const lh=size*.44
   for(const line of ls){pdf.text(line,align==='center'?x+w/2:x,y,{align});y+=lh}
   return y
  }
  const headerX=design==='side-left'?mainX:18
  const headerW=design==='split'?110:hasSide?mainW:W-36
  const headSize=design==='academic'?23:design==='banded'?25:design==='editorial'?31:design==='side-right-dark'?29:bannerHeader?30:28
  const headColour=bannerHeader?blockInk:hi,headerAlign=centered?'center':'left'
  const headerContact=hasSide&&design!=='side-right-light'?'':contact.join(' · ')
  const titleLines=()=>{set(headSize,'bold',headColour);return Math.max(1,(pdf.splitTextToSize(doc.title,headerW) as string[]).length)}
  const headRows=()=>{set(10,'normal',ink);return headerContact?Math.max(1,(pdf.splitTextToSize(headerContact,design==='split'?52:headerW) as string[]).length):0}
  const titleHeight=titleLines()*headSize*.44
  const headLines=doc.headline?Math.max(1,Math.ceil(doc.headline.length/(hasSide?39:70)))*5.2:0
  const rowHeight=headRows()*4.4
  const headerBottom=Math.max(47,18+titleHeight+headLines+(design==='split'?0:rowHeight)+10)
  const pageHeaderBottom= Math.min(205,headerBottom)
  const firstMainY=pageHeaderBottom+10
  const setup=(page:number)=>{
   rect(0,0,W,H,'#FFFFFF')
   if(hasSide)rect(sideLeft?0:W-sidebarWidth,0,sidebarWidth,H,sideBg)
   if(bannerHeader&&page===1)rect(0,0,W,pageHeaderBottom,accent)
   if(design==='banded'&&page===1)rect(0,0,W,pageHeaderBottom,cvTint(accent))
   pageMark()
   if(page===1){
    if(hasSide&&doc.photo)image(sideX,12,sideW,36,doc.photo)
    let y=18+headSize*.29
    y=putText(doc.title,headerX,y,headerW,headSize,'bold',headColour,headerAlign)
    if(doc.headline)y=putText(doc.headline,headerX,y+1,headerW,12,'normal',bannerHeader?blockInk:ink,headerAlign)
    if(headerContact){
     if(design==='split'){let sy=20;for(const c of contact)sy=putText(c,W-70,sy,52,9.5,'normal',ink)+.5}
     else putText(headerContact,headerX,y+1.2,headerW,10,'normal',bannerHeader?blockInk:ink,headerAlign)
    }
   }else{
    fit(doc.title,11,13,mainW,'bold',hi,mainX)
    fit('Continued · '+page,9,13,sideW,'normal',hasSide?sideInk:ink,sideLeft?sideX:sideRight?sideX:W-44)
   }
  }
  setup(1)
  const drawColumn=(groups:CvGroup[],x:number,w:number,isSide=false)=>{
   let page=1,y=isSide?(doc.photo?58:22):firstMainY
   const fg=isSide?sideInk:ink,headingColor=isSide?sideHi:hi,size=isSide?9.9:bodySize,leading=isSide?4.5:bodyLeading
   const go=()=>{
    page++
    if(page>40)throw new Error('CV is too long. Please shorten it.')
    if(pdf.getNumberOfPages()<page){addPage();setup(page)}else pdf.setPage(page)
    y=24
   }
   const ensure=(h:number)=>{if(y+h>H-16)go()}
   const drawText=(val:string|undefined,tx:number,tw:number,fs:number,weight:'normal'|'bold',c:string,lh:number,bulleted=false)=>{
    if(!val?.trim())return
    set(fs,weight,c)
    const ls=pdf.splitTextToSize(val,tw-(bulleted?3:0)) as string[]
    for(let i=0;i<ls.length;i++){ensure(lh);set(fs,weight,c);pdf.text((bulleted&&i===0?'• ':'')+ls[i],tx+(bulleted&&i>0?3:0),y);y+=lh}
   }
   for(const group of groups){
    if(!group.items.length)continue
    const editorial=!isSide&&design==='editorial',labelW=editorial?39:0,tx=x+labelW,tw=w-labelW
    ensure(25)
    if(group.heading){
     const title=design==='academic'||design==='editorial'?group.heading:group.heading.toUpperCase()
     if(!isSide&&design==='banded'){
      rect(x,y-4.5,w,7,cvTint(accent));set(10.6,'bold',headingColor);pdf.text(title,x+2,y);y+=8
     }else if(editorial){
      const start=y
      const labelPage=page
      const headingEnd=putText(title,x,start,labelW-5,11.4,'bold',headingColor)
      // Keep the group body at the same top baseline as its separate label.
      for(const item of group.items){drawText(item.lead,tx,tw,11.3,'bold',fg,5.2);drawText(item.meta,tx,tw,9.5,'normal',hi,4.3);drawText(item.text,tx,tw,size,'normal',fg,leading);for(const bullet of item.bullets||[])drawText(bullet,tx,tw,size,'normal',fg,leading,true);y+=2.5}
      y= (page===labelPage?Math.max(y,headingEnd):y)+5
      continue
     }else{
      drawText(title,tx,tw,isSide?11:12,'bold',headingColor,5.6);y+=2
     }
    }
    for(const item of group.items){
     if(item.lead)ensure(14)
     drawText(item.lead,tx,tw,isSide?10.4:11.5,'bold',fg,5.4)
     drawText(item.meta,tx,tw,isSide?9.2:9.7,'normal',isSide?fg:hi,4.4)
     if(item.text)drawText(item.text,tx,tw,size,'normal',fg,leading)
     for(const bullet of item.bullets||[])drawText(bullet,tx,tw,size,'normal',fg,leading,true)
     y+=item.lead?3:1.4
    }
    y+=isSide?4:4.5
   }
  }
  drawColumn(main,mainX,mainW)
  if(hasSide&&side.length){pdf.setPage(1);drawColumn(side,sideX,sideW,true)}
  return finish()
 }
 const compact=t.layout==='compact',formal=t.layout==='formal',center=t.layout==='center'
 const sidebar=t.layout==='sidebar',banner=t.layout==='banner',split=t.layout==='split',frame=t.layout==='frame'
 const billing=['invoice-generator','quotation','receipt'].includes(slug),proposal=slug==='business-proposal',practice=slug==='interview-practice'
 const left=sidebar?43:compact?16:formal||t.layout==='editorial'?24:19
 const right=compact?16:19,width=W-left-right,bottom=279
 let y=23
 const decorate=(first:boolean)=>{
  rect(0,0,W,H,bg)
  if(sidebar)rect(0,0,30,H,accent)
  if(slug==='letterhead'&&(banner||split||sidebar)){
   const footer=sidebar?30:0
   rect(footer,H-7,W-footer,7,accent)
   if(sidebar&&first){const initials=doc.title.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('');fit(initials,22,25,22,'bold',blockInk,15,'center')}
  }
  if(banner&&first)rect(0,0,W,52,accent)
  if(split&&first){
   rect(W-42,0,42,35,accent)
   if(doc.image)image(W-35,5,28,25)
   else if(slug==='letterhead'){const initials=doc.title.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('');fit(initials,24,22,28,'bold',blockInk,W-21,'center')}
  }
  if(frame)border(7,7,W-14,H-14,hi)
  if(slug==='letterhead'&&t.layout==='large'){rect(0,0,W,4,accent);rect(0,H-4,W,4,accent)}
  if(slug==='letterhead'&&t.layout==='editorial')rect(W-10,0,10,H,accent)
  if((banner||split)&&!first)rect(0,0,W,3,accent)
  pageMark()
  y=compact?18:23
 }
 const proposalCover=proposal&&['executive','atelier','signature','folio'].includes(t.id)
 if(proposalCover){
  rect(0,0,W,H,bg)
  const dark=t.id==='executive',side=t.id==='atelier',framed=t.id==='signature',fg=dark?blockInk:hi
  if(dark)rect(0,0,W,H,accent)
  if(side)rect(0,0,44,H,accent)
  if(framed)border(10,10,W-20,H-20,hi)
  if(t.id==='folio')rect(0,H-24,W,24,accent)
  pageMark()
  const x=side?58:24,cw=W-x-24
  if(doc.image)image(x,24,42,34)
  set(11,'bold',fg);pdf.text('BUSINESS PROPOSAL',x,doc.image?72:47)
  set(33,'bold',fg)
  let titleLines=pdf.splitTextToSize(doc.title,cw) as string[]
  if(titleLines.length>5){set(21,'bold',fg);titleLines=pdf.splitTextToSize(doc.title,cw) as string[]}
  if(titleLines.length>7)titleLines=[...titleLines.slice(0,6),titleLines.slice(6).join(' ').slice(0,80)+'…']
  pdf.text(titleLines,x,doc.image?91:69,{lineHeightFactor:1.15})
  let cy=Math.max(166,(doc.image?91:69)+titleLines.length*13+10)
  for(const label of ['Prepared for','Prepared by']){
   const val=doc.sections.find(s=>s.heading===label)?.text
   if(val){fit(label,10,cy,cw,'normal',fg,x);fit(val,15,cy+9,cw,'bold',fg,x);cy+=25}
  }
  fit(doc.subtitle,10,Math.min(cy+2,H-30),cw,'normal',fg,x)
  addPage()
 }
 decorate(true)
 const ensure=(h:number)=>{if(y+h>bottom){if(pdf.getNumberOfPages()>=40)throw new Error('Document is too long. Please shorten it.');addPage();decorate(false)}}
 function text(value:string,size=compact?10:slug==='letterhead'||slug==='cover-letter'?11.7:11,weight:'normal'|'bold'='normal',c=ink,indent=0,align:'left'|'center'='left',limit=width-indent){
  set(size,weight,c);const lineHeight=Math.max(4.1,size*.43)
  const lines=pdf.splitTextToSize(value,limit) as string[]
  lines.forEach(line=>{ensure(lineHeight);set(size,weight,c);pdf.text(line,align==='center'?left+width/2:left+indent,y,{align});y+=lineHeight})
 }
 if(banner){
  if(doc.image)image(W-39,8,27,28)
  const max=doc.image?W-left-48:width
  fit(doc.title,27,24,max,'bold',blockInk,left)
  fit(doc.subtitle,11,36,max,'normal',blockInk,left)
  y=65
 }else{
  if(doc.image&&!split){image(center?W/2-13:left,y-8,26,25);y+=22}
  const titleSize=t.layout==='large'?29:formal?20:26
  text(doc.title,titleSize,'bold',hi,0,center?'center':'left',split?width-43:width);y+=2
  if(doc.headline){text(doc.headline,12,'normal',ink,0,center?'center':'left');y+=1}
  if(doc.subtitle){text(doc.subtitle,10,'normal',ink,0,center?'center':'left',split?width-43:width);y+=3}
  if(split)y=Math.max(y,46)
  y+=compact?3:7
 }
 let sections=doc.sections
 if((slug==='invoice-generator'||slug==='quotation')&&sections[0]?.heading==='From'&&['Bill to','Prepared for'].includes(sections[1]?.heading||'')){
  const a=sections[0],b=sections[1],gap=9,cw=(width-gap)/2
  set(10.5,'normal',ink)
  const aa=pdf.splitTextToSize(a.text||'',cw-6) as string[],bb=pdf.splitTextToSize(b.text||'',cw-6) as string[]
  const h=14+Math.max(aa.length,bb.length)*4.9
  if(h<85){
   ensure(h+10)
   for(const [i,section,ls] of [[0,a,aa],[1,b,bb]] as const){
    const x=left+i*(cw+gap)
    if(banner||sidebar||split||frame)rect(x,y-5,cw,h,cvTint(accent))
    set(10,'bold',banner||sidebar||split||frame?readableAccent(accent,cvTint(accent)):hi);pdf.text(section.heading||'',x+3,y+1)
    set(10.5,'normal',banner||sidebar||split||frame?'#222222':ink);pdf.text(ls,x+3,y+8,{lineHeightFactor:1.32})
   }
   y+=h+5;sections=sections.slice(2)
  }
 }
 for(const s of sections){
  if(s.heading){
   ensure(14)
   if(billing&&s.heading==='Totals'&&s.text){const totals=s.text.split('\n'), last=totals.pop()||'';for(const line of totals)text(line,10,'normal',ink,Math.max(0,width*.45));y+=4;ensure(17);rect(left,y-4,width,13,accent);text(last,13,'bold',blockInk,3);y+=12;continue}
   if(slug==='receipt'&&s.heading==='Payment received'&&s.text){
    ensure(31);rect(left,y-5,width,27,accent);set(10,'normal',blockInk);pdf.text('PAYMENT RECEIVED',left+5,y+1);fit(s.text,24,y+13,width-10,'bold',blockInk,left+5);y+=31;continue
   }
   if((proposal||billing||practice)&&(sidebar||banner||split||frame)){rect(left,y-4.5,width,7,cvTint(accent));text(s.heading,11,'bold',readableAccent(accent,cvTint(accent)),2);y+=4}
   else {text(formal||t.layout==='editorial'?s.heading:s.heading.toUpperCase(),11,'bold',hi);y+=1.4}
  }
  if(s.lead){ensure(12);text(s.lead,11,'bold');y+=.5}
  if(s.meta){text(s.meta,9.5);y+=.8}
  if(s.text){text(s.text);y+=1.8}
  if(s.bullets)for(const b of s.bullets){text('• '+b,compact?9.5:10.5,'normal',ink,3);y+=.5}
  if(s.table){
   const col=[width*.40,width*.12,width*.24,width*.24]
   const row=(vals:string[],head=false)=>{
    set(8.5,head?'bold':'normal',ink)
    const cells=vals.map((v,i)=>pdf.splitTextToSize(String(v),col[i]-4) as string[])
    const max=Math.max(1,...cells.map(c=>c.length));let offset=0
    while(offset<max){
     ensure(8);const count=Math.min(max-offset,Math.max(1,Math.floor((bottom-y-3)/4.4))),height=count*4.4+3
     if(head)rect(left,y-3,width,height,accent)
     else if(offset===0){pdf.setDrawColor(hi);pdf.setLineWidth(.15);pdf.line(left,y+height-3,left+width,y+height-3)}
     set(8.5,head?'bold':'normal',head?blockInk:ink)
     let x=left;cells.forEach((c,i)=>{if(c.length>offset)pdf.text(c.slice(offset,offset+count),x+2,y+1);x+=col[i]});y+=height;offset+=count
    }
   }
   row(s.table.heads,true);s.table.rows.forEach(r=>row(r));y+=3
  }
  y+=compact?3:slug==='letterhead'||slug==='cover-letter'?6:5
 }
 return finish()
}
export function pdfFilename(title:string){return (title.trim().replace(/[^\w\u00c0-\uffff-]+/g,'-').slice(0,75)||'document')+'.pdf'}
