import {redirect} from 'next/navigation';
import {createClient} from '../../lib/supabase/server';
import AppShell from '../../components/app-shell';
import {SiteForm} from '../../components/forms';
import SiteList from '../../components/site-list';
export default async function Page(){
 const s=await createClient(),{data:{user}}=await s.auth.getUser();
 if(!user)redirect('/login');
 const {data:p}=await s.from('profiles').select('full_name,role').eq('id',user.id).single();
 if(!p)redirect('/login');
 const {data:clients,error:clientError}=await s.from('clients').select('id,name').eq('active',true).order('name');
 const {data:sites,error:siteError}=await s.from('sites').select('id,client_id,name,address,geofence_radius_m,active,clients(name)').order('name');
 const edit=['ADMIN','OPERACIONES'].includes(p.role||'');
 return <AppShell title="Instalaciones" user={p.full_name||user.email||''} role={p.role||''}>
 {clientError&&<p className="error">No se pudieron consultar los clientes: {clientError.message}</p>}
 {edit&&!clientError&&<div className="panel"><h3>Nueva instalación</h3><SiteForm clients={clients||[]}/></div>}
 <div className="panel">{siteError?<p className="error">No se pudieron consultar las instalaciones: {siteError.message}</p>:<SiteList items={sites||[]} options={clients||[]} editable={edit&&!clientError}/>}</div>
 </AppShell>;
}
