import { supabase } from '@/integrations/supabase/client';
export async function readAccess() {
 const { data:{user},error } = await supabase.auth.getUser();
 if (error || !user) return null;
 const [{data:roles,error:roleError},{data:subscription,error:subscriptionError},{data:profile,error:profileError}]=await Promise.all([
  supabase.from('user_roles').select('role').eq('user_id',user.id),
  supabase.from('subscriptions').select('*, subscription_plans(name)').eq('user_id',user.id).maybeSingle(),
  supabase.from('profiles').select('*').eq('id',user.id).single(),
 ]);
 if(roleError || subscriptionError || profileError) throw new Error('تعذّر التحقق من الحساب. حاول مرة أخرى.');
 return {user,isMaster:roles?.some(r=>r.role==='master') ?? false,subscription,profile};
}
export type Access = NonNullable<Awaited<ReturnType<typeof readAccess>>>;
