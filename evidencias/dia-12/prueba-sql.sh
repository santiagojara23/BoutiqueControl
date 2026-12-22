#!/bin/bash
# Prueba local de la migración del día 12 (Postgres 16 imitando Supabase)
set -u
D9=/tmp/claude-0/s/193683955448/scratchpad/d09; D12=/tmp/claude-0/s/193683955448/scratchpad/d12
R=/home/user/boutiquecontrol/supabase
BIN=/usr/lib/postgresql/16/bin; PGDATA=/var/lib/postgresql/bc-data
[ -d "$PGDATA" ] || su postgres -c "$BIN/initdb -D $PGDATA -A trust" >/dev/null
cp $D9/stubs.sql $D12/stubs12.sql $R/*.sql /var/lib/postgresql/ && chown postgres /var/lib/postgresql/*.sql
su postgres -c "$BIN/pg_ctl -D $PGDATA -o '-p 5499 -k /tmp' -l /var/lib/postgresql/pg.log status" >/dev/null || su postgres -c "$BIN/pg_ctl -D $PGDATA -o '-p 5499 -k /tmp' -l /var/lib/postgresql/pg.log start" >/dev/null
sleep 2
P="psql -h /tmp -p 5499 -U postgres -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists bc" -c "create database bc"
$P -d bc -f /var/lib/postgresql/stubs.sql; $P -d bc -f /var/lib/postgresql/stubs12.sql
$P -d bc -f /var/lib/postgresql/esquema.sql; $P -d bc -f /var/lib/postgresql/prendas-prueba-d10.sql
$P -d bc -f /var/lib/postgresql/migracion-dia-11.sql
DEMO="set role authenticated; set request.jwt.claim.sub='11111111-1111-1111-1111-111111111111';"
A="set role authenticated; set request.jwt.claim.sub='22222222-2222-2222-2222-222222222222';"
B="set role authenticated; set request.jwt.claim.sub='33333333-3333-3333-3333-333333333333';"
q() { psql -h /tmp -p 5499 -U postgres -d bc -tA -c "$1" 2>&1 | grep -v '^SET$' | tail -1; }
# datos del día 11 antes de migrar
q "$DEMO select registrar_venta('aaaaaaaa-0000-0000-0000-000000000001', 0, '[{\"prenda_id\":\"mom-36-negro\",\"nombre\":\"m\",\"precio\":220000,\"cantidad\":2}]')" >/dev/null
q "$DEMO insert into proveedores(nombre,ruc) values ('Textiles del Sur','80012345-6')" >/dev/null
q "$DEMO select registrar_compra('bbbbbbbb-0000-0000-0000-000000000001', 1, '2026-12-20', 'F-1', '[{\"prenda_id\":\"mom-36-negro\",\"cantidad\":10,\"costo_unitario\":120000}]')" >/dev/null
echo "ANTES: prendas=$(q 'select count(*) from prendas') ventas=$(q 'select count(*) from ventas') compras=$(q 'select count(*) from compras') proveedores=$(q 'select count(*) from proveedores') stock=$(q 'select sum(stock) from prendas')"
$P -d bc -f /var/lib/postgresql/migracion-dia-12.sql && echo "MIGRACION OK"
echo "DESPUES: prendas=$(q 'select count(*) from prendas') ventas=$(q 'select count(*) from ventas') compras=$(q 'select count(*) from compras') proveedores=$(q 'select count(*) from proveedores') stock=$(q 'select sum(stock) from prendas') sin_dueno=$(q 'select count(*) from prendas where dueno is null')"
$P -d bc -f /var/lib/postgresql/migracion-dia-12.sql 2>&1 | tail -1 && echo "1 segunda vez OK"
echo "2 demo ve: prendas=$(q "$DEMO select count(*) from prendas") ventas=$(q "$DEMO select string_agg(nro::text,',') from ventas") boutique=$(q "$DEMO select nombre from boutiques")"
echo "3 A (nueva) ve: prendas=$(q "$A select count(*) from prendas") ventas=$(q "$A select count(*) from ventas") proveedores=$(q "$A select count(*) from proveedores") boutique=[$(q "$A select count(*) from boutiques")]"
echo "4 A configura su boutique:"; q "$A insert into boutiques(nombre,ruc,telefono) values ('Boutique Aurora','80055555-1','0981 000 000') returning nombre"
echo "  A intenta crear boutique a nombre de B: $(q "$A insert into boutiques(dueno,nombre) values ('33333333-3333-3333-3333-333333333333','x')")"
echo "  A cambia su nombre: $(q "$A update boutiques set nombre='Aurora Moda' returning nombre")"
echo "5 A da de alta prendas (mismo SKU que demo JM-38-NEG vale):"
q "$A insert into prendas(id,nombre,categoria,talle,color,precio,sku,codigo_barras,stock_minimo,stock) values ('a-1','Vestido Lino','Vestido','M','Blanco',250000,'JM-38-NEG',null,2,0) returning sku"
q "$A insert into prendas(id,nombre,categoria,talle,color,precio,sku,codigo_barras,stock_minimo,stock) values ('a-2','Blusa','Blusa','S','Rosa',120000,'BL-S-ROS',null,1,3) returning sku"
echo "  SKU repetido en A: $(q "$A insert into prendas(id,nombre,categoria,talle,color,precio,sku,stock_minimo,stock) values ('a-3','X','X','S','R',1,'BL-S-ROS',0,0)")"
echo "  A inserta prenda a nombre de B: $(q "$A insert into prendas(id,dueno,nombre,categoria,talle,color,precio,sku,stock_minimo,stock) values ('a-4','33333333-3333-3333-3333-333333333333','X','X','S','R',1,'ZZ',0,0)")"
echo "6 A proveedor con el MISMO RUC que demo (vale): $(q "$A insert into proveedores(nombre,ruc) values ('Proveedor A','80012345-6') returning id")"
PA=$(q "$A select id from proveedores")
echo "7 A compra Vestido 5 a 100.000 + 3 a 110.000 (costos distintos) + Blusa 2:"
q "$A select registrar_compra('cccccccc-0000-0000-0000-000000000001', $PA, '2026-12-22', '001-001-0000001', '[{\"prenda_id\":\"a-1\",\"cantidad\":5,\"costo_unitario\":100000},{\"prenda_id\":\"a-1\",\"cantidad\":3,\"costo_unitario\":110000},{\"prenda_id\":\"a-2\",\"cantidad\":2,\"costo_unitario\":60000}]')"
echo "  stock A: $(q "$A select string_agg(id||'='||stock, ' ' order by id) from prendas") · renglones: $(q "$A select string_agg(prenda_id||':'||cantidad||'x'||costo_unitario, ' ' order by id) from compra_renglones")"
echo "8 doble clic de la misma compra: $(q "$A select registrar_compra('cccccccc-0000-0000-0000-000000000001', $PA, '2026-12-22', '001-001-0000001', '[{\"prenda_id\":\"a-1\",\"cantidad\":5,\"costo_unitario\":100000}]')") · compras A=$(q "$A select count(*) from compras")"
echo "9 misma prenda al MISMO costo repetida: $(q "$A select registrar_compra('cccccccc-0000-0000-0000-000000000002', $PA, '2026-12-22', 'F-2', '[{\"prenda_id\":\"a-1\",\"cantidad\":1,\"costo_unitario\":5},{\"prenda_id\":\"a-1\",\"cantidad\":1,\"costo_unitario\":5}]')")"
echo "10 A compra prenda de DEMO: $(q "$A select registrar_compra('cccccccc-0000-0000-0000-000000000003', $PA, '2026-12-22', 'F-3', '[{\"prenda_id\":\"mom-36-negro\",\"cantidad\":1,\"costo_unitario\":5}]')")"
echo "11 A compra con proveedor de DEMO: $(q "$A select registrar_compra('cccccccc-0000-0000-0000-000000000004', 1, '2026-12-22', 'F-4', '[{\"prenda_id\":\"a-1\",\"cantidad\":1,\"costo_unitario\":5}]')")"
echo "12 A vende 2 vestidos (venta N° 1 de A): $(q "$A select registrar_venta('dddddddd-0000-0000-0000-000000000001', 10, '[{\"prenda_id\":\"a-1\",\"nombre\":\"Vestido\",\"precio\":250000,\"cantidad\":2}]')")"
echo "   doble clic: $(q "$A select registrar_venta('dddddddd-0000-0000-0000-000000000001', 10, '[{\"prenda_id\":\"a-1\",\"nombre\":\"Vestido\",\"precio\":250000,\"cantidad\":2}]')") · stock a-1=$(q "$A select stock from prendas where id='a-1'")"
echo "13 A vende prenda de demo: $(q "$A select registrar_venta('dddddddd-0000-0000-0000-000000000002', 0, '[{\"prenda_id\":\"mom-36-negro\",\"nombre\":\"x\",\"precio\":1,\"cantidad\":1}]')") · demo mom-36-negro=$(q "$DEMO select stock from prendas where id='mom-36-negro'")"
echo "14 A vende más de lo que hay: $(q "$A select registrar_venta('dddddddd-0000-0000-0000-000000000003', 0, '[{\"prenda_id\":\"a-2\",\"nombre\":\"Blusa\",\"precio\":120000,\"cantidad\":9}]')")"
echo "15 demo vende (sigue su numeración): $(q "$DEMO select registrar_venta('aaaaaaaa-0000-0000-0000-000000000009', 0, '[{\"prenda_id\":\"mom-36-negro\",\"nombre\":\"m\",\"precio\":220000,\"cantidad\":1}]')")"
echo "16 B no ve nada de A ni de demo: prendas=$(q "$B select count(*) from prendas") ventas=$(q "$B select count(*) from ventas") compras=$(q "$B select count(*) from compras") renglones=$(q "$B select count(*) from compra_renglones")+$(q "$B select count(*) from venta_renglones") boutiques=$(q "$B select count(*) from boutiques")"
echo "17 B intenta cambiar stock / boutique de A: $(q "$B update prendas set stock=999 where id='a-1'") / $(q "$B update boutiques set nombre='hack' where dueno='22222222-2222-2222-2222-222222222222'") → a-1=$(q "select stock from prendas where id='a-1'") nombre A=$(q "select nombre from boutiques where dueno='22222222-2222-2222-2222-222222222222'")"
echo "18 sin sesión: $(q "set role anon; select count(*) from prendas")"
echo "19 reiniciar_demo: $(q 'select reiniciar_demo()')"; echo "   A sigue: prendas=$(q "$A select count(*) from prendas") ventas=$(q "$A select count(*) from ventas") compras=$(q "$A select count(*) from compras") · demo: prendas=$(q "$DEMO select count(*) from prendas") ventas=$(q "$DEMO select count(*) from ventas")"
