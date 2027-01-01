import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { adPlacements } from '@/lib/platform-options'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
function json(value: unknown, status=200) { return NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}}) }
async function authorize(req: NextRequest) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, secret=process.env.SUPABASE_SERVICE_ROLE_KEY, adminId=process.env.FOC_ADMIN_USER_ID
  if(!url||!anon||!secret||!adminId) return { response:json({error:'Server configuration incomplete.'},500) }
  const token=req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if(!token) return {response:json({error:'Authentication required.'},401)}
  const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}
  const {data,error}=await createClient(url,anon,options).auth.getUser(token)
  if(error||!data.user) return {response:json({error:'Invalid session.'},401)}
  if(data.user.id!==adminId) return {response:json({error:'Access denied.'},403)}
  return {db:createClient(url,secret,options)}
}
export async function GET(req:NextRequest){
  try{
    const auth=await authorize(req); if(!auth.db)return auth.response!
    const scope=req.nextUrl.searchParams.get('scope')
    const page=Math.min(10000,Math.max(1,Math.floor(Number(req.nextUrl.searchParams.get('page'))||1)))
    const range=[(page-1)*50,page*50-1] as const
    if(scope==='inclusion'){
      const {data,error,count}=await auth.db.from('provider_inclusion_requests').select('*',{count:'exact'}).order('created_at',{ascending:false}).range(...range)
      if(error)throw error
      const ids=(data||[]).map(r=>r.provider_id)
      const lookup=ids.length?await auth.db.from('providers').select('id,full_name,profession,whatsapp,email,is_approved,inclusion_badge').in('id',ids):{data:[],error:null}
      if(lookup.error)throw lookup.error
      return json({rows:(data||[]).map(r=>({...r,provider:lookup.data?.find(p=>String(p.id)===r.provider_id)||null})),total:count||0})
    }
    if(scope==='insights'){
      const since=new Date(Date.now()-29*86400000).toISOString().slice(0,10)
      const {data,error}=await auth.db.from('campus_search_topics').select('day,topic,searches').gte('day',since).order('day',{ascending:false}).limit(400);if(error)throw error;return json({rows:data||[]})
    }
    if(scope==='ads'){
      const {data,error,count}=await auth.db.from('shop_ads').select('*',{count:'exact'}).order('created_at',{ascending:false}).range(...range)
      if(error)throw error
      return json({rows:data||[],total:count||0})
    }
    return json({error:'Unknown request.'},400)
  }catch(e){console.error('Platform admin read failed');return json({error:'Unable to load records. Check the migration and configuration.'},500)}
}
function https(value:unknown){if(typeof value!=='string'||value.length>2048)return null;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
export async function POST(req:NextRequest){
  try{
    const auth=await authorize(req);if(!auth.db)return auth.response!
    const body=await req.json();const {scope,action,id}=body
    if(scope==='inclusion'){
      if(action==='add'){if(typeof id!=='string'||id.length>100||body.confirmed!==true)return json({error:'Confirm that the provider requested participation.'},400);const {error}=await auth.db.rpc('foc_admin_add_inclusion',{p_provider_id:id,p_public_consent:body.consent===true});if(error)throw error;return json({ok:true})}
      if(typeof id!=='string'||id.length>100||!['pending','contacted','approved','declined','withdrawn'].includes(action))return json({error:'Invalid request.'},400)
      const {error}=await auth.db.rpc('foc_review_inclusion',{p_provider_id:id,p_status:action});if(error)throw error;return json({ok:true})
    }
    if(scope==='ads'){
      if(action==='delete'||action==='toggle'){
        if(typeof id!=='string'||id.length>100)return json({error:'Invalid advert.'},400)
        const result=await (action==='delete'?auth.db.from('shop_ads').delete().eq('id',id):auth.db.from('shop_ads').update({is_active:body.active===true}).eq('id',id)).select('id').single();if(result.error)throw result.error;return json({ok:true})
      }
      if(action==='save'){
        const title=typeof body.title==='string'?body.title.trim().slice(0,160):'';const target_url=https(body.target_url);const image_url=body.image_url?https(body.image_url):''
        if(!title||!target_url||image_url===null||!adPlacements.some(([v])=>v===body.placement))return json({error:'Enter a title, valid HTTPS links and placement.'},400)
        const values={title,target_url,image_url,placement:body.placement,is_active:body.active===true}
        const result=await (id?auth.db.from('shop_ads').update(values).eq('id',id):auth.db.from('shop_ads').insert(values)).select('id').single();if(result.error)throw result.error;return json({ok:true})
      }
    }
    return json({error:'Unknown request.'},400)
  }catch(e){console.error('Platform admin update failed');return json({error:'Unable to save. Check the database migration and existing table constraints.'},500)}
}
