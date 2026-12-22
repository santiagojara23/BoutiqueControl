-- Imitación mínima de Supabase para probar el esquema localmente
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
create publication supabase_realtime;
create table auth.users (id uuid primary key, email text);
insert into auth.users values ('11111111-1111-1111-1111-111111111111','caja.demo@example.com'),
 ('22222222-2222-2222-2222-222222222222','boutique.a@example.com'),
 ('33333333-3333-3333-3333-333333333333','boutique.b@example.com');
grant usage on schema auth to authenticated;
