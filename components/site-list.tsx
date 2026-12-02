'use client';
import {useState} from 'react';
import MasterManager from './master-manager';
export default function SiteList({items,options,editable}:{items:any[],options:any[],editable:boolean}){
 const [client,setClient]=useState(''),[status,setStatus]=useState(''),[search,setSearch]=useState('');
 const clientNames=new Map<string,string>();
 for(const o of options)clientNames.set(o.id,o.name);
 for(const x of items)if(x.client_id&&!clientNames.has(x.client_id))clientNames.set(x.client_id,x.clients?.name||'Cliente sin nombre');
 const choices=Array.from(clientNames,([id,name])=>({id,name})).sort((a,b)=>a.name.localeCompare(b.name,'es'));
 const normalize=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const rows=items.filter(x=>(!client||x.client_id===client)&&(!status||(status==='active'?x.active===true:x.active===false))&&normalize(x.name||'').includes(normalize(search)));
 return <>
 <h3>Listado de instalaciones</h3>
 <div className="form" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12,alignItems:'end'}}>
 <label>Cliente<select value={client} onChange={e=>setClient(e.target.value)}><option value="">Todos los clientes</option>{choices.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
 <label>Estado<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Todos</option><option value="active">Activos</option><option value="inactive">Inactivos</option></select></label>
 <label>Buscar instalación<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nombre de instalación"/></label>
 <button type="button" className="secondary" onClick={()=>{setClient('');setStatus('');setSearch('')}}>Limpiar filtros</button>
 </div>
 <p aria-live="polite">Mostrando {rows.length} de {items.length} instalaciones consultadas</p>
 {!rows.length&&<p>No se encontraron instalaciones con estos filtros.</p>}
 {editable?<MasterManager kind="sites" items={rows} options={options}/>:<table><thead><tr><th>Cliente</th><th>Instalación</th><th>Dirección</th><th>Estado</th></tr></thead><tbody>{rows.map(x=><tr key={x.id}><td>{x.clients?.name||'-'}</td><td>{x.name}</td><td>{x.address||'-'}</td><td>{x.active?'Activo':'Inactivo'}</td></tr>)}</tbody></table>}
 </>;
}
