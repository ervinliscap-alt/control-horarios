import Link from 'next/link';import LogoutButton from './logout-button';
export default function AppShell({title,user,role,children}:{title:string,user:string,role:string,children:React.ReactNode}){
 const admin=role==='ADMIN',rrhh=role==='RRHH',ops=role==='OPERACIONES',supervisor=role==='SUPERVISOR',guard=role==='GUARDIA';
 return <main className="app-shell"><aside><h1>Seguridad bajo control</h1><p>Control de Guardias</p><nav>
 {(admin||ops)&&<Link href="/dashboard">Dashboard</Link>}{(admin||rrhh)&&<><Link href="/personal">Personal</Link><Link href="/usuarios">Usuarios</Link></>}
 {(admin||ops)&&<><Link href="/clientes">Clientes</Link><Link href="/instalaciones">Instalaciones</Link><Link href="/puestos">Puestos</Link></>}
 {(admin||ops||supervisor||guard)&&<><Link href="/turnos">Control de turnos</Link><Link href="/planificacion">Planificación</Link></>}
 {(admin||supervisor)&&<Link href="/supervision">Supervisión</Link>}{admin&&<Link href="/auditoria">Auditoría</Link>}<Link href="/mi-cuenta">Mi cuenta</Link>
 {admin&&<><span>Asistencia <em>V4</em></span><span>Alertas <em>V4</em></span></>}
 </nav></aside><section><header><div><small>CENTRO DE OPERACIONES · V3.4.13-B</small><h2>{title}</h2><p className="userline">{user} · {role}</p></div><LogoutButton/></header>{children}</section></main>
}
