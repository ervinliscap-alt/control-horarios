import {redirect} from 'next/navigation';
import {createClient} from '../../lib/supabase/server';
import AppShell from '../../components/app-shell';
import {PostForm} from '../../components/forms';
import PostList from '../../components/post-list';
export default async function Page(){
 const s=await createClient(),{data:{user}}=await s.auth.getUser();if(!user)redirect('/login');
 const {data:p}=await s.from('profiles').select('full_name,role').eq('id',user.id).single();
 const {data:sites,error:siteError}=await s.from('sites').select('id,name,client_id,active,clients(name)').order('name');
 const {data:posts,error:postError}=await s.from('guard_posts').select('id,post_code,site_id,name,coverage_hours,active,sites(name,client_id,clients(name))').order('post_code');
 const edit=['ADMIN','OPERACIONES'].includes(p?.role||'');
 const options=(sites||[]).filter(x=>x.active);
 return <AppShell title="Puestos de guardia" user={p?.full_name||user.email||''} role={p?.role||''}>
 {edit&&!siteError&&<div className="panel"><h3>Nuevo puesto</h3><p>El N.º de puesto se asigna automáticamente y no puede modificarse.</p><PostForm sites={options}/></div>}
 <div className="panel">{siteError||postError?<p className="error">No se pudo consultar el listado: {siteError?.message||postError?.message}</p>:<PostList items={posts||[]} sites={sites||[]} options={options} editable={edit}/>}</div>
 </AppShell>;
}
