'use client'
import Link from 'next/link'
import { usePathname,useRouter } from 'next/navigation'
import { useState } from 'react'
import ThemeToggle from '@/components/ThemeToggle'
import { adminLogout } from '@/lib/admin-client'
export const adminGroups = [
 {name:'People & inclusion',items:[['providers','Providers','fa-users'],['verifications','Verifications','fa-user-check'],['inclusion','Disability inclusion','fa-universal-access'],['messages','Messages','fa-inbox'],['newsletter','Newsletter','fa-envelope'],['search-insights','Search insights','fa-chart-simple']]},
 {name:'Content & learning',items:[['books','Books','fa-book'],['courses','Courses','fa-graduation-cap'],['pro-books','Pro library','fa-book-open'],['resources','Resources','fa-folder-open'],['news','News & updates','fa-newspaper'],['downloads','Download links','fa-download'],['podcasts','Podcasts','fa-podcast']]},
 {name:'Sales & promotion',items:[['payments','Payments','fa-credit-card'],['book-orders','Book orders','fa-book'],['course-orders','Course orders','fa-graduation-cap'],['foc-products','Shop products','fa-bag-shopping'],['shop-orders','Shop orders','fa-truck'],['shop-ads','Advertising','fa-bullhorn'],['smm-orders','Social growth orders','fa-rocket']]},
] as const
const base='/dashboard/admin'
export default function AdminShell({children}:{children:React.ReactNode}){
 const pathname=usePathname(),router=useRouter();const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const current=adminGroups.flatMap(g=>[...g.items]).find(([id])=>pathname===`${base}/${id}`)
 async function logout(){setBusy(true);setError('');try{await adminLogout();router.replace('/admin-login')}catch{setError('Unable to sign out. Try again.')}finally{setBusy(false)}}
 return <div className="foc-admin-shell max-w-[1740px] mx-auto px-3 sm:px-5 lg:px-7 py-5 lg:py-8">
   <div className="flex items-center justify-between gap-3 mb-4 rounded-xl border p-3 lg:p-4" style={{background:'var(--surface)',borderColor:'var(--border)'}}><div className="flex items-center gap-3"><button type="button" className="lg:hidden px-3 py-2 rounded-lg border text-sm" aria-expanded={open} aria-controls="foc-admin-nav" onClick={()=>setOpen(!open)}><i className="fas fa-bars mr-2"/>Menu</button><div><p className="text-[10px] uppercase tracking-wider text-muted">FindOneCampus · Administration</p><p className="font-semibold text-sm">{current?.[1]||'Overview'}</p></div></div><div className="flex gap-3 items-center"><ThemeToggle/><Link href="/" className="hidden sm:inline text-xs text-muted">View site <i className="fas fa-external-link-alt"/></Link><button onClick={()=>void logout()} disabled={busy} className="text-xs font-medium text-red-500 px-2 py-2">{busy?'Signing out…':'Sign out'}</button></div></div>
   {error&&<p role="alert" className="text-red-500 text-sm mb-3">{error}</p>}
   <div className="grid lg:grid-cols-[230px_minmax(0,1fr)] gap-4 lg:gap-6 items-start">
    <aside id="foc-admin-nav" className={`${open?'block':'hidden'} lg:block lg:sticky lg:top-5 rounded-xl border p-3 max-h-[75vh] overflow-y-auto`} style={{background:'var(--surface)',borderColor:'var(--border)'}}>
      <Link onClick={()=>setOpen(false)} href={base} className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${pathname===base?'bg-primary/10 text-primary':'text-muted hover:text-ink'}`}><i className="fas fa-gauge mr-2"/>Overview</Link>
      <input type="search" aria-label="Find admin module" placeholder="Find a module" value={query} onChange={e=>setQuery(e.target.value)} className="form-input !text-xs !py-2 mt-3 mb-2"/>
      {adminGroups.map(g=>{const items=g.items.filter(i=>i[1].toLowerCase().includes(query.toLowerCase()));return items.length?<div key={g.name} className="mt-4"><h2 className="text-[10px] font-semibold px-3 uppercase tracking-wider text-muted mb-1.5">{g.name}</h2>{items.map(([id,label,icon])=><Link key={id} href={`${base}/${id}`} onClick={()=>setOpen(false)} aria-current={pathname===`${base}/${id}`?'page':undefined} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm ${pathname===`${base}/${id}`?'bg-primary/10 text-primary font-semibold':'text-ink hover:bg-paper'}`}><i className={`fas ${icon} w-4 text-center`} aria-hidden="true"/>{label}</Link>)}</div>:null})}
    </aside>
    <div className="foc-admin-content min-w-0">{children}</div>
   </div>
   <style jsx global>{`.foc-admin-content > :first-child { padding-top: 1.25rem !important; padding-bottom: 3rem !important; padding-left: 0.25rem !important; padding-right: 0.25rem !important; width:100%; } .foc-admin-content .sticky { top: 0.5rem; } .foc-admin-content table { min-width: 100%; } @media (max-width: 767px) {.foc-admin-content .premium-card {max-width:100%;} .foc-admin-content {overflow-wrap:anywhere;}}`}</style>
 </div>
}
