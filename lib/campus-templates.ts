export type Font = 'Sans'|'Serif'|'Condensed'|'Playfair'|'Jost'|'Raleway'|'Caveat'
export type Layout = 'left'|'center'|'compact'|'formal'|'large'|'banner'|'sidebar'|'editorial'|'split'|'frame'|'monogram'|'stacked'
export type Template = { id:string; label:string; font:Font; accent:string; background:string; layout:Layout; description:string; portrait?:boolean }
const make=(id:string,label:string,font:Font,accent:string,layout:Layout,description:string,background='#FFFFFF',portrait=false):Template=>({id,label,font,accent,layout,description,background,portrait})
const conservative:Template[]=[
 make('classic','Classic','Sans','#263342','left','Traditional single-column layout'),
 make('executive','Executive','Serif','#233D32','center','Centered name and contact details'),
 make('corporate','Corporate','Condensed','#193D63','compact','Compact professional layout'),
 make('modern','Modern','Jost','#203C48','large','Strong typography and clean spacing'),
 make('academic','Academic','Serif','#292929','formal','Education-first, formal presentation'),
 make('graduate','Graduate','Sans','#593C60','left','Education-first, compact and clear'),
 make('editorial','Editorial','Playfair','#342C27','editorial','Refined display typography, wide margins'),
 make('studio','Studio','Raleway','#184D4A','left','Contemporary type and open spacing'),
 make('traditional','Traditional','Serif','#222222','left','Classic serif name and clear section headings'),
 make('minimal','Minimal','Jost','#333333','center','Simple centered name, restrained typography'),
]
// CVs have a separate design system from cover letters and other documents.
// Existing template IDs are retained so previously saved drafts still work.
const cvTemplates:Template[]=[
 make('classic','Classic','Sans','#263342','left','Single column, generous typography and clear section hierarchy'),
 make('executive','Executive','Serif','#233D32','center','Centered name, refined serif headings and balanced spacing'),
 make('corporate','Corporate','Sans','#193D63','sidebar','Navy contact and skills sidebar, experience in the main column'),
 make('modern','Modern','Jost','#203C48','banner','Full-width contrast header with a structured single-column body'),
 make('academic','Academic','Serif','#292929','formal','Education-first academic CV with traditional serif typography'),
 make('graduate','Graduate','Sans','#593C60','split','Education-first layout with a soft plum skills column'),
 make('editorial','Editorial','Playfair','#342C27','editorial','Separate section labels and wide editorial content column'),
 make('studio','Studio','Raleway','#184D4A','sidebar','Large name and a dark green right-hand contact and expertise panel'),
 make('traditional','Traditional','Serif','#222222','formal','Centered formal header with understated shaded section headings'),
 make('minimal','Minimal','Jost','#333333','large','Split name and contact header with an uncluttered body'),
]
export type CvDesign='plain'|'center'|'side-left'|'banner'|'academic'|'side-right-light'|'editorial'|'side-right-dark'|'banded'|'split'
export function cvDesignFor(id?:string):CvDesign{
 const map:Record<string,CvDesign>={classic:'plain',executive:'center',corporate:'side-left',modern:'banner',academic:'academic',graduate:'side-right-light',editorial:'editorial',studio:'side-right-dark',traditional:'banded',minimal:'split'}
 return map[id||'classic']||'plain'
}
export function cvSideDesign(d:CvDesign){return d==='side-left'||d==='side-right-light'||d==='side-right-dark'}
export function cvTint(hex:string){return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*.11+255*.89).toString(16).padStart(2,'0')).join('')}
const stationery:Template[]=[
 make('executive','Executive','Jost','#183348','banner','Full-width branded masthead'),
 make('heritage','Heritage','Playfair','#63412E','center','Formal centered wordmark','#FBF7F0'),
 make('atelier','Atelier','Raleway','#22554A','sidebar','Full-height colour panel and offset body'),
 make('folio','Folio','Serif','#713C43','editorial','Wide editorial margins and elegant typography','#FFFCF8'),
 make('modern','Modern','Jost','#233A61','split','Colour-blocked corner masthead'),
 make('classic','Classic','Sans','#263342','left','Restrained branded contact header'),
 make('signature','Signature','Playfair','#5B3841','frame','Fine inset frame on warm paper','#F8F2E8'),
 make('minimal','Minimal','Raleway','#222222','large','Oversized business name, generous whitespace'),
]
const cards:Template[]=[
 make('studio','Studio','Jost','#153B36','split','Green colour panel and logo'),
 make('signature','Signature','Playfair','#654B36','center','Warm ivory, centered wordmark','#F9F2E7'),
 make('contrast','Contrast','Raleway','#F5D085','banner','Gold on a charcoal background','#1D2328'),
 make('essential','Essential','Sans','#174B72','left','White contact card with bold name'),
 make('midnight','Midnight','Jost','#D7B66F','center','Centered gold and navy','#14273C'),
 make('gallery','Gallery','Playfair','#713C43','frame','Fine border, editorial lettering','#F8EFF0'),
 make('coastal','Coastal','Raleway','#24736D','sidebar','Asymmetric colour panel','#F0F7F5'),
 make('mono','Mono','Condensed','#202020','compact','Tight modern black and white'),
 make('portrait','Portrait','Jost','#2B455D','split','Vertical portrait with colour block','#F3F5F6',true),
 make('portrait-studio','Portrait Studio','Playfair','#5D392D','center','Vertical centered identity','#F9EDE3',true),
 make('portrait-bold','Portrait Bold','Raleway','#C5DCCB','banner','Vertical dark card with strong type','#183E34',true),
 make('portrait-minimal','Portrait Minimal','Sans','#303030','left','Vertical minimalist identity','#FFFFFF',true),
]
const logos:Template[]=[
 make('atelier','Atelier','Playfair','#27221F','center','Elegant editorial wordmark','#F9F4E9'),
 make('modern','Modernist','Jost','#213E37','center','Geometric sans-serif wordmark'),
 make('signature','Signature','Caveat','#62463C','center','Expressive handwritten lettering','#FAF4E9'),
 make('heritage','Heritage','Serif','#E6D1A5','monogram','Classic monogram and wordmark','#26382E'),
 make('metro','Metro','Condensed','#F1D56E','stacked','Bold stacked uppercase composition','#172333'),
 make('atelier-mono','Studio Monogram','Playfair','#623C48','monogram','Refined initials on blush','#F6E8E8'),
 make('noir','Noir','Raleway','#F3EDE1','center','High-contrast fashion wordmark','#171717'),
 make('coast','Coast','Raleway','#21636A','stacked','Airy contemporary uppercase letters','#EFF7F6'),
 make('classic','Classic','Serif','#181818','center','Traditional serif identity'),
 make('script','Script Studio','Caveat','#214D49','monogram','Handwritten initials and name','#E8F4F0'),
 make('index','Index','Jost','#BA4329','frame','Framed contemporary identity','#FCF2E8'),
 make('folio','Folio','Playfair','#41536F','split','Asymmetric editorial wordmark','#F0F2F5'),
]
const correspondence:Template[]=[
 make('classic','Classic','Sans','#263342','left','Traditional business correspondence'),
 make('executive','Executive','Serif','#233D32','center','Centered formal heading'),
 make('corporate','Corporate','Condensed','#193D63','compact','Compact office format'),
 make('modern','Modern','Jost','#203C48','split','Asymmetric heading and contact block'),
 make('academic','Academic','Serif','#292929','formal','Traditional formal typography'),
 make('graduate','Graduate','Sans','#593C60','banner','Soft plum masthead and clear body'),
 make('editorial','Editorial','Playfair','#342C27','editorial','Oversized serif heading and editorial content'),
]
const billing=[
 stationery[0],stationery[2],stationery[4],stationery[5],stationery[1],stationery[6],stationery[3],stationery[7]
]
export function templatesFor(slug:string):Template[]{
 switch(slug){
 case 'cv-builder':return cvTemplates
 case 'business-card':return cards
 case 'business-name':return logos
 case 'letterhead':return stationery
 case 'invoice-generator':case 'quotation':return billing
 case 'receipt':return billing
 case 'business-proposal':return [stationery[0],stationery[2],stationery[3],stationery[4],stationery[6],stationery[1],stationery[7],stationery[5]]
 case 'cover-letter':return correspondence
 case 'freelance-agreement':return [conservative[0],conservative[1],conservative[2],{...stationery[0],id:'masthead',label:'Masthead'},conservative[6],{...stationery[4],id:'modern'}, {...stationery[2],id:'graduate'}]
 case 'professional-email':case 'interview-practice':return correspondence
 default:return conservative.slice(0,7)
 }
}
export function templateFor(slug:string,id?:string){return templatesFor(slug).find(t=>t.id===id)||templatesFor(slug)[0]}
export const safeColour=(value:unknown,fallback:string)=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:fallback
function luminance(hex:string){const n=parseInt(hex.slice(1),16);const a=[(n>>16)&255,(n>>8)&255,n&255].map(v=>{const x=v/255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
export function darkInk(hex:string){return luminance(hex)>.179?'#111111':'#FFFFFF'}
export function readableAccent(accent:string,bg:string){
 const a=luminance(accent),b=luminance(bg)
 return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5?accent:darkInk(bg)
}
export function paperInk(hex:string){return readableAccent(hex,'#FFFFFF')}
export const prices:Record<string,number>={'cv-builder':500,'business-card':500,'business-name':500,'invoice-generator':300,'cover-letter':300,'freelance-agreement':500,'business-proposal':1000,'quotation':300,'receipt':300,'letterhead':500,'professional-email':300,'interview-practice':300}
export const priceFor=(slug:string)=>prices[slug]||0
export const customPaper=(slug:string)=>!['cv-builder','cover-letter','professional-email','interview-practice','freelance-agreement'].includes(slug)
export const fontFiles:Record<Font,readonly [string,string]>={Sans:['DejaVuSans.ttf','DejaVuSans-Bold.ttf'],Serif:['DejaVuSerif.ttf','DejaVuSerif-Bold.ttf'],Condensed:['DejaVuSansCondensed.ttf','DejaVuSansCondensed-Bold.ttf'],Playfair:['PlayfairDisplay_400Regular.ttf','PlayfairDisplay_700Bold.ttf'],Jost:['Jost_400Regular.ttf','Jost_700Bold.ttf'],Raleway:['Raleway_400Regular.ttf','Raleway_700Bold.ttf'],Caveat:['Caveat_400Regular.ttf','Caveat_700Bold.ttf']}
export type DownloadTier='branded'|'clean'
export const downloadPrice=(slug:string,tier:DownloadTier)=>tier==='branded'?Math.ceil(priceFor(slug)/2):priceFor(slug)

// Shared capabilities are checked in the editor AND by the payment route.
export const organisationLogoAllowed=(slug:string)=>['business-card','invoice-generator','quotation','receipt','letterhead','business-proposal','freelance-agreement'].includes(slug)
export const photoAllowed=(slug:string,id:string)=>slug==='business-card'||(slug==='cv-builder'&&cvSideDesign(cvDesignFor(id)))
export const watermarkAllowed=(slug:string)=>!['business-name','professional-email','interview-practice'].includes(slug)
