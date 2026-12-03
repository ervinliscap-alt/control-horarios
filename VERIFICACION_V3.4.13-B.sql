-- Solo consultas de lectura. Ejecutar en control-horarios antes de migrar.
SELECT lower(btrim(email)) AS correo, count(*) AS cantidad FROM public.personnel WHERE nullif(btrim(email),'') IS NOT NULL GROUP BY 1 HAVING count(*)>1;
SELECT btrim(identification) AS identificacion,count(*) AS cantidad FROM public.personnel WHERE nullif(btrim(identification),'') IS NOT NULL GROUP BY 1 HAVING count(*)>1;
SELECT profile_id,count(*) FROM public.personnel WHERE profile_id IS NOT NULL GROUP BY 1 HAVING count(*)>1;
SELECT p.id,p.person_code,p.full_name,p.role,p.active,p.app_access,pe.id AS personnel_id,pe.active AS personnel_active,pe.app_access AS personnel_access,pe.intended_role FROM public.profiles p LEFT JOIN public.personnel pe ON pe.profile_id=p.id WHERE p.role::text IN ('GUARDIA','SUPERVISOR') AND (pe.id IS NULL OR pe.active IS NOT TRUE OR pe.app_access IS NOT TRUE OR pe.intended_role IS DISTINCT FROM p.role);
SELECT table_name,column_name,data_type,udt_name,is_nullable,is_generated,column_default FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('profiles','personnel','audit_log','shifts','post_plans','post_plan_slots','supervisor_sites','supervisor_clients') ORDER BY table_name,ordinal_position;
SELECT schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check FROM pg_policies WHERE schemaname='public' ORDER BY tablename,policyname;
SELECT p.oid::regprocedure AS funcion,l.lanname,p.prosecdef,has_function_privilege('authenticated',p.oid,'EXECUTE') AS authenticated_execute,has_function_privilege('anon',p.oid,'EXECUTE') AS anon_execute FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace JOIN pg_language l ON l.oid=p.prolang WHERE n.nspname='public' AND p.prorettype<>'trigger'::regtype ORDER BY 1;
SELECT tgname,tgenabled,pg_get_triggerdef(oid) FROM pg_trigger WHERE tgrelid='auth.users'::regclass AND NOT tgisinternal;
SELECT table_schema,table_name FROM information_schema.views WHERE table_schema='public';
