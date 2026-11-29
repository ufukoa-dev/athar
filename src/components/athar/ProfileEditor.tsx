import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog,DialogContent,DialogHeader,DialogTitle } from '@/components/ui/dialog';
import { useWorkspace } from '@/lib/saas/workspace';
import { saveProfile } from '@/lib/saas/workspace.functions';
import { profileSchema,type Profile } from '@/lib/saas/domain';
const labels:Record<keyof Profile,string>={fullName:'الاسم',dateOfBirth:'تاريخ الميلاد',lifespanYears:'سنوات العمر التقديرية',placeOfBirth:'مكان الولادة',childhoodCity:'أين كبرت',manifesto:'مبدؤك',currency:'العملة',primaryEducation:'الابتدائية',secondaryEducation:'الثانوية',higherEducation:'الجامعة',cash:'السيولة الحالية ($)',weight:'الوزن (kg)'};
export function ProfileEditor(){
 const {profile}=useWorkspace();const [values,setValues]=useState<Profile>(profile);const [open,setOpen]=useState(false);const [busy,setBusy]=useState(false);const save=useServerFn(saveProfile);const client=useQueryClient();
 return <><Button variant="outline" onClick={()=>{setValues(profile);setOpen(true);}}><Pencil/>ملفي</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent dir="rtl" className="max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>ملفي الشخصي</DialogTitle></DialogHeader><form className="grid gap-4 sm:grid-cols-2" onSubmit={async e=>{e.preventDefault();const parsed=profileSchema.safeParse(values);if(!parsed.success){toast.error(parsed.error.issues[0]?.message ?? 'تحقق من الحقول');return;}setBusy(true);try{await save({data:parsed.data});await client.invalidateQueries({queryKey:['workspace']});setOpen(false);toast.success('تم الحفظ');}catch{toast.error('تعذّر حفظ ملفك');}finally{setBusy(false);}}}>
 {Object.entries(labels).filter(([key])=>key!=='currency').map(([key,label])=>{const k=key as keyof Profile;return <div key={key} className="space-y-2"><Label htmlFor={`profile-${key}`}>{label}</Label><Input id={`profile-${key}`} type={key==='dateOfBirth'?'date':typeof values[k]==='number'?'number':'text'} value={values[k]} onChange={e=>setValues(v=>({...v,[k]:typeof v[k]==='number'?Number(e.target.value):e.target.value}))}/></div>;})}<Button disabled={busy} className="sm:col-span-2" type="submit">{busy?'جارٍ الحفظ…':'حفظ'}</Button></form></DialogContent></Dialog></>;
}
