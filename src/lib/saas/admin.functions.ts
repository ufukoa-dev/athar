import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
const subscriptionSchema=z.object({plan_id:z.string().uuid(),status:z.enum(['active','suspended']),starts_at:z.string().datetime(),ends_at:z.string().datetime().nullable()}).refine(s=>!s.ends_at || Date.parse(s.ends_at)>Date.parse(s.starts_at),'تاريخ الانتهاء يجب أن يلي البداية');
export const listAdmin=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({page:z.number().int().nonnegative().default(0),search:z.string().max(200).default('')}).parse(input)).handler(async({data,context})=>{
 const {data:allowed}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'master'});
 if(!allowed) throw new Error('غير مسموح.');
 let query=context.supabase.from('subscriptions').select('*, subscription_plans(*)',{count:'exact'}).order('created_at',{ascending:false});
 if(data.search) query=query.ilike('email',`%${data.search.replace(/[%_]/g,'')}%`);
 const [{data:accounts,error,count},{data:plans,error:planError}]=await Promise.all([query.range(data.page*25,data.page*25+24),context.supabase.from('subscription_plans').select('*').order('price')]);
 if(error || planError) throw new Error('تعذّر تحميل الحسابات.');
 return {accounts:accounts ?? [],plans:plans ?? [],count:count ?? 0};
});
export const createAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({email:z.email(),name:z.string().trim().min(1).max(200),password:z.string().min(12).max(128),subscription:subscriptionSchema}).parse(input)).handler(async({data,context})=>{
 const {data:allowed}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'master'});
 if(!allowed) throw new Error('غير مسموح.');
 const {data:plan}=await context.supabase.from('subscription_plans').select('id,active').eq('id',data.subscription.plan_id).single();
 if(!plan?.active) throw new Error('اختر باقة نشطة.');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:created,error}=await supabaseAdmin.auth.admin.createUser({email:data.email.toLowerCase(),password:data.password,email_confirm:true,user_metadata:{display_name:data.name}});
 if(error || !created.user) throw new Error('تعذّر إنشاء الحساب. قد يكون البريد مستخدماً أو كلمة المرور غير مقبولة.');
 const {error:subError}=await context.supabase.from('subscriptions').insert({...data.subscription,user_id:created.user.id,email:data.email.toLowerCase(),account_name:data.name});
 if(subError){ await supabaseAdmin.auth.admin.deleteUser(created.user.id); throw new Error('تعذّر حفظ الاشتراك؛ لم يُنشأ الحساب.'); }
 return {success:true};
});
export const updateAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({user_id:z.string().uuid(),name:z.string().trim().min(1).max(200),subscription:subscriptionSchema}).parse(input)).handler(async({data,context})=>{
 const {data:allowed}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'master'});
 if(!allowed || data.user_id===context.userId) throw new Error('غير مسموح.');
 const {data:updated,error}=await context.supabase.from('subscriptions').update({...data.subscription,account_name:data.name}).eq('user_id',data.user_id).select('user_id').single();
 if(error || !updated) throw new Error('تعذّر تعديل الاشتراك.');
 return {success:true};
});
export const removeAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({user_id:z.string().uuid()}).parse(input)).handler(async({data,context})=>{
 const {data:allowed}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'master'});
 const {data:isSubscriber}=await context.supabase.rpc('has_role',{_user_id:data.user_id,_role:'subscriber'});
 const {data:isMaster}=await context.supabase.rpc('has_role',{_user_id:data.user_id,_role:'master'});
 if(!allowed || !isSubscriber || isMaster || data.user_id===context.userId) throw new Error('غير مسموح.');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {error}=await supabaseAdmin.auth.admin.deleteUser(data.user_id);
 if(error) throw new Error('تعذّر حذف الحساب.');
 return {success:true};
});
export const changePassword=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({user_id:z.string().uuid(),password:z.string().min(12).max(128)}).parse(input)).handler(async({data,context})=>{
 const {data:allowed}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'master'});
 const {data:subscriber}=await context.supabase.rpc('has_role',{_user_id:data.user_id,_role:'subscriber'});
 const {data:master}=await context.supabase.rpc('has_role',{_user_id:data.user_id,_role:'master'});
 if(!allowed || !subscriber || master) throw new Error('غير مسموح.');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {error}=await supabaseAdmin.auth.admin.updateUserById(data.user_id,{password:data.password});
 if(error) throw new Error('تعذّر تغيير كلمة المرور.');
 return {success:true};
});
export const savePlan=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({id:z.string().uuid().optional(),name:z.string().trim().min(1).max(100),price:z.coerce.number().finite().nonnegative(),duration_days:z.number().int().positive().nullable(),active:z.boolean(),currency:z.literal('USD')}).parse(input)).handler(async({data,context})=>{
 const {data:allowed}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'master'});
 if(!allowed) throw new Error('غير مسموح.');
 const {id,...row}=data;
 const result=id ? await context.supabase.from('subscription_plans').update(row).eq('id',id).select('id').single() : await context.supabase.from('subscription_plans').insert(row).select('id').single();
 if(result.error) throw new Error('تعذّر حفظ الباقة.');
 return {success:true};
});
