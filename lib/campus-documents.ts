import type { Tool, Field } from './campus-toolkit'
export type FormValues = Record<string,string>
export type Draft = { values: FormValues; rows: Record<string,FormValues[]>; answers: Record<string,string>; names: string[] }
export type DocSection = { heading?: string; lead?:string; meta?:string; text?: string; bullets?: string[]; table?: { heads: string[]; rows: string[][] } }
export type CampusDoc = { title: string; headline?:string; subtitle?: string; sections: DocSection[]; style?: string; accent?:string; background?:string; watermark?:string; slug?:string; image?:string; photo?:string; card?:FormValues }
const today = () => new Date().toISOString().slice(0,10)
export const fieldValues = (fields: Field[]) => Object.fromEntries(fields.map(field => [field.key,field.initial ?? '']))
export function emptyDraft(tool: Tool): Draft {
  return {values:fieldValues(tool.fields),rows:Object.fromEntries((tool.repeats||[]).map(r=>[r.key,Array.from({length:r.initial||0},()=>fieldValues(r.fields))])),answers:{},names:[]}
}
const lines = (s: string = '') => s.split(/\n+/).map(x=>x.trim().replace(/^[-•]\s*/, '')).filter(Boolean)
const group = (...s: (string|undefined)[])=>s.filter(x=>x?.trim()).join(' · ')
function safeNumber(v:string, max=1e9){ const n=Number(v); return Number.isFinite(n)?Math.min(max,Math.max(0,n)):0 }
const round=(n:number)=>Math.round((n+Number.EPSILON)*100)/100
export function invoiceTotals(draft:Draft){
 const items=(draft.rows.items||[]).filter(r=>r.description.trim()).map(r=>({description:r.description.trim(),quantity:safeNumber(r.quantity,1e6),rate:safeNumber(r.rate),amount:round(safeNumber(r.quantity,1e6)*safeNumber(r.rate))}))
 const subtotal=round(items.reduce((s,r)=>s+r.amount,0)); const discount=round(subtotal*safeNumber(draft.values.discount,100)/100); const tax=round((subtotal-discount)*safeNumber(draft.values.tax,100)/100);return {items,subtotal,discount,tax,total:round(subtotal-discount+tax)}
}
const money=(n:number,currency:string)=>`${currency||'NGN'} ${n.toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2})}`
export function generateNames(v:FormValues, roundNumber=0){
 const words=v.keywords.split(/[,;\s]+/).map(x=>x.replace(/[^\w\u00C0-\uFFFF-]/g,'')).filter(Boolean).slice(0,5)
 if(!words.length)return []
 const cap=(x:string)=>x.charAt(0).toUpperCase()+x.slice(1)
 const end=v.tone==='Friendly'?['Collective','Corner','House','Together','Works','Nest']:v.tone==='Modern'?['Lab','Studio','Nova','Foundry','Flow','HQ']:['Partners','Group','Advisory','Solutions','Works','Co']
 const options=words.flatMap((w,i)=>[...end.map(s=>`${cap(w)} ${s}`),...(v.industry.trim()?[`${cap(w)} ${v.industry.trim()}`]:[]),...(words.length>1?[`${cap(w)}${cap(words[(i+1)%words.length])}`]:[])])
 const unique=Array.from(new Set(options)); const offset=(roundNumber*7)%unique.length; return unique.slice(offset).concat(unique.slice(0,offset)).slice(0,10)
}
const questions:Record<string,string[]>={General:['Tell me about yourself and the experience most relevant to this role.','Why are you interested in this role and organization?','What is your strongest relevant skill, and how have you used it?','Describe an area you are actively developing.','What questions would you ask the interviewer?'],Behavioural:['Describe a time you handled a difficult deadline.','Tell me about a mistake you made and what you changed.','Describe a disagreement and how you resolved it.','Give an example of taking initiative.','Tell me about a time you received challenging feedback.'],'Problem solving':['Walk me through how you would investigate an unfamiliar problem.','Describe a decision you made with limited information.','How do you prioritize competing tasks with similar deadlines?','What would you do if a project plan stopped working?','How do you measure whether your solution worked?'],Communication:['Explain a complicated subject to someone unfamiliar with it.','Tell me about a time you listened to a dissatisfied customer or colleague.','How do you communicate a delay or bad news?','Describe how you adapt communication for different audiences.','How do you confirm that your instructions were understood?']}
export function interviewQuestions(v:FormValues){ const extra=v.level==='Leadership'?'Describe how you supported a team member who was struggling and measured progress.':v.level==='Experienced professional'?'Tell me about a project where your expertise made a measurable difference.':'Describe a learning project, volunteer role or coursework that prepared you for work.'; return [...(questions[v.topic]||questions.General),extra] }
export function buildDocument(tool:Tool,d:Draft,template?:string):CampusDoc{
 const v=d.values; const sections:DocSection[]=[]; const add=(heading:string,text?:string)=>{if(text?.trim())sections.push({heading,text:text.trim()})}; const bullet=(heading:string,text?:string)=>{if(lines(text).length)sections.push({heading,bullets:lines(text)})}; const title=tool.title
 switch(tool.slug){
 case 'cv-builder': {
  add('Professional summary',v.summary); for(const [key,heading] of (template==='graduate'||template==='academic'?[['education','Education'],['experience','Experience'],['projects','Projects & volunteering']]:[['experience','Experience'],['education','Education'],['projects','Projects & volunteering']])){const rows=(d.rows[key]||[]).filter(r=>Object.values(r).some(x=>x.trim()));if(rows.length){sections.push({heading});rows.forEach(r=>sections.push({lead:r.role||r.qualification||r.title,meta:group(r.organization||r.institution,r.period),bullets:lines(r.details)}))}}
  add('Skills',v.skills); bullet('Certifications & achievements',v.certifications);return {title:v.name||'Your name',headline:v.headline,subtitle:group(v.email,v.phone,v.location,v.portfolio),sections,style:v.template}
 }
 case 'quotation':
 case 'invoice-generator':{const x=invoiceTotals(d); add('From',group(v.business,v.businessDetails));add(tool.slug==='quotation'?'Prepared for':'Bill to',group(v.client,v.clientDetails));add('Details',group(v.number&&`Reference ${v.number}`,v.issued&&`Issued ${v.issued}`,v.due&&`${tool.slug==='quotation'?'Valid until':'Due'} ${v.due}`,v.currency));sections.push({table:{heads:['Description','Qty','Rate','Amount'],rows:x.items.map(i=>[i.description,String(i.quantity),money(i.rate,v.currency),money(i.amount,v.currency)])}});add('Totals',`Subtotal: ${money(x.subtotal,v.currency)}\nDiscount: ${money(x.discount,v.currency)}\nTax: ${money(x.tax,v.currency)}\nTotal: ${money(x.total,v.currency)}`);add('Payment instructions',v.payment);add('Notes',v.notes);return{title:tool.slug==='quotation'?'Quotation':'Invoice',subtitle:v.number||undefined,sections}}
 case 'business-card':return{title:v.name||'Your name',subtitle:v.role,sections,card:v}
 case 'receipt':add('Received from',v.client);add('Received by',v.business);add('Payment received',money(safeNumber(v.amount),v.currency));add('Description',v.purpose);add('Payment details',group(v.date,v.method,v.reference));add('Notes',v.notes);return{title:'Payment receipt',subtitle:v.number,sections}
 case 'letterhead':add('',v.date||today());add('',v.recipient);add(v.subject||'',v.body);add('',group(v.sender,v.role));return{title:v.business||'Business name',subtitle:v.contact,sections}
 case 'business-name':return{title:v.brandName||'Your brand',subtitle:v.tagline,sections:[]}
 case 'cover-letter':add('',v.date||today());add('',group(v.recipient,v.company));add('',`Dear ${v.recipient||'Hiring Manager'},`);add('',`I am writing to apply for ${v.role||'the advertised role'}${v.company?' at '+v.company:''}.`);add('',v.motivation);add('',v.evidence);add('',v.contribution);add('',v.closing||'Thank you for considering my application. I would welcome the opportunity to discuss my suitability.');add('',`Kind regards,\n${v.name||''}`);return{title:v.name||'Cover letter',subtitle:v.contact,sections}
 case 'freelance-agreement':add('Parties',group(v.provider,v.client));for(const [k,h] of [['scope','Scope and deliverables'],['excluded','Out of scope'],['timeline','Milestones and deadlines'],['fees','Fees and payment'],['revisions','Revisions and changes'],['ownership','Ownership and usage'],['cancellation','Cancellation and disputes'],['acceptance','Acceptance']])add(h,v[k]);add('Review', 'Draft for discussion. Review and agree all terms before signing; seek qualified legal advice when necessary.');return{title:v.project||'Project agreement',subtitle:'Freelance project discussion',sections}
 case 'business-proposal':add('Prepared for',v.preparedFor);add('Prepared by',v.preparedBy);for(const [k,h] of [['summary','Executive summary'],['problem','Problem or opportunity'],['approach','Proposed approach'],['deliverables','Deliverables and success criteria'],['timeline','Timeline'],['budget','Budget'],['team','Team and experience'],['assumptions','Assumptions and exclusions'],['next','Next steps']])add(h,v[k]);return{title:v.title||'Business proposal',subtitle:v.date,sections}
 case 'professional-email':add('',`${v.tone==='Warm'?'Hi':'Dear'} ${v.recipient||'there'},`);add('',v.context);add('',v.request);add('',`${v.tone==='Concise'?'Regards':'Kind regards'},\n${v.sender||''}`);return{title:v.subject||v.purpose||'Professional email',subtitle:'Subject',sections}
 case 'interview-practice':interviewQuestions(v).forEach(q=>{if(d.answers[q]?.trim())add(q,d.answers[q])});return{title:'Interview practice notes',subtitle:group(v.role,v.level,v.topic),sections}
 default:return{title,sections}
 }
}
export function documentText(doc:CampusDoc){return [doc.title,doc.headline,doc.subtitle,...doc.sections.map(s=>[s.heading,s.lead,s.meta,s.text,s.bullets?.map(b=>'• '+b).join('\n'),s.table?[s.table.heads.join(' | '),...s.table.rows.map(r=>r.join(' | '))].join('\n'):null].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n')}
