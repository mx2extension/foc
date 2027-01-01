'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {supabase} from '@/lib/supabase/client'
import {BOOK_CATALOGUE_FIELDS,COURSE_CATALOGUE_FIELDS} from '@/lib/publication-catalogue'
import type {Publication,PublicationKind} from '@/lib/publication-catalogue'
import PublicationCard from '@/components/PublicationCard'
import SavePublication from '@/components/SavePublication'
export default function PublicationExtras({kind,item}:{kind:PublicationKind;item:Publication}){const [related,setRelated]=useState<Publication[]>([]);useEffect(()=>{let active=true;setRelated([]);const fields=kind==='books'?BOOK_CATALOGUE_FIELDS:COURSE_CATALOGUE_FIELDS;let q=supabase.from(kind).select(fields).neq('id',item.id).order('created_at',{ascending:false}).limit(4);if(item.category)q=q.eq('category',item.category);q.then(({data,error})=>{if(active&&!error)setRelated((data||[]) as unknown as Publication[])});return()=>{active=false}},[kind,item.id,item.category]);return <div className="mt-6"><div className="flex flex-wrap items-center gap-3"><SavePublication item={{kind,id:item.id,title:item.title,image:kind==='books'?item.cover_config?.image_url:item.image_url,detail:item.category||kind}}/><Link href="/saved" className="text-sm text-primary">View saved items</Link></div>{related.length>0&&<section className="mt-9"><h2 className="serif text-2xl sm:text-3xl mb-4">{item.category?'Related':'More'} {kind}</h2><div className="grid grid-cols-2 gap-3">{related.map(r=><PublicationCard key={r.id} item={r} kind={kind}/>)}</div></section>}</div>}
