-- ===== BoutiqueControl · Migración del Día 12: versión piloto con varias boutiques =====
-- Se pega UNA vez en Supabase: SQL Editor → New query → pegar todo → Run.
-- Va DESPUÉS de esquema.sql (día 09) y migracion-dia-11.sql (día 11).
--
-- Qué cambia:
--   * Cada cuenta (usuario de Supabase) es UNA boutique con sus propios datos.
--   * Todas las tablas reciben la columna "dueno" (el id del usuario dueño de la fila)
--     y las reglas RLS dejan ver y cambiar SOLO las filas propias.
--   * Los datos que ya existen (prendas, ventas, compras y proveedores de la demostración)
--     pasan a ser de la cuenta caja.demo@example.com. No se borra nada.
--   * Cada boutique numera sus ventas y compras desde el 1 (columna "nro").
--   * Una compra puede traer la misma prenda a dos costos distintos (corrección del día 11).
--   * El código de barras pasa a ser opcional (muchas boutiques no lo usan).
-- Todo junto en una transacción: si algo falla, no queda nada a medias. Se puede correr dos veces.

begin;

-- ---------- 1) La boutique de cada cuenta ----------
-- dueno es la clave primaria: una cuenta tiene UNA boutique.
-- references auth.users: si se borra la cuenta, se borra su boutique (on delete cascade).
create table if not exists public.boutiques (
  dueno     uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  nombre    text not null check (length(trim(nombre)) between 1 and 60),
  ruc       text not null default '' check (ruc = '' or ruc ~ '^[0-9]{3,8}-[0-9]$'),
  telefono  text not null default '' check (length(telefono) <= 30),
  direccion text not null default '' check (length(direccion) <= 80),
  creada    timestamptz not null default now()
);

alter table public.boutiques enable row level security;
revoke all on public.boutiques from anon, authenticated;
grant select on public.boutiques to authenticated;
grant insert (nombre, ruc, telefono, direccion), update (nombre, ruc, telefono, direccion) on public.boutiques to authenticated;
drop policy if exists "ver mi boutique" on public.boutiques;
drop policy if exists "crear mi boutique" on public.boutiques;
drop policy if exists "cambiar mi boutique" on public.boutiques;
create policy "ver mi boutique"     on public.boutiques for select to authenticated using (dueno = (select auth.uid()));
create policy "crear mi boutique"   on public.boutiques for insert to authenticated with check (dueno = (select auth.uid()));
create policy "cambiar mi boutique" on public.boutiques for update to authenticated
  using (dueno = (select auth.uid())) with check (dueno = (select auth.uid()));

-- ---------- 2) Columna "dueno" en todas las tablas ----------
alter table public.prendas          add column if not exists dueno uuid references auth.users (id) on delete cascade;
alter table public.ventas           add column if not exists dueno uuid references auth.users (id) on delete cascade;
alter table public.venta_renglones  add column if not exists dueno uuid references auth.users (id) on delete cascade;
alter table public.proveedores      add column if not exists dueno uuid references auth.users (id) on delete cascade;
alter table public.compras          add column if not exists dueno uuid references auth.users (id) on delete cascade;
alter table public.compra_renglones add column if not exists dueno uuid references auth.users (id) on delete cascade;

-- Los datos que ya estaban (días 09 a 11) son de la cuenta de demostración. UPDATE: no se borra nada.
do $$
declare
  v_demo uuid;
begin
  select id into v_demo from auth.users where email = 'caja.demo@example.com';
  if v_demo is null then
    raise exception 'No existe la cuenta caja.demo@example.com: no sé de quién son los datos actuales.';
  end if;
  update public.prendas          set dueno = v_demo where dueno is null;
  update public.ventas           set dueno = v_demo where dueno is null;
  update public.venta_renglones  set dueno = v_demo where dueno is null;
  update public.proveedores      set dueno = v_demo where dueno is null;
  update public.compras          set dueno = v_demo where dueno is null;
  update public.compra_renglones set dueno = v_demo where dueno is null;
  insert into public.boutiques (dueno, nombre) values (v_demo, 'Boutique Ana Lucía (demo)')
  on conflict (dueno) do nothing;
end $$;

-- De ahora en adelante, cada fila nueva queda a nombre de quien inició sesión.
alter table public.prendas          alter column dueno set default auth.uid(), alter column dueno set not null;
alter table public.ventas           alter column dueno set default auth.uid(), alter column dueno set not null;
alter table public.venta_renglones  alter column dueno set default auth.uid(), alter column dueno set not null;
alter table public.proveedores      alter column dueno set default auth.uid(), alter column dueno set not null;
alter table public.compras          alter column dueno set default auth.uid(), alter column dueno set not null;
alter table public.compra_renglones alter column dueno set default auth.uid(), alter column dueno set not null;

-- Índices: las reglas filtran siempre por dueno, así la base no recorre todas las filas.
create index if not exists prendas_dueno          on public.prendas (dueno);
create index if not exists ventas_dueno           on public.ventas (dueno);
create index if not exists venta_renglones_dueno  on public.venta_renglones (dueno);
create index if not exists proveedores_dueno      on public.proveedores (dueno);
create index if not exists compras_dueno          on public.compras (dueno);
create index if not exists compra_renglones_dueno on public.compra_renglones (dueno);

-- ---------- 3) Lo que no se puede repetir, ahora es "dentro de cada boutique" ----------
-- Dos boutiques distintas pueden usar el mismo SKU o el mismo RUC de proveedor.
alter table public.prendas     drop constraint if exists prendas_sku_key;
alter table public.prendas     drop constraint if exists prendas_codigo_barras_key;
alter table public.proveedores drop constraint if exists proveedores_ruc_key;
alter table public.prendas     drop constraint if exists prendas_dueno_sku_key;
alter table public.prendas     drop constraint if exists prendas_dueno_codigo_barras_key;
alter table public.proveedores drop constraint if exists proveedores_dueno_ruc_key;
alter table public.prendas     add constraint prendas_dueno_sku_key           unique (dueno, sku);
alter table public.prendas     add constraint prendas_dueno_codigo_barras_key unique (dueno, codigo_barras);
alter table public.proveedores add constraint proveedores_dueno_ruc_key       unique (dueno, ruc);

-- Código de barras opcional: vacío = null (unique deja varios null).
alter table public.prendas alter column codigo_barras drop not null;

-- Día 11, corrección: la misma prenda puede venir a DOS costos en la misma factura.
-- Antes: unique (compra, prenda_id). Ahora: unique (compra, prenda_id, costo_unitario).
alter table public.compra_renglones drop constraint if exists compra_renglones_compra_prenda_id_key;
alter table public.compra_renglones drop constraint if exists compra_renglones_compra_prenda_costo_key;
alter table public.compra_renglones add constraint compra_renglones_compra_prenda_costo_key unique (compra, prenda_id, costo_unitario);

-- ---------- 4) Número de venta y de compra por boutique ----------
-- "numero" sigue siendo la clave primaria interna (única en toda la base).
-- "nro" es el que ve cada boutique: su primera venta es la N° 1.
alter table public.ventas  add column if not exists nro integer;
alter table public.compras add column if not exists nro integer;
update public.ventas v set nro = x.n
from (select numero, row_number() over (partition by dueno order by numero) as n from public.ventas) x
where v.numero = x.numero and v.nro is null;
update public.compras c set nro = x.n
from (select numero, row_number() over (partition by dueno order by numero) as n from public.compras) x
where c.numero = x.numero and c.nro is null;
alter table public.ventas  alter column nro set not null;
alter table public.compras alter column nro set not null;
alter table public.ventas  drop constraint if exists ventas_dueno_nro_key;
alter table public.compras drop constraint if exists compras_dueno_nro_key;
alter table public.ventas  add constraint ventas_dueno_nro_key  unique (dueno, nro);
alter table public.compras add constraint compras_dueno_nro_key unique (dueno, nro);

-- ---------- 5) Reglas RLS: cada cuenta ve y carga SOLO lo suyo ----------
-- Antes: using (true) = cualquier sesión veía todo. Ahora: dueno = auth.uid().
-- (select auth.uid()) entre paréntesis: Postgres lo calcula una vez por consulta, no por fila.
drop policy if exists "leer prendas"             on public.prendas;
drop policy if exists "alta de prendas"          on public.prendas;
drop policy if exists "leer ventas"              on public.ventas;
drop policy if exists "leer renglones"           on public.venta_renglones;
drop policy if exists "leer proveedores"         on public.proveedores;
drop policy if exists "alta de proveedores"      on public.proveedores;
drop policy if exists "leer compras"             on public.compras;
drop policy if exists "leer renglones de compra" on public.compra_renglones;

create policy "leer prendas"             on public.prendas          for select to authenticated using (dueno = (select auth.uid()));
create policy "alta de prendas"          on public.prendas          for insert to authenticated with check (dueno = (select auth.uid()));
create policy "leer ventas"              on public.ventas           for select to authenticated using (dueno = (select auth.uid()));
create policy "leer renglones"           on public.venta_renglones  for select to authenticated using (dueno = (select auth.uid()));
create policy "leer proveedores"         on public.proveedores      for select to authenticated using (dueno = (select auth.uid()));
create policy "alta de proveedores"      on public.proveedores      for insert to authenticated with check (dueno = (select auth.uid()));
create policy "leer compras"             on public.compras          for select to authenticated using (dueno = (select auth.uid()));
create policy "leer renglones de compra" on public.compra_renglones for select to authenticated using (dueno = (select auth.uid()));

-- ---------- 6) Registrar una venta (misma firma que el día 09, ahora por boutique) ----------
-- Cambios: solo baja el stock de prendas PROPIAS, numera por boutique (nro) y devuelve
-- ese nro como "numero" (la pantalla no cambia).
create or replace function public.registrar_venta(
  p_id_operacion uuid,
  p_descuento    integer,
  p_renglones    jsonb
) returns jsonb
language plpgsql
security definer          -- corre con permisos del dueño de la función, para poder bajar el stock
set search_path = public
as $$
declare
  v_yo        uuid := auth.uid();
  v_existente public.ventas%rowtype;
  v_venta     public.ventas%rowtype;
  v_r         record;
  v_prenda    public.prendas%rowtype;
  v_subtotal  bigint := 0;
  v_descuento bigint;
  v_nro       integer;
begin
  if v_yo is null then
    raise exception 'Sin autorización: iniciá sesión.' using errcode = '42501';
  end if;

  -- 1) ¿Ya se registró esta misma operación? (doble clic o reintento): devuelve la misma venta
  select * into v_existente from public.ventas where id_operacion = p_id_operacion and dueno = v_yo;
  if found then
    return jsonb_build_object('numero', v_existente.nro, 'total', v_existente.total,
                              'creada', v_existente.creada, 'repetida', true);
  end if;

  -- 2) Revisar los datos
  if p_descuento is null or p_descuento < 0 or p_descuento > 100 then
    raise exception 'El descuento debe estar entre 0 y 100.' using errcode = '22023';
  end if;
  if jsonb_typeof(p_renglones) <> 'array' or jsonb_array_length(p_renglones) = 0 then
    raise exception 'La venta no tiene prendas.' using errcode = '22023';
  end if;
  for v_r in select * from jsonb_to_recordset(p_renglones) as x(prenda_id text, nombre text, precio bigint, cantidad integer) loop
    if v_r.nombre is null or length(trim(v_r.nombre)) = 0 or v_r.precio is null or v_r.precio <= 0
       or v_r.cantidad is null or v_r.cantidad <= 0 then
      raise exception 'Hay un renglón con datos inválidos.' using errcode = '22023';
    end if;
    v_subtotal := v_subtotal + v_r.precio * v_r.cantidad;
  end loop;

  begin
    -- 3) Bajar el stock (solo de prendas de ESTA boutique), revisando y descontando en el mismo paso
    for v_r in
      select x.prenda_id, sum(x.cantidad)::integer as cantidad
      from jsonb_to_recordset(p_renglones) as x(prenda_id text, cantidad integer)
      where x.prenda_id is not null
      group by x.prenda_id
      order by x.prenda_id
    loop
      update public.prendas set stock = stock - v_r.cantidad
      where id = v_r.prenda_id and dueno = v_yo and stock >= v_r.cantidad;
      if not found then
        select * into v_prenda from public.prendas where id = v_r.prenda_id and dueno = v_yo;
        if not found then
          raise exception 'Una prenda de la venta ya no existe en el catálogo.' using errcode = 'P0002';
        end if;
        raise exception 'No alcanza el stock de % · Talle % · % (SKU %): pediste %, queda %.',
          v_prenda.nombre, v_prenda.talle, v_prenda.color, v_prenda.sku, v_r.cantidad, v_prenda.stock
          using errcode = 'P0001';
      end if;
    end loop;

    -- 4) Número de esta boutique: el siguiente al último. El candado (lock) hace que dos ventas
    --    de la misma boutique al mismo tiempo no tomen el mismo número: la segunda espera.
    perform pg_advisory_xact_lock(hashtextextended('ventas:' || v_yo::text, 0));
    select coalesce(max(nro), 0) + 1 into v_nro from public.ventas where dueno = v_yo;

    v_descuento := round(v_subtotal * p_descuento / 100.0);

    insert into public.ventas (id_operacion, dueno, nro, descuento_pct, subtotal, descuento, total)
    values (p_id_operacion, v_yo, v_nro, p_descuento, v_subtotal, v_descuento, v_subtotal - v_descuento)
    returning * into v_venta;

    insert into public.venta_renglones (venta, dueno, prenda_id, nombre, precio, cantidad)
    select v_venta.numero, v_yo, e.r->>'prenda_id', e.r->>'nombre', (e.r->>'precio')::bigint, (e.r->>'cantidad')::integer
    from jsonb_array_elements(p_renglones) with ordinality as e(r, orden)
    order by e.orden;
  exception when unique_violation then
    -- La misma operación llegó dos veces al mismo tiempo: este bloque deshace lo suyo
    -- (stock incluido) y devuelve la venta que guardó la otra.
    select * into v_existente from public.ventas where id_operacion = p_id_operacion and dueno = v_yo;
    if found then
      return jsonb_build_object('numero', v_existente.nro, 'total', v_existente.total,
                                'creada', v_existente.creada, 'repetida', true);
    end if;
    raise exception 'No se pudo registrar la venta. Probá de nuevo.' using errcode = '40001';
  end;

  return jsonb_build_object('numero', v_venta.nro, 'total', v_venta.total,
                            'creada', v_venta.creada, 'repetida', false);
end;
$$;
revoke all on function public.registrar_venta(uuid, integer, jsonb) from public, anon;
grant execute on function public.registrar_venta(uuid, integer, jsonb) to authenticated;

-- ---------- 7) Registrar una compra (misma firma que el día 11, ahora por boutique) ----------
-- Cambios: proveedor y prendas tienen que ser de ESTA boutique; numera por boutique;
-- acepta la misma prenda a costos distintos (y suma las cantidades al stock).
create or replace function public.registrar_compra(
  p_id_operacion uuid,
  p_proveedor    bigint,
  p_fecha        date,
  p_factura      text,
  p_renglones    jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_yo        uuid := auth.uid();
  v_existente public.compras%rowtype;
  v_compra    public.compras%rowtype;
  v_r         record;
  v_total     bigint := 0;
  v_factura   text := upper(trim(coalesce(p_factura, '')));
  v_nro       integer;
begin
  if v_yo is null then
    raise exception 'Sin autorización: iniciá sesión.' using errcode = '42501';
  end if;

  -- 1) ¿Ya llegó esta misma operación? (doble clic o reintento): devuelve la misma compra
  select * into v_existente from public.compras where id_operacion = p_id_operacion and dueno = v_yo;
  if found then
    return jsonb_build_object('numero', v_existente.nro, 'total', v_existente.total, 'repetida', true);
  end if;

  -- 2) Revisar la cabecera
  if not exists (select 1 from public.proveedores where id = p_proveedor and dueno = v_yo) then
    raise exception 'Elegí un proveedor de la lista.' using errcode = '22023';
  end if;
  if p_fecha is null or p_fecha > current_date + 1 then
    raise exception 'La fecha de la compra no puede ser futura.' using errcode = '22023';
  end if;
  if v_factura = '' then
    raise exception 'Falta el número de factura.' using errcode = '22023';
  end if;
  if exists (select 1 from public.compras where proveedor = p_proveedor and factura = v_factura) then
    raise exception 'La factura % de este proveedor ya está registrada.', v_factura using errcode = '23505';
  end if;

  -- 3) Revisar los renglones
  if jsonb_typeof(p_renglones) <> 'array' or jsonb_array_length(p_renglones) = 0 then
    raise exception 'La compra no tiene prendas.' using errcode = '22023';
  end if;
  for v_r in select * from jsonb_to_recordset(p_renglones) as x(prenda_id text, cantidad integer, costo_unitario bigint) loop
    if v_r.prenda_id is null or not exists (select 1 from public.prendas where id = v_r.prenda_id and dueno = v_yo) then
      raise exception 'Una prenda de la compra no existe en el catálogo.' using errcode = '22023';
    end if;
    if v_r.cantidad is null or v_r.cantidad <= 0 or v_r.cantidad > 10000 then
      raise exception 'Hay una cantidad inválida (tiene que ser entre 1 y 10.000).' using errcode = '22023';
    end if;
    if v_r.costo_unitario is null or v_r.costo_unitario <= 0 then
      raise exception 'Hay un costo unitario inválido (tiene que ser mayor a cero).' using errcode = '22023';
    end if;
    v_total := v_total + v_r.cantidad * v_r.costo_unitario;
  end loop;
  -- La misma prenda puede venir a dos costos; al MISMO costo, va en un solo renglón.
  if (select count(*) from jsonb_array_elements(p_renglones))
     <> (select count(distinct (e->>'prenda_id', e->>'costo_unitario')) from jsonb_array_elements(p_renglones) e) then
    raise exception 'Hay una prenda repetida al mismo costo: juntá las cantidades en un solo renglón.' using errcode = '22023';
  end if;

  begin
    perform pg_advisory_xact_lock(hashtextextended('compras:' || v_yo::text, 0));
    select coalesce(max(nro), 0) + 1 into v_nro from public.compras where dueno = v_yo;

    -- 4) INSERT: la compra (cabecera) y sus renglones
    insert into public.compras (id_operacion, dueno, nro, proveedor, fecha, factura, total)
    values (p_id_operacion, v_yo, v_nro, p_proveedor, p_fecha, v_factura, v_total)
    returning * into v_compra;

    insert into public.compra_renglones (compra, dueno, prenda_id, cantidad, costo_unitario, subtotal)
    select v_compra.numero, v_yo, x.prenda_id, x.cantidad, x.costo_unitario, x.cantidad * x.costo_unitario
    from jsonb_to_recordset(p_renglones) as x(prenda_id text, cantidad integer, costo_unitario bigint);

    -- 5) UPDATE: sumar al stock (si la prenda vino a dos costos, se suman las dos cantidades)
    for v_r in
      select x.prenda_id, sum(x.cantidad)::integer as cantidad
      from jsonb_to_recordset(p_renglones) as x(prenda_id text, cantidad integer)
      group by x.prenda_id
      order by x.prenda_id
    loop
      update public.prendas set stock = stock + v_r.cantidad where id = v_r.prenda_id and dueno = v_yo;
    end loop;
  exception when unique_violation then
    select * into v_existente from public.compras where id_operacion = p_id_operacion and dueno = v_yo;
    if found then
      return jsonb_build_object('numero', v_existente.nro, 'total', v_existente.total, 'repetida', true);
    end if;
    raise exception 'La factura % de este proveedor ya está registrada.', v_factura using errcode = '23505';
  end;

  return jsonb_build_object('numero', v_compra.nro, 'total', v_compra.total, 'repetida', false);
end;
$$;
revoke all on function public.registrar_compra(uuid, bigint, date, text, jsonb) from public, anon;
grant execute on function public.registrar_compra(uuid, bigint, date, text, jsonb) to authenticated;

-- ---------- 8) Volver a empezar la demostración (solo la cuenta demo) ----------
-- Las boutiques de prueba de otras personas NO se tocan. Solo desde el SQL Editor:
--   select public.reiniciar_demo();
create or replace function public.reiniciar_demo() returns text
language plpgsql
set search_path = public
as $$
declare
  v_demo uuid;
begin
  select id into v_demo from auth.users where email = 'caja.demo@example.com';
  delete from public.compra_renglones where dueno = v_demo;
  delete from public.compras          where dueno = v_demo;
  delete from public.venta_renglones  where dueno = v_demo;
  delete from public.ventas           where dueno = v_demo;
  delete from public.prendas where dueno = v_demo and id not in
    ('recto-38-azul-claro','recto-42-azul-oscuro','mom-36-celeste','mom-36-negro','mom-38-negro','skinny-40-azul','skinny-44-gris');
  update public.prendas set stock = case id
    when 'recto-38-azul-claro' then 4  when 'recto-42-azul-oscuro' then 1
    when 'mom-36-celeste' then 3       when 'mom-36-negro' then 5
    when 'mom-38-negro' then 0         when 'skinny-40-azul' then 6
    when 'skinny-44-gris' then 2 end
  where dueno = v_demo;
  return 'Demostración reiniciada (solo la cuenta demo): 7 variantes, stock inicial, sin ventas ni compras.';
end;
$$;
revoke all on function public.reiniciar_demo() from public, anon, authenticated;

commit;
