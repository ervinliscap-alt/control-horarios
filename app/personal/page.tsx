import {redirect} from 'next/navigation';
import {createClient} from '../../lib/supabase/server';
import AppShell from '../../components/app-shell';
import PersonnelRegistry from '../../components/personnel-registry';

type Params = Record<string,string|string[]|undefined>;
export default async function Page({searchParams}:{searchParams:Promise<Params>}){
 const s=await createClient(),{data:{user}}=await s.auth.getUser();
 if(!user)redirect('/login');
 const {data:p}=await s.from('profiles').select('full_name,role,active,app_access').eq('id',user.id).single();
 if(!p?.active||!p.app_access||!['ADMIN','RRHH'].includes(p.role))redirect('/dashboard');
 const params=await searchParams;
 const get=(k:string)=>typeof params[k]==='string'?(params[k] as string).trim().slice(0,150):'';
 const code=get('code'),name=get('name');
 const type=['OPERATIVO','CONTROL'].includes(get('type'))?get('type'):'';
 const role=['ADMIN','RRHH','OPERACIONES','SUPERVISOR','GUARDIA','AUDITOR'].includes(get('role'))?get('role'):'';
 const size=[20,50,100].includes(Number(get('size')))?Number(get('size')):20;
 const requested=Number(get('page'));
 const page=Number.isSafeInteger(requested)&&requested>0&&requested<=1000000?requested:1;
 const escapeLike=(v:string)=>v.replace(/[\\%_]/g,'\\$&');
 let q=s.from('personnel').select('*',{count:'exact'});
 if(code)q=q.ilike('person_code',`%${escapeLike(code)}%`);
 if(name)q=q.ilike('full_name',`%${escapeLike(name)}%`);
 if(type)q=q.eq('personnel_type',type);
 if(role)q=q.eq('intended_role',role);
 const {data:people,count,error}=await q.order('person_code').order('id').range((page-1)*size,page*size-1);
 const total=count??0, pages=Math.max(1,Math.ceil(total/size));
 if(!error&&page>pages){const next=new URLSearchParams({code,name,type,role,size:String(size),page:String(pages)});redirect('/personal?'+next.toString());}
 return <AppShell title="Personal" user={p?.full_name||user.email||''} role={p?.role||''}><PersonnelRegistry key={JSON.stringify([code,name,type,role,size,page])} people={people||[]} role={p?.role||''} filters={{code,name,type,role,size,page,total,error:!!error}}/></AppShell>;
}
