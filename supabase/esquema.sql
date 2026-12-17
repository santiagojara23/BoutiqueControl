-- ===== BoutiqueControl · Base en la nube (Día 09) =====
-- Se pega UNA vez en Supabase: SQL Editor → New query → pegar todo → Run.
-- Crea las tablas, carga las 7 variantes del día 08, las reglas de seguridad
-- y la función que registra una venta completa (o nada).
-- Datos ficticios.

-- ---------- Tablas ----------

-- Cada fila es una VARIANTE (modelo + talle + color), igual que los objetos del día 08.
-- sku y codigo_barras son TEXTO para conservar los ceros del principio.
create table public.prendas (
  id            text primary key,                       -- id estable: nunca cambia
  nombre        text   not null check (length(trim(nombre)) > 0),
  categoria     text   not null default 'Sin categoría',
  talle         text   not null,
  color         text   not null,
  precio        bigint not null check (precio > 0),     -- guaraníes, sin decimales
  foto          text,                                   -- ruta (fotos/...) o imagen data:image/...
  sku           text   not null unique check (sku ~ '^[A-Z0-9][A-Z0-9-]*$'),
  codigo_barras text   not null unique check (codigo_barras ~ '^[0-9]{8,14}$'),
  stock_minimo  integer not null default 0 check (stock_minimo >= 0),
  stock         integer not null default 0 check (stock >= 0),  -- nunca negativo
  creada        timestamptz not null default now()
);

-- Una venta confirmada. id_operacion lo genera la caja ANTES de enviar:
-- si llega dos veces (doble clic, reintento), la segunda no crea otra venta.
create table public.ventas (
  numero        bigint generated always as identity primary key,
  id_operacion  uuid   not null unique,
  creada        timestamptz not null default now(),
  vendedor      uuid   not null default auth.uid(),
  descuento_pct integer not null check (descuento_pct between 0 and 100),
  subtotal      bigint not null check (subtotal >= 0),
  descuento     bigint not null check (descuento >= 0),
  total         bigint not null check (total >= 0)
);

-- Los renglones de cada venta. prenda_id es null si la prenda se escribió a mano.
create table public.venta_renglones (
  id        bigint generated always as identity primary key,
  venta     bigint not null references public.ventas (numero) on delete cascade,
  prenda_id text references public.prendas (id),
  nombre    text   not null,
  precio    bigint not null check (precio > 0),
  cantidad  integer not null check (cantidad > 0)
);

-- ---------- Las 7 variantes del día 08 ----------
insert into public.prendas (id, nombre, categoria, talle, color, precio, foto, sku, codigo_barras, stock_minimo, stock) values
  ('recto-38-azul-claro',  'Jean Recto',  'Jean', '38', 'Azul claro',   180000, 'fotos/recto-38-azul-claro.jpg',  'JR-38-AZC', '0078910000014', 2, 4),
  ('recto-42-azul-oscuro', 'Jean Recto',  'Jean', '42', 'Azul oscuro',  195000, 'fotos/recto-42-azul-oscuro.jpg', 'JR-42-AZO', '0078910000021', 2, 1),
  ('mom-36-celeste',       'Jean Mom',    'Jean', '36', 'Celeste',      210000, 'fotos/mom-36-celeste.jpg',       'JM-36-CEL', '0078910000038', 2, 3),
  ('mom-36-negro',         'Jean Mom',    'Jean', '36', 'Negro',        220000, 'fotos/mom-36-negro.jpg',         'JM-36-NEG', '0078910000045', 2, 5),
  ('mom-38-negro',         'Jean Mom',    'Jean', '38', 'Negro',        220000, 'fotos/mom-38-negro.jpg',         'JM-38-NEG', '0078910000052', 2, 0),
  ('skinny-40-azul',       'Jean Skinny', 'Jean', '40', 'Azul clásico', 165000, 'fotos/skinny-40-azul.jpg',       'JS-40-AZU', '0078910000069', 3, 6),
  ('skinny-44-gris',       'Jean Skinny', 'Jean', '44', 'Gris',         170000, 'fotos/skinny-44-gris.jpg',       'JS-44-GRI', '0078910000076', 1, 2);

-- ---------- Seguridad ----------
-- RLS (Row Level Security): sin una regla que lo permita, nadie lee ni escribe.
alter table public.prendas         enable row level security;
alter table public.ventas          enable row level security;
alter table public.venta_renglones enable row level security;

-- Sin iniciar sesión (rol anon): nada.
revoke all on public.prendas, public.ventas, public.venta_renglones from anon;
revoke all on public.prendas, public.ventas, public.venta_renglones from authenticated;

-- Con sesión iniciada (rol authenticated): puede leer todo...
grant select on public.prendas, public.ventas, public.venta_renglones to authenticated;
create policy "leer prendas"   on public.prendas         for select to authenticated using (true);
create policy "leer ventas"    on public.ventas          for select to authenticated using (true);
create policy "leer renglones" on public.venta_renglones for select to authenticated using (true);

-- ...dar de alta prendas nuevas (solo agregar, no modificar ni borrar)...
grant insert on public.prendas to authenticated;
create policy "alta de prendas" on public.prendas for insert to authenticated with check (true);

-- ...y registrar ventas SOLO con la función de abajo. No puede tocar el stock directamente.

-- ---------- Registrar una venta: todo o nada ----------
-- Recibe:
--   p_id_operacion: identificador que genera la caja (para no repetir la venta)
--   p_descuento:    porcentaje de 0 a 100
--   p_renglones:    [{ "prenda_id": "mom-36-negro" o null, "nombre": "...", "precio": 220000, "cantidad": 2 }, ...]
-- Una función de Postgres corre en UNA transacción: si algo falla (falta stock,
-- un dato inválido), se deshace todo y no queda venta a medias ni stock descontado.
create or replace function public.registrar_venta(
  p_id_operacion uuid,
  p_descuento    integer,
  p_renglones    jsonb
) returns jsonb
language plpgsql
security definer          -- corre con permisos del dueño, para poder bajar el stock
set search_path = public
as $$
declare
  v_existente public.ventas%rowtype;
  v_venta     public.ventas%rowtype;
  v_r         record;
  v_prenda    public.prendas%rowtype;
  v_subtotal  bigint := 0;
  v_descuento bigint;
begin
  if auth.uid() is null then
    raise exception 'Sin autorización: iniciá sesión.' using errcode = '42501';
  end if;

  -- 1) ¿Ya se registró esta misma operación? (doble clic o reintento): devuelve la misma venta
  select * into v_existente from public.ventas where id_operacion = p_id_operacion;
  if found then
    return jsonb_build_object('numero', v_existente.numero, 'total', v_existente.total,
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
    -- 3) Bajar el stock de cada variante (sumando si aparece en dos renglones).
    --    "stock >= cantidad" se revisa y se descuenta en el MISMO paso, con la fila bloqueada:
    --    si dos cajas venden la última unidad a la vez, la segunda espera y después no encuentra stock.
    --    Se recorren en orden de id para que dos ventas no se bloqueen entre sí.
    for v_r in
      select x.prenda_id, sum(x.cantidad)::integer as cantidad
      from jsonb_to_recordset(p_renglones) as x(prenda_id text, cantidad integer)
      where x.prenda_id is not null
      group by x.prenda_id
      order by x.prenda_id
    loop
      update public.prendas set stock = stock - v_r.cantidad
      where id = v_r.prenda_id and stock >= v_r.cantidad;
      if not found then
        select * into v_prenda from public.prendas where id = v_r.prenda_id;
        if not found then
          raise exception 'Una prenda de la venta ya no existe en el catálogo.' using errcode = 'P0002';
        end if;
        raise exception 'No alcanza el stock de % · Talle % · % (SKU %): pediste %, queda %.',
          v_prenda.nombre, v_prenda.talle, v_prenda.color, v_prenda.sku, v_r.cantidad, v_prenda.stock
          using errcode = 'P0001';
      end if;
    end loop;

    -- 4) Totales: el mismo cálculo que la caja (descuento redondeado al guaraní)
    v_descuento := round(v_subtotal * p_descuento / 100.0);

    insert into public.ventas (id_operacion, descuento_pct, subtotal, descuento, total)
    values (p_id_operacion, p_descuento, v_subtotal, v_descuento, v_subtotal - v_descuento)
    returning * into v_venta;

    insert into public.venta_renglones (venta, prenda_id, nombre, precio, cantidad)
    select v_venta.numero, e.r->>'prenda_id', e.r->>'nombre', (e.r->>'precio')::bigint, (e.r->>'cantidad')::integer
    from jsonb_array_elements(p_renglones) with ordinality as e(r, orden)
    order by e.orden;  -- en el mismo orden que el carrito
  exception when unique_violation then
    -- La misma operación llegó dos veces al mismo tiempo: la otra ya la guardó.
    -- Este bloque deshace lo que esta hizo (stock incluido) y devuelve la venta que quedó.
    select * into v_existente from public.ventas where id_operacion = p_id_operacion;
    return jsonb_build_object('numero', v_existente.numero, 'total', v_existente.total,
                              'creada', v_existente.creada, 'repetida', true);
  end;

  return jsonb_build_object('numero', v_venta.numero, 'total', v_venta.total,
                            'creada', v_venta.creada, 'repetida', false);
end;
$$;

-- Solo una sesión iniciada puede usar la función
revoke all on function public.registrar_venta(uuid, integer, jsonb) from public, anon;
grant execute on function public.registrar_venta(uuid, integer, jsonb) to authenticated;

-- ---------- Volver a empezar la demostración ----------
-- Borra las ventas y las prendas dadas de alta, y deja las 7 variantes con su stock inicial.
-- Solo se puede usar desde el SQL Editor de Supabase (la app no tiene permiso):
--   select public.reiniciar_demo();
create or replace function public.reiniciar_demo() returns text
language plpgsql
set search_path = public
as $$
begin
  truncate public.venta_renglones, public.ventas restart identity;
  delete from public.prendas where id not in
    ('recto-38-azul-claro','recto-42-azul-oscuro','mom-36-celeste','mom-36-negro','mom-38-negro','skinny-40-azul','skinny-44-gris');
  update public.prendas set stock = case id
    when 'recto-38-azul-claro' then 4  when 'recto-42-azul-oscuro' then 1
    when 'mom-36-celeste' then 3       when 'mom-36-negro' then 5
    when 'mom-38-negro' then 0         when 'skinny-40-azul' then 6
    when 'skinny-44-gris' then 2 end;
  return 'Demostración reiniciada: 7 variantes, stock inicial y sin ventas.';
end;
$$;
revoke all on function public.reiniciar_demo() from public, anon, authenticated;

-- ---------- Tiempo real ----------
-- Supabase avisa a las otras sesiones abiertas cuando cambian estas tablas.
alter publication supabase_realtime add table public.prendas, public.ventas;
