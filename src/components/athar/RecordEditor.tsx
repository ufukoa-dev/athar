import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog,DialogContent,DialogHeader,DialogTitle,DialogFooter } from '@/components/ui/dialog';
import { schemas,defaults,stageLabel,contractLabel,toolCategoryLabel,type Kind,type Entity } from '@/lib/saas/domain';
import { saveRecord,deleteRecord } from '@/lib/saas/workspace.functions';
import { useWorkspace } from '@/lib/saas/workspace';
const labels:Record<string,string>={name:'الاسم',tagline:'وصف مختصر',stage:'المرحلة',valuation:'القيمة التقديرية ($)',mrr:'الدخل الشهري ($)',cost:'التكلفة ($)',hours:'الساعات',hourlyRate:'قيمة ساعة المؤسس ($)',launch:'تاريخ الإطلاق',url:'رابط الموقع',role:'الدور',method:'وسيلة الدفع',venture:'المشروع',contract:'نوع العقد',share:'حصة الأرباح (%)',fixed:'الأجر المتفق عليه ($)',paid:'المدفوع ($)',pending:'المستحق ($)',tool:'الأداة',category:'الفئة',billing:'الفوترة',date:'التاريخ',desc:'الوصف',amount:'المبلغ ($)',personal:'شخصي',title:'المحطة',location:'المكان',reflection:'تأمل',level:'المستوى',goal:'هدف الجلسة',minutes:'الدقائق',focus:'التركيز (1–5)',day:'التاريخ',type:'التمرين',intensity:'الشدة'};
export const kindLabels:Record<Kind,string>={venture:'مشروع',collaborator:'متعاون',tool:'أداة',transaction:'حركة مالية',milestone:'محطة حياة',skill:'مهارة',session:'جلسة تركيز',workout:'تمرين'};
export function RecordEditor<K extends Kind>({kind,record,label}:{kind:K;record?:Entity<K>;label?:string}){
 const [open,setOpen]=useState(false);const [busy,setBusy]=useState(false);
 const [values,setValues]=useState<Record<string,unknown>>({...defaults[kind],...record});
 const save=useServerFn(saveRecord); const remove=useServerFn(deleteRecord);const client=useQueryClient();const {ventures}=useWorkspace();
 async function submit(){
  const parsed=schemas[kind].safeParse(values);if(!parsed.success){toast.error(parsed.error.issues[0]?.message ?? 'تحقق من الحقول');return;}
  setBusy(true);try{await save({data:{...(record ? {id:record.id}:{}),kind,data:parsed.data}});await client.invalidateQueries({queryKey:['workspace']});toast.success('تم الحفظ');setOpen(false);}catch(error){toast.error(error instanceof Error ? error.message:'تعذّر الحفظ');}finally{setBusy(false);}
 }
 async function erase(){if(!record || !window.confirm('حذف هذا السجل نهائياً؟'))return;setBusy(true);try{await remove({data:{id:record.id}});await client.invalidateQueries({queryKey:['workspace']});setOpen(false);toast.success('تم الحذف');}catch{toast.error('تعذّر الحذف');}finally{setBusy(false);}}
 return <><Button variant={record?'ghost':'default'} size={record?'icon':'default'} aria-label={record ? `تعديل ${kindLabels[kind]}`:label ?? `إضافة ${kindLabels[kind]}`} title={record ? `تعديل ${kindLabels[kind]}`:undefined} onClick={()=>{setValues({...defaults[kind],...record});setOpen(true);}}>{record ? <Pencil/>:<><Plus/>{label ?? kindLabels[kind]}</>}</Button>
 <Dialog open={open} onOpenChange={setOpen}><DialogContent dir="rtl" className="max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>{record?'تعديل':'إضافة'} {kindLabels[kind]}</DialogTitle></DialogHeader>
 <form onSubmit={e=>{e.preventDefault();void submit();}} className="space-y-5"><div className="grid gap-4 sm:grid-cols-2">{Object.entries(defaults[kind]).map(([key,defaultValue])=>{
 const options=key==='stage'?stageLabel:key==='contract'?contractLabel:key==='category' && kind==='tool'?toolCategoryLabel:null;
 const fieldId=`${kind}-${key}`;
 return <div key={key} className="space-y-2"><Label htmlFor={fieldId}>{labels[key] ?? key}</Label>{typeof defaultValue==='boolean'?<input id={fieldId} type="checkbox" checked={Boolean(values[key])} onChange={e=>setValues(v=>({...v,[key]:e.target.checked}))}/>:options?<select id={fieldId} className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={String(values[key])} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}>{Object.entries(options).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>:key==='venture'?<select id={fieldId} className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={String(values[key])} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}><option value="">—</option>{ventures.map(v=><option key={v.id} value={v.name}>{v.name}</option>)}</select>:<Input id={fieldId} type={typeof defaultValue==='number'?'number':['date','day','launch'].includes(key)?'date':'text'} step={typeof defaultValue==='number'?'any':undefined} className={typeof defaultValue==='number'?'num':''} value={String(values[key] ?? '')} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))}/>}</div>;
 })}</div><DialogFooter><Button disabled={busy} type="submit">{busy?'جارٍ الحفظ…':'حفظ'}</Button>{record && <Button disabled={busy} type="button" variant="destructive" onClick={()=>void erase()}><Trash2/>حذف</Button>}</DialogFooter></form></DialogContent></Dialog></>;
}
