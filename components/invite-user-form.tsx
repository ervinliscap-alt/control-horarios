'use client';
import {useState,FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {createClient} from '../lib/supabase/client';
type Person={id:string;person_code:string;full_name:string;email:string|null;intended_role:string;active:boolean;profile_id:string|null};
export default function InviteUserForm({role,person}:{role:string;person?:Person}){
 const allowed=role==='ADMIN'?['ADMIN','RRHH','OPERACIONES','SUPERVISOR','GUARDIA']:['GUARDIA','SUPERVISOR'];
 const [selected,setSelected]=useState<Person|null>(person||null),[target,setTarget]=useState(person?.intended_role||'GUARDIA'),[code,setCode]=useState(person?.person_code||''),[name,setName]=useState(person?.full_name||''),[email,setEmail]=useState(person?.email||''),[reason,setReason]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[success,setSuccess]=useState(false);
 const router=useRouter();const must=['GUARDIA','SUPERVISOR'].includes(target);
 const can=allowed.includes(target)&&(!must||!!selected)&&(!selected||selected.active&&!selected.profile_id&&selected.intended_role===target&&!!selected.email);
 async function lookup(){setBusy(true);setMessage('');setSelected(null);try{const {data,error}=await createClient().from('personnel').select('id,person_code,full_name,email,intended_role,active,profile_id').eq('person_code',code.trim().toUpperCase()).maybeSingle();if(error||!data||!data.active||data.profile_id||!allowed.includes(data.intended_role)||!data.email){setMessage('No se encontró personal elegible, sin vínculo y con correo registrado.');return}setSelected(data);setTarget(data.intended_role);setName(data.full_name);setEmail(data.email);}catch{setMessage('No se pudo consultar el personal.')}finally{setBusy(false)}}
 async function send(e:FormEvent){e.preventDefault();if(!can||busy||success)return;setBusy(true);setMessage('');try{const res=await fetch('/api/usuarios/invitar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:target,email,name,reason,personnel_id:selected?.id||null})});const data=await res.json();setMessage(data.message);if(res.ok){setSuccess(true);router.refresh()}}catch{setMessage('Respuesta no confirmada. Revise Usuarios antes de reintentar.')}finally{setBusy(false)}}
 return <div className="panel"><h3>Crear cuenta e invitar</h3><p>Guardias y supervisores deben tener un registro de personal activo, con correo y sin cuenta vinculada. El correo de invitación permite definir la contraseña; no se generan claves temporales.</p><form className="form" onSubmit={send}>
 {!person&&<><label>Código de personal<input value={code} onChange={e=>setCode(e.target.value)} placeholder="P000001" disabled={busy||success}/></label><button type="button" disabled={busy||success||!code.trim()} onClick={lookup}>Buscar y vincular</button>{selected&&<button type="button" disabled={busy||success} className="secondary" onClick={()=>{setSelected(null);setCode('');setName('');setEmail('')}}>Quitar vínculo</button>}</>}
 {selected&&<p><b>{selected.person_code} · {selected.full_name}</b></p>}
 <label>Rol<select value={target} disabled={!!selected||busy||success} onChange={e=>setTarget(e.target.value)}>{allowed.map(r=><option key={r}>{r}</option>)}</select></label>
 <label>Nombre completo<input required maxLength={200} value={name} disabled={!!selected||busy||success} onChange={e=>setName(e.target.value)}/></label>
 <label>Correo de acceso<input type="email" required maxLength={254} value={email} disabled={!!selected||busy||success} onChange={e=>setEmail(e.target.value)}/></label>
 <label>Motivo de alta<input required maxLength={500} value={reason} disabled={busy||success} onChange={e=>setReason(e.target.value)}/></label>
 <button disabled={!can||busy||success}>{busy?'Procesando…':success?'Invitación solicitada':'Crear e invitar'}</button>
 </form>{message&&<p role="status" className={success?'':'error'}>{message}</p>}{success&&<button type="button" className="secondary" onClick={()=>location.reload()}>Actualizar registro</button>}</div>
}
