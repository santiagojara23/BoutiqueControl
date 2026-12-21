-- ===== BoutiqueControl · Migración del Día 11: compras y proveedores =====
-- Se pega UNA vez en Supabase: SQL Editor → New query → pegar todo → Run.
-- Va DESPUÉS de esquema.sql (día 09). Solo AGREGA tablas, reglas y funciones:
-- no borra ni cambia ninguna prenda, venta ni stock que ya exista.
-- Todo junto en una transacción: si algo falla, no queda nada a medias.
-- Datos ficticios.

begin;

-- ---------- Tablas nuevas ----------

-- Proveedores. El RUC de Paraguay se escribe con guion y dígito verificador: 80012345-6.
-- unique: el mismo RUC no se puede cargar dos veces.
create table if not exists public.proveedores (
  id            bigint generated always as identity primary key,
  nombre        text not null check (length(trim(nombre)) > 0),          -- nombre o razón social
  ruc           text not null unique check (ruc ~ '^[0-9]{3,8}-[0-9]$'),
  telefono      text not null default '',
  contacto      text not null default '',                                -- contacto comercial
  observaciones text not null default '',
  creado        timestamptz not null default now()
);

-- Una compra (factura de un proveedor). Igual que las ventas, id_operacion lo genera
-- la pantalla ANTES de enviar: si llega dos veces (doble clic, reintento), no se repite.
-- unique (proveedor, factura): la misma factura del mismo proveedor no se carga dos veces.
create table if not exists public.compras (
  numero        bigint generated always as identity primary key,
  id_operacion  uuid   not null unique,
  proveedor     bigint not null references public.proveedores (id),      -- clave foránea
  fecha         date   not null,
  factura       text   not null check (length(trim(factura)) > 0),
  total         bigint not null check (total > 0),
  usuario       uuid   not null default auth.uid(),
  creada        timestamptz not null default now(),
  unique (proveedor, factura)
);

-- Los renglones de cada compra: qué prenda, cuántas y a qué costo.
-- prenda_id apunta a una prenda que YA existe (no se crea otra).
create table if not exists public.compra_renglones (
  id              bigint generated always as identity primary key,
  compra          bigint  not null references public.compras (numero) on delete cascade,
  prenda_id       text    not null references public.prendas (id),
  cantidad        integer not null check (cantidad > 0),
  costo_unitario  bigint  not null check (costo_unitario > 0),
  subtotal        bigint  not null check (subtotal > 0),
  unique (compra, prenda_id)                                              -- una línea por prenda
);

-- ---------- Seguridad (RLS) ----------
alter table public.proveedores      enable row level security;
alter table public.compras          enable row level security;
alter table public.compra_renglones enable row level security;

revoke all on public.proveedores, public.compras, public.compra_renglones from anon, authenticated;

-- Con sesión: leer todo y dar de alta proveedores...
grant select on public.proveedores, public.compras, public.compra_renglones to authenticated;
grant insert (nombre, ruc, telefono, contacto, observaciones) on public.proveedores to authenticated;

drop policy if exists "leer proveedores" on public.proveedores;
drop policy if exists "alta de proveedores" on public.proveedores;
drop policy if exists "leer compras" on public.compras;
drop policy if exists "leer renglones de compra" on public.compra_renglones;
create policy "leer proveedores"         on public.proveedores      for select to authenticated using (true);
create policy "alta de proveedores"      on public.proveedores      for insert to authenticated with check (true);
create policy "leer compras"             on public.compras          for select to authenticated using (true);
create policy "leer renglones de compra" on public.compra_renglones for select to authenticated using (true);

-- ...y registrar compras SOLO con la función de abajo (que es la única que sube el stock).

-- ---------- Registrar una compra: todo o nada ----------
-- Recibe:
--   p_id_operacion: lo genera la pantalla (para no repetir la compra)
--   p_proveedor:    id del proveedor
--   p_fecha:        fecha de la factura
--   p_factura:      número de factura
--   p_renglones:    [{ "prenda_id": "mom-36-negro", "cantidad": 10, "costo_unitario": 120000 }, ...]
-- Corre en UNA transacción: si un dato está mal, no se guarda la compra ni cambia ningún stock.
create or replace function public.registrar_compra(
  p_id_operacion uuid,
  p_proveedor    bigint,
  p_fecha        date,
  p_factura      text,
  p_renglones    jsonb
) returns jsonb
language plpgsql
security definer          -- corre con permisos del dueño, para poder subir el stock
set search_path = public
as $$
declare
  v_existente public.compras%rowtype;
  v_compra    public.compras%rowtype;
  v_r         record;
  v_total     bigint := 0;
  v_factura   text := upper(trim(coalesce(p_factura, '')));
begin
  if auth.uid() is null then
    raise exception 'Sin autorización: iniciá sesión.' using errcode = '42501';
  end if;

  -- 1) ¿Ya llegó esta misma operación? (doble clic o reintento): devuelve la misma compra
  select * into v_existente from public.compras where id_operacion = p_id_operacion;
  if found then
    return jsonb_build_object('numero', v_existente.numero, 'total', v_existente.total, 'repetida', true);
  end if;

  -- 2) Revisar la cabecera
  if not exists (select 1 from public.proveedores where id = p_proveedor) then
    raise exception 'Elegí un proveedor de la lista.' using errcode = '22023';
  end if;
  if p_fecha is null or p_fecha > current_date + 1 then
    raise exception 'La fecha de la compra no puede ser futura.' using errcode = '22023';
  end if;
  if v_factura = '' then
    raise exception 'Falta el número de factura.' using errcode = '22023';
  end if;
  -- La misma factura del mismo proveedor ya está cargada (otra operación): no se duplica
  if exists (select 1 from public.compras where proveedor = p_proveedor and factura = v_factura) then
    raise exception 'La factura % de este proveedor ya está registrada.', v_factura using errcode = '23505';
  end if;

  -- 3) Revisar los renglones: al menos uno, prendas que existan, sin repetir, cantidad y costo > 0
  if jsonb_typeof(p_renglones) <> 'array' or jsonb_array_length(p_renglones) = 0 then
    raise exception 'La compra no tiene prendas.' using errcode = '22023';
  end if;
  for v_r in select * from jsonb_to_recordset(p_renglones) as x(prenda_id text, cantidad integer, costo_unitario bigint) loop
    if v_r.prenda_id is null or not exists (select 1 from public.prendas where id = v_r.prenda_id) then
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
  if (select count(*) from jsonb_array_elements(p_renglones))
     <> (select count(distinct e->>'prenda_id') from jsonb_array_elements(p_renglones) e) then
    raise exception 'Hay una prenda repetida en la compra: juntá las cantidades en un solo renglón.' using errcode = '22023';
  end if;

  begin
    -- 4) INSERT: la compra (cabecera) y sus renglones
    insert into public.compras (id_operacion, proveedor, fecha, factura, total)
    values (p_id_operacion, p_proveedor, p_fecha, v_factura, v_total)
    returning * into v_compra;

    insert into public.compra_renglones (compra, prenda_id, cantidad, costo_unitario, subtotal)
    select v_compra.numero, x.prenda_id, x.cantidad, x.costo_unitario, x.cantidad * x.costo_unitario
    from jsonb_to_recordset(p_renglones) as x(prenda_id text, cantidad integer, costo_unitario bigint);

    -- 5) UPDATE: sumar al stock de la prenda que ya existe (5 + 10 = 15). No se crea otra prenda.
    --    En orden de id, para que una compra y una venta a la vez no se bloqueen entre sí.
    for v_r in
      select x.prenda_id, x.cantidad
      from jsonb_to_recordset(p_renglones) as x(prenda_id text, cantidad integer)
      order by x.prenda_id
    loop
      update public.prendas set stock = stock + v_r.cantidad where id = v_r.prenda_id;
    end loop;
  exception when unique_violation then
    -- Llegó la misma operación dos veces al mismo tiempo, o la misma factura desde otra caja:
    -- este bloque deshace lo de esta llamada (stock incluido).
    select * into v_existente from public.compras where id_operacion = p_id_operacion;
    if found then
      return jsonb_build_object('numero', v_existente.numero, 'total', v_existente.total, 'repetida', true);
    end if;
    raise exception 'La factura % de este proveedor ya está registrada.', v_factura using errcode = '23505';
  end;

  return jsonb_build_object('numero', v_compra.numero, 'total', v_compra.total, 'repetida', false);
end;
$$;

revoke all on function public.registrar_compra(uuid, bigint, date, text, jsonb) from public, anon;
grant execute on function public.registrar_compra(uuid, bigint, date, text, jsonb) to authenticated;

-- ---------- Volver a empezar la demostración (actualizada) ----------
-- Ahora también borra las compras (antes que las prendas, por la clave foránea).
-- Los proveedores se conservan. Solo desde el SQL Editor:  select public.reiniciar_demo();
create or replace function public.reiniciar_demo() returns text
language plpgsql
set search_path = public
as $$
begin
  truncate public.compra_renglones, public.compras restart identity;
  truncate public.venta_renglones, public.ventas restart identity;
  delete from public.prendas where id not in
    ('recto-38-azul-claro','recto-42-azul-oscuro','mom-36-celeste','mom-36-negro','mom-38-negro','skinny-40-azul','skinny-44-gris');
  update public.prendas set stock = case id
    when 'recto-38-azul-claro' then 4  when 'recto-42-azul-oscuro' then 1
    when 'mom-36-celeste' then 3       when 'mom-36-negro' then 5
    when 'mom-38-negro' then 0         when 'skinny-40-azul' then 6
    when 'skinny-44-gris' then 2 end;
  return 'Demostración reiniciada: 7 variantes, stock inicial, sin ventas ni compras (los proveedores quedan).';
end;
$$;
revoke all on function public.reiniciar_demo() from public, anon, authenticated;

-- ---------- Tiempo real ----------
-- Las otras sesiones se enteran de las compras y los proveedores nuevos.
-- (prendas y ventas ya estaban desde el día 09)
-- (si se vuelve a correr la migración, no las agrega dos veces)
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'compras') then
    alter publication supabase_realtime add table public.compras;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'proveedores') then
    alter publication supabase_realtime add table public.proveedores;
  end if;
end $$;

commit;
