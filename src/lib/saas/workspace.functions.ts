import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { schemas, profileSchema, type Kind } from './domain';
import type { Json } from '@/integrations/supabase/types';
export const getWorkspace = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:active,error:accessError}=await context.supabase.rpc('has_active_subscription',{_user_id:context.userId});
 if(accessError || !active) throw new Error('اشتراكك غير نشط. تواصل مع المالك.');
 const records=[];
 for(let offset=0;;offset+=1000){
  const {data,error}=await context.supabase.from('workspace_records').select('*').eq('user_id',context.userId).order('created_at',{ascending:false}).range(offset,offset+999);
  if(error) throw new Error('تعذّر تحميل بياناتك.');
  records.push(...data);
  if(data.length<1000) break;
 }
 const {data:profile,error}=await context.supabase.from('profiles').select('*').eq('id',context.userId).single();
 if(error) throw new Error('تعذّر تحميل ملفك.');
 return {records,profile};
});
const kindSchema = z.enum(['venture','collaborator','tool','transaction','milestone','skill','session','workout']);
export const saveRecord=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({id:z.string().uuid().optional(),kind:kindSchema,data:z.unknown()}).parse(input)).handler(async({data,context})=>{
 const payload=schemas[data.kind as Kind].parse(data.data);
 const row={kind:data.kind,data:payload as Json,updated_at:new Date().toISOString()};
 if(data.id){ const {data:updated,error}=await context.supabase.from('workspace_records').update(row).eq('id',data.id).eq('user_id',context.userId).select('id').single(); if(error || !updated) throw new Error('تعذّر حفظ التعديل. تحقق من اشتراكك.'); }
 else {const {error}=await context.supabase.from('workspace_records').insert({...row,user_id:context.userId}); if(error) throw new Error('تعذّر حفظ السجل. تحقق من اشتراكك.');}
 return {success:true};
});
export const deleteRecord=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({id:z.string().uuid()}).parse(input)).handler(async({data,context})=>{
 const {data:removed,error}=await context.supabase.from('workspace_records').delete().eq('id',data.id).eq('user_id',context.userId).select('id').single();
 if(error || !removed) throw new Error('تعذّر حذف السجل.');
 return {success:true};
});
export const saveProfile=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>profileSchema.parse(input)).handler(async({data,context})=>{
 const {data:active}=await context.supabase.rpc('has_active_subscription',{_user_id:context.userId});
 if(!active) throw new Error('اشتراكك غير نشط.');
 const {error}=await context.supabase.from('profiles').update({display_name:data.fullName,preferences:data}).eq('id',context.userId);
 if(error) throw new Error('تعذّر حفظ ملفك.');
 return {success:true};
});
