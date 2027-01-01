import { supabase } from '@/lib/supabase/client'
export async function platformAdmin(scope:'inclusion'|'ads'|'insights', page=1, body?:Record<string,unknown>){
  const {data}=await supabase.auth.getSession();if(!data.session)throw new Error('Sign in to your administrator account.')
  const response=await fetch(`/api/admin/platform?scope=${scope}&page=${page}`,{cache:'no-store',method:body?'POST':'GET',headers:{Authorization:`Bearer ${data.session.access_token}`,'Content-Type':'application/json'},body:body?JSON.stringify({...body,scope}):undefined})
  const result=await response.json();if(!response.ok)throw new Error(result.error||'Action failed.');return result
}
