import {redirect} from 'next/navigation';
import {createClient} from '../../lib/supabase/server';
import AppShell from '../../components/app-shell';
import ShiftControl from '../../components/shift-control';
export default async function Page(){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)redirect('/login');
 const {data:p}=await s.from('profiles').select('full_name,role').eq('id',user.id).single();
 if(!p||!['ADMIN','RRHH','OPERACIONES','SUPERVISOR'].includes(p.role))redirect('/dashboard');
 return <AppShell title="Control de turnos" user={p.full_name||user.email||''} role={p.role}><ShiftControl/></AppShell>;
}
