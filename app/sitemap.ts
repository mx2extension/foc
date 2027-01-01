import type {MetadataRoute} from 'next'
import {supabaseServer} from '@/lib/supabase/server'
import {tools} from '@/lib/campus-toolkit'
import {guides} from '@/lib/campus-guides'
export const revalidate=3600
const base='https://findoncampus.com'
async function ids(table:string,approved=false){const result:string[]=[];for(let offset=0;;offset+=500){let q=supabaseServer.from(table).select('id').order('id').range(offset,offset+499);if(approved)q=q.eq('is_approved',true);const {data,error}=await q;if(error){console.error('Sitemap source failed:',table);break}result.push(...(data||[]).map(r=>String(r.id)));if((data||[]).length<500)break}return result}
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const staticPaths=['','/toolkit','/resources/library','/providers','/books','/courses','/resources','/news','/about','/contact','/advertise','/faq','/community','/shop','/privacy','/become-a-provider','/terms','/social-growth',...tools.map(t=>'/toolkit/'+t.slug),...guides.map(g=>'/resources/guides/'+g.slug)];const sources=await Promise.all([ids('providers',true),ids('books'),ids('courses'),ids('news_updates')]);const kinds=['providers','books','courses','news'];return [...staticPaths.map(path=>({url:base+path,changeFrequency:'weekly' as const,priority:path===''?1:.8})),...sources.flatMap((entries,i)=>entries.map(id=>({url:`${base}/${kinds[i]}/${encodeURIComponent(id)}`,changeFrequency:'weekly' as const,priority:.6})))]}
