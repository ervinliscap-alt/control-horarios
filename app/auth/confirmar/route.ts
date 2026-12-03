import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '../../../lib/supabase/server';
// La plantilla Invite user usa TokenHash y type=invite (no el flujo PKCE del emisor).
export async function GET(req:NextRequest){
 const s=await createClient();const token_hash=req.nextUrl.searchParams.get('token_hash');
 if(token_hash&&req.nextUrl.searchParams.get('type')==='invite'){
  const {data,error}=await s.auth.verifyOtp({token_hash,type:'invite'});
  if(!error&&data.user){const res=NextResponse.redirect(new URL('/restablecer',req.url));res.cookies.set('sbc_recovery',data.user.id,{httpOnly:true,secure:req.nextUrl.protocol==='https:',sameSite:'lax',path:'/restablecer',maxAge:600});return res;}
 }
 return NextResponse.redirect(new URL('/recuperar?error=link',req.url));
}
