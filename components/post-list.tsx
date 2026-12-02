'use client';
import {useState} from 'react';
import PostManager from './post-manager';
const normalize=(v:unknown)=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export default function PostList({items,sites,options,editable}:{items:any[],sites:any[],options:any[],editable:boolean}){
 const [client,setClient]=useState(''),[site,setSite]=useState(''),[coverage,setCoverage]=useState(''),[status,setStatus]=useState(''),[search,setSearch]=useState('');
 const siteMap=new Map<string,any>(sites.map(x=>[x.id,x]));
 for(const x of items)if(x.site_id&&!siteMap.has(x.site_id)&&x.sites)siteMap.set(x.site_id,{...x.sites,id:x.site_id});
 const clientMap=new Map<string,string>();
 for(const x of siteMap.values())if(x.client_id)clientMap.set(x.client_id,x.clients?.name||'Cliente sin nombre');
 const clients=Array.from(clientMap,([id,name])=>({id,name})).sort((a,b)=>a.name.localeCompare(b.name,'es'));
 const choices=Array.from(siteMap.values()).filter(x=>!client||x.client_id===client).sort((a,b)=>a.name.localeCompare(b.name,'es'));
 const rows=items.filter(x=>(!client||siteMap.get(x.site_id)?.client_id===client)&&(!site||x.site_id===site)&&(!coverage||String(x.coverage_hours)===coverage)&&(!status||(status==='active'?x.active===true:x.active===false))&&(!normalize(search)||normalize(x.name).includes(normalize(search))||normalize(x.post_code).includes(normalize(search))));
 return <><h3>Listado de puestos</h3><div className="form" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12,alignItems:'end'}}>
 <label>Cliente<select value={client} onChange={e=>{setClient(e.target.value);setSite('')}}><option value="">Todos los clientes</option>{clients.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
 <label>Instalación<select value={site} onChange={e=>setSite(e.target.value)}><option value="">Todas las instalaciones</option>{choices.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
 <label>Cobertura<select value={coverage} onChange={e=>setCoverage(e.target.value)}><option value="">Todas</option>{[8,12,24].map(x=><option key={x} value={x}>{x} h</option>)}</select></label>
 <label>Estado<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Todos</option><option value="active">Activos</option><option value="inactive">Inactivos</option></select></label>
 <label>Buscar puesto<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Código o nombre"/></label>
 <button type="button" className="secondary" onClick={()=>{setClient('');setSite('');setCoverage('');setStatus('');setSearch('')}}>Limpiar filtros</button></div>
 <p aria-live="polite">Mostrando {rows.length} de {items.length} puestos consultados</p>{!rows.length&&<p>No se encontraron puestos con estos filtros.</p>}
 <PostManager items={rows} options={options} editable={editable}/></>;
}
