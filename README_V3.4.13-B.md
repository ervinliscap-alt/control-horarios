# Seguridad bajo control — V3.4.13-B

Parche incremental para el repositorio `control-horarios`, sobre V3.4.13-A y los cambios de V3.4.12-A. No es un repositorio completo ni un despliegue estático. Conserva las dependencias, configuración de Netlify y los módulos restantes de la versión base. No reemplaza `package.json` ni `netlify.toml`.

## Matriz de permisos aplicada

| Módulo | ADMIN | RRHH | OPERACIONES | SUPERVISOR | GUARDIA |
|---|---|---|---|---|---|
| Personal | Crear/gestionar | Crear Guardia y Supervisor | — | — | — |
| Usuarios | Crear todos los roles, consultar | Crear y consultar Guardia/Supervisor | — | — | — |
| Clientes, instalaciones y puestos | Gestionar | — | Gestionar | — | — |
| Control de turnos | Completo | — | Completo | Consulta de su alcance | Consulta propia |
| Planificación | Completo | — | Completo | Consulta de su alcance | Consulta de turnos propios |
| Supervisión | Asignar alcance | — | — | Consulta de su alcance | — |
| Auditoría | Consulta | — | — | — | — |
| Mi cuenta | Sí | Sí | Sí | Sí | Sí |

Los datos de apoyo de los módulos (por ejemplo, nombre del puesto, personal de un turno) se consultan según el alcance RLS. El módulo de Control de turnos conserva el componente existente, que consulta registros y exporta CSV; las asignaciones siguen realizándose desde Planificación. Operaciones conserva el motor de planificación existente. El guardia consulta sus propios turnos por fechas, no la planificación global. El supervisor no puede editar asignaciones. La edición de personal sigue reservada a ADMIN.

## Instalación en ambiente de prueba

1. Verifique que está en el Supabase de **control-horarios**, no `control-tecnico`. Haga respaldo de la base y guarde el commit actual del repositorio. Asegure que la migración V3.4.13-A esté instalada.
2. Antes de instalar, revise duplicados históricos y perfiles operativos sin vínculo, con `VERIFICACION_V3.4.13-B.sql` (consultas de lectura). Resuelva duplicados de forma supervisada si existen. Las cuentas Guardia/Supervisor sin vínculo válido perderán acceso operativo hasta que un ADMIN regularice sus relaciones. No se borran registros.
3. Ejecute el archivo separado `SBC_V3.4.13-B.sql` en SQL Editor. La migración es transaccional. Si arroja un error, no continúe con el despliegue. Si el catálogo revela una RPC legada no PL/pgSQL, el script aborta para no dejar permisos sin verificar.
4. Configure **solo del lado servidor** las variables Netlify `SUPABASE_SECRET_KEY` (clave secreta del proyecto) y `SBC_APP_URL` (URL HTTPS real de la aplicación, sin ruta). Mantenga `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` existentes. No utilice el prefijo `NEXT_PUBLIC_` para la clave secreta, no la suba a GitHub, no la pegue en chats, ni la incluya en archivos de configuración versionados. Las variables deben estar disponibles para funciones server-side de Next.js en Netlify. La versión no contiene credenciales.
5. En Supabase Auth > URL Configuration, confirme el Site URL, deshabilite registro público de nuevas cuentas si no se usa y permita el redirect `https://SU-DOMINIO/auth/confirmar`. En **Email Templates > Invite user**, configure el enlace de invitación (solo esa plantilla; no cambie Recovery):

   ```html
   <p>Has sido invitado a Seguridad bajo control.</p>
   <p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=invite">Activar mi cuenta y definir contraseña</a></p>
   ```

   `RedirectTo` se fija en el servidor; no se acepta una URL de redirección del navegador. Verifique el SMTP y límites de envío del proyecto. Los escáneres de enlaces de correo pueden consumir enlaces de un solo uso; si ocurre, solicite recuperación por el flujo existente después de confirmar la identidad del destinatario.
6. Descomprima este ZIP en la raíz de una rama de pruebas del repositorio, sustituyendo los archivos indicados. No elimine los archivos que no aparecen en el ZIP. Ejecute `npm ci` (si existe lockfile; de lo contrario, utilice el procedimiento de instalación del proyecto), `npm run build`, y luego deploy preview con las variables correspondientes a la URL de prueba. Compruebe que el build y las rutas funcionan. No cambie de rama o despliegue producción hasta superar las pruebas.

## Uso

- Personal > Nuevo personal: seleccione tipo, rol y correo. RRHH puede crear OPERATIVO/GUARDIA o CONTROL/SUPERVISOR. Luego use «Crear cuenta» junto a un registro elegible. La opción «Requiere acceso a la App» no equivale a una cuenta Auth creada.
- Usuarios > Crear cuenta e invitar: para GUARDIA y SUPERVISOR, buscar un código P existente, activo, sin vínculo y con correo. El formulario toma el nombre, rol y correo de ese registro. ADMIN también puede invitar cuentas CONTROL sin personal, siempre que su correo no corresponda a un registro de personal existente.
- El servidor verifica la sesión y el rol, y crea una reserva de alta con vigencia de diez minutos. El trigger de `auth.users` consume la reserva y crea el perfil/vínculo en una sola transacción de base de datos; una cuenta sin reserva no recibe acceso operativo. Supabase solicita el envío de la invitación; el sistema no puede certificar la entrega del correo. No se generan contraseñas temporales. El invitado define contraseña desde la pantalla existente de restablecimiento.
- El motivo se registra en `audit_log`. El registro de Usuarios mantiene filtros, exportación y paginación y agrega estado INVITADO (sin primer acceso registrado).
- Si una invitación falla o la respuesta no se confirma, revisar Usuarios y Auth antes de reintentar. No se elimina automáticamente ninguna cuenta existente. Una reserva sin consumir vence a los diez minutos. Si el correo ya existe, no se crea otra cuenta: ADMIN debe revisar la vinculación existente y el procedimiento de recuperación.

## Pruebas de aceptación (no realizadas contra producción)

| Caso | Resultado esperado |
|---|---|
| ADMIN invita cada uno de los 5 roles | Alta; vínculo obligatorio para Guardia y Supervisor |
| RRHH crea personal Guardia/Supervisor e invita | Permitido |
| RRHH intenta rol ADMIN/OPERACIONES/RRHH llamando API | 403; sin cuenta nueva |
| RRHH intenta crear personal ADMIN mediante RPC | Rechazo 42501 |
| Guardia/Supervisor/Operaciones llaman API de alta directamente | 403 |
| Solicitud sin sesión o con origen ajeno | 401/403 |
| Correo/identificación duplicados, vínculo existente, personal inactivo o rol distinto | Rechazo; sin duplicación |
| Dos invitaciones simultáneas al mismo correo o personal | Una reserva válida como máximo |
| Acceso directo a URL de módulo no permitido | Redirección a módulo autorizado |
| Guardia consulta turnos de otra persona mediante Data API | Sin filas ajenas |
| Supervisor consulta dos instalaciones, una asignada y otra no | Solo la asignada |
| Guardia y Supervisor intentan INSERT/UPDATE/DELETE y RPC de planificación | RLS/RPC deniega escrituras |
| Operaciones crea plan, configura cajones, simula y genera | Motor existente operativo |
| ADMIN asigna alcance de supervisión | Permitido; Supervisor no puede cambiarlo |
| Cuenta inactiva o sin vínculo válido | Sin acceso operativo |
| Invitado recibe enlace, establece contraseña y accede | Rol y alcance correctos |
| Auditoría | Actor, rol, vínculo, fecha y motivo del alta visibles |
| Login, recuperar contraseña, cambio de clave y cierre de sesión existentes | Sin regresiones |

## Alcance de verificación

Se recuperó el ZIP y SQL V3.4.13-A y el código de páginas relacionadas del repositorio. Se verificó estáticamente la sintaxis TS/TSX y la integridad del ZIP. No se ejecutó el SQL contra una base de pruebas ni se hizo un build integral: el conector Supabase disponible en esta sesión solo mostró el proyecto distinto `control-tecnico`, y no se dispone de todas las dependencias de `control-horarios` localmente. El catálogo real de RLS, otras RPC, constraints y vistas debe contrastarse en pruebas antes de producción. Los roles existentes sin vínculo deben ser revisados. Esta es una actualización candidata para validación, no un despliegue confirmado.

Referencias técnicas: https://supabase.com/docs/reference/javascript/auth-admin-inviteuserbyemail ; https://supabase.com/docs/guides/auth/auth-email-templates
