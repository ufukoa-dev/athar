import { z } from 'zod';
const text = z.string().trim().max(500);
const name = text.min(1);
const number = z.coerce.number().finite().nonnegative();
const date = z.string().refine(v => /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)), 'تاريخ غير صالح');
export const stageLabel = { ideation: 'فكرة', building: 'قيد البناء', live_beta: 'إطلاق تجريبي', monetizing: 'يدرّ دخلاً', scale: 'توسّع', archived: 'مؤرشف', exited: 'تم البيع' };
export type Stage = keyof typeof stageLabel;
export const contractLabel: Record<string,string> = { fixed_price: 'أجر مقطوع', hourly: 'بالساعة', profit_share: 'شراكة أرباح', equity_share: 'حصة ملكية', hybrid: 'مختلط' };
export const toolCategoryLabel: Record<string,string> = { ai_generation:'توليد بالذكاء الاصطناعي', ai_api:'واجهات نماذج', hosting_db:'استضافة', domain_dns:'نطاقات', software_license:'تراخيص', hardware:'أجهزة', marketing_tool:'تسويق' };
export const schemas = {
 venture: z.object({ name, tagline:text, stage:z.enum(['ideation','building','live_beta','monetizing','scale','archived','exited']), valuation:number, mrr:number, cost:number, hours:number, hourlyRate:number, launch:z.union([date,z.literal('')]), url:text.refine(v => !v || /^(https?:\/\/)?[\w.-]+(?:\.[\w.-]+)(?:[/:?#].*)?$/.test(v),'رابط غير صالح') }),
 collaborator: z.object({ name, role:text, method:text, venture:text, contract:z.enum(['fixed_price','hourly','profit_share','equity_share','hybrid']), share:number.max(100), fixed:number, paid:number, pending:number }),
 tool: z.object({ tool:name, category:z.enum(['ai_generation','ai_api','hosting_db','domain_dns','software_license','hardware','marketing_tool']),cost:number,billing:text,venture:text,date }),
 transaction: z.object({ date,desc:name,category:text,amount:z.coerce.number().finite(),venture:text,personal:z.boolean() }),
 milestone: z.object({ date,title:name,category:text,location:text,reflection:text }),
 skill: z.object({ name,category:text,level:number.int().min(1).max(10),hours:number }),
 session: z.object({ goal:name,minutes:number.int().positive(),focus:number.int().min(1).max(5),day:date,venture:text }),
 workout: z.object({ type:name,minutes:number.int().positive(),intensity:text,day:date }),
};
export type Kind = keyof typeof schemas;
export type Entity<K extends Kind> = z.infer<(typeof schemas)[K]> & { id:string };
export type Venture = Entity<'venture'>;
export type Profile = { fullName:string; dateOfBirth:string; lifespanYears:number; placeOfBirth:string; childhoodCity:string; manifesto:string; currency:string; primaryEducation:string; secondaryEducation:string; higherEducation:string; cash:number; weight:number };
export const profileSchema = z.object({fullName:name,dateOfBirth:z.union([date,z.literal('')]),lifespanYears:number.int().min(1).max(120),placeOfBirth:text,childhoodCity:text,manifesto:text,currency:z.literal('USD'),primaryEducation:text,secondaryEducation:text,higherEducation:text,cash:number,weight:number});
export const emptyProfile: Profile = {fullName:'',dateOfBirth:'',lifespanYears:80,placeOfBirth:'',childhoodCity:'',manifesto:'',currency:'USD',primaryEducation:'',secondaryEducation:'',higherEducation:'',cash:0,weight:0};
export const today = () => new Date().toISOString().slice(0,10);
export const defaults = {
 venture:{name:'',tagline:'',stage:'ideation',valuation:0,mrr:0,cost:0,hours:0,hourlyRate:0,launch:'',url:''},
 collaborator:{name:'',role:'',method:'',venture:'',contract:'fixed_price',share:0,fixed:0,paid:0,pending:0},
 tool:{tool:'',category:'ai_generation',cost:0,billing:'شهري',venture:'',date:today()},
 transaction:{date:today(),desc:'',category:'',amount:0,venture:'',personal:false},
 milestone:{date:today(),title:'',category:'personal',location:'',reflection:''},
 skill:{name:'',category:'',level:1,hours:0},
 session:{goal:'',minutes:50,focus:5,day:today(),venture:''},
 workout:{type:'',minutes:30,intensity:'متوسطة',day:today()},
} as const;
export function money(n:number,digits=0) { return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:digits}).format(n); }
export function weeksLived(dob:string,now:Date) { return dob ? Math.max(0,Math.floor((now.getTime()-Date.parse(dob))/(7*86400000))) : 0; }
export function monthlyCashflow(transactions:Entity<'transaction'>[],now=new Date()) {
 return Array.from({length:6},(_,i)=> { const d=new Date(now.getFullYear(),now.getMonth()-5+i,1); const month=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; const rows=transactions.filter(t=>t.date.startsWith(month)); return {m:d.toLocaleDateString('ar',{month:'short'}),income:rows.reduce((a,t)=>a+Math.max(0,t.amount),0),expense:rows.reduce((a,t)=>a+Math.max(0,-t.amount),0)}; });
}
