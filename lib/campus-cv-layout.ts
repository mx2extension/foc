import type {CampusDoc,DocSection} from './campus-documents'
import {cvSideDesign,type CvDesign} from './campus-templates'

export type CvGroup={heading:string;items:DocSection[]}

// Preserve each heading and its associated entries. Do not insert sample
// achievements or skills into the user's actual CV.
export function cvGroups(doc:CampusDoc,design:CvDesign){
 const groups:CvGroup[]=[]
 for(const section of doc.sections){
  if(section.heading||!groups.length)groups.push({heading:section.heading||'',items:[]})
  if(section.lead||section.meta||section.text||section.bullets?.length||section.table){
   const {heading,...item}=section
   groups[groups.length-1].items.push(item)
  }
 }
 const contact=(doc.subtitle||'').split(' · ').map(x=>x.trim()).filter(Boolean)
 const side:CvGroup[]=[],main:CvGroup[]=[]
 if(cvSideDesign(design)&&design!=='side-right-light'&&contact.length)side.push({heading:'Contact',items:contact.map(text=>({text}))})
 for(const group of groups){
  if(cvSideDesign(design)&&/^(skills|certifications & achievements)$/i.test(group.heading)){
   if(group.heading==='Skills'){
    side.push({...group,items:group.items.flatMap(item=>item.text?item.text.split(/[\n·,]+/).map(text=>text.trim()).filter(Boolean).map(text=>({text})): [item])})
   }else side.push(group)
  }else main.push(group)
 }
 return {main,side,contact}
}
