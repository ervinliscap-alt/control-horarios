import {redirect} from 'next/navigation';
import {createClient} from '../../lib/supabase/server';
import AppShell from '../../components/app-shell';
import UsersRegistry from '../../components/users-registry';
import InviteUserForm from '../../components/invite-user-form';
export const dynamic='force-dynamic';
export default async function Page(){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/login');
 const {data:p}=await s.from('profiles').select('full_name,role,active,app_access').eq('id',user.id).single();
 if(!p?.active||!p.app_access||!['ADMIN','RRHH'].includes(p.role))redirect('/dashboard');
 const {data,error}=await s.rpc('sbc_list_users_3413b');
 return <AppShell title="Usuarios" user={p.full_name||user.email||''} role={p.role}><InviteUserForm role={p.role}/>{error||!Array.isArray(data)?<p role="alert">No se pudo consultar usuarios. Verifique la instalación SQL y los permisos.</p>:<UsersRegistry rows={data}/>}</AppShell>;
}
