import {NextRequest,NextResponse} from 'next/server';
import {createClient as adminClient} from '@supabase/supabase-js';
import {createClient} from '../../../../lib/supabase/server';
export const runtime='nodejs';
const roles=['ADMIN','RRHH','OPERACIONES','SUPERVISOR','GUARDIA'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function reply(message:string,status:number){return NextResponse.json({message},{status,headers:{'Cache-Control':'no-store'}})}
export async function POST(req:NextRequest){
 try{
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,secret=process.env.SUPABASE_SECRET_KEY,app=process.env.SBC_APP_URL;
  if(!url||!secret||!app)return reply('Falta configuración privada del servidor.',503);
  const base=new URL(app);if(base.protocol!=='https:'&&base.hostname!=='localhost')return reply('URL de aplicación inválida.',503);
  if(req.headers.get('origin')!==base.origin||!req.headers.get('content-type')?.startsWith('application/json'))return reply('Origen no autorizado.',403);
  const s=await createClient();const {data:{user},error:authError}=await s.auth.getUser();if(authError||!user)return reply('Inicie sesión.',401);
  const {data:p,error:profileError}=await s.from('profiles').select('role,active,app_access').eq('id',user.id).single();
  if(profileError||!p?.active||!p.app_access||!['ADMIN','RRHH'].includes(p.role))return reply('No autorizado.',403);
  const raw=await req.text();if(raw.length>10000)return reply('Solicitud demasiado larga.',400);
  let b:any;try{b=JSON.parse(raw)}catch{return reply('Solicitud inválida.',400)}
  if(!b||typeof b!=='object')return reply('Solicitud inválida.',400);
  const str=(v:unknown)=>typeof v==='string'?v.trim():'';
  const role=str(b.role),email=str(b.email).toLowerCase(),name=str(b.name),reason=str(b.reason),personnel=str(b.personnel_id)||null;
  if(!roles.includes(role)||p.role==='RRHH'&&!['GUARDIA','SUPERVISOR'].includes(role))return reply('Rol no autorizado.',403);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!reason||reason.length>500||name.length>200||personnel&&!uuid.test(personnel)||(['GUARDIA','SUPERVISOR'].includes(role)&&!personnel))return reply('Revise correo, nombre, motivo y vínculo de personal.',400);
  const a=adminClient(url,secret,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}});
  const {data:reservation,error:prepError}=await a.rpc('sbc_prepare_invite_3413b',{p_actor:user.id,p_email:email,p_name:name,p_role:role,p_personnel:personnel,p_reason:reason});
  if(prepError||typeof reservation!=='string')return reply(prepError?.code==='42501'?'No autorizado.':prepError?.code==='23505'?'Ya existe una cuenta con ese correo.': 'No se pudo reservar el alta. Compruebe el personal, correo, rol y si hay una invitación en proceso.',prepError?.code==='42501'?403:409);
  const {data,error}=await a.auth.admin.inviteUserByEmail(email,{data:{sbc_invite_3413b:reservation},redirectTo:new URL('/auth/confirmar',base).toString()});
  if(error||!data.user)return reply('No se pudo confirmar el envío. Revise Usuarios antes de reintentar; una reserva no consumida vence en diez minutos.',502);
  const {data:ok,error:check}=await a.rpc('sbc_invite_done_3413b',{p_reservation:reservation,p_user:data.user.id});
  if(check||ok!==true)return reply('No se confirmó el vínculo. Revise Usuarios y los registros de Auth antes de reintentar.',502);
  return reply('Cuenta creada, vinculada cuando corresponde e invitación solicitada a Supabase.',201);
 }catch{return reply('No se pudo completar la solicitud. Revise Usuarios antes de reintentar.',500)}
}
