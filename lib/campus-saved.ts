export type SavedKind='books'|'courses'|'providers'
export type SavedItem={kind:SavedKind;id:string;title:string;image?:string|null;detail?:string}
const SAVED='foc_saved_v1',RECENT='foc_recent_v1'
export function readItems(recent=false):SavedItem[]{try{const data=JSON.parse(localStorage.getItem(recent?RECENT:SAVED)||'[]');return Array.isArray(data)?data.filter(v=>v&&['books','courses','providers'].includes(v.kind)&&typeof v.id==='string'&&typeof v.title==='string').slice(0,100):[]}catch{return []}}
export function sameItem(a:SavedItem,b:SavedItem){return a.id===b.id&&a.kind===b.kind}
export function saveItems(items:SavedItem[],recent=false){localStorage.setItem(recent?RECENT:SAVED,JSON.stringify(items.slice(0,recent?12:100)));window.dispatchEvent(new Event('foc-saved-change'))}
