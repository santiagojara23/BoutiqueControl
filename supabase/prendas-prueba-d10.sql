-- ===== BoutiqueControl · 30 prendas de prueba (Día 10) =====
-- Datos ficticios para la venta cronometrada. Se pega en Supabase: SQL Editor → Run.
-- Si las prendas ya existen, solo les pone la foto (no duplica nada).
-- Ojo: reiniciar_demo() borra estas prendas; para volver a tenerlas, correr este archivo otra vez.

insert into public.prendas (id, nombre, categoria, talle, color, precio, foto, sku, codigo_barras, stock_minimo, stock) values
  ('d10-d10-bl-01', 'Blusa Lino', 'Blusa', 'M', 'Blanco', 95000, 'fotos/d10-d10-bl-01.jpg', 'D10-BL-01', '7791000000001', 2, 20),
  ('d10-d10-bs-02', 'Blusa Seda', 'Blusa', 'S', 'Marfil', 140000, 'fotos/d10-d10-bs-02.jpg', 'D10-BS-02', '7791000000002', 2, 20),
  ('d10-d10-bc-03', 'Blusa Campesina', 'Blusa', 'L', 'Rosa', 110000, 'fotos/d10-d10-bc-03.jpg', 'D10-BC-03', '7791000000003', 2, 20),
  ('d10-d10-rb-04', 'Remera Básica', 'Remera', 'M', 'Negro', 45000, 'fotos/d10-d10-rb-04.jpg', 'D10-RB-04', '7791000000004', 2, 20),
  ('d10-d10-re-05', 'Remera Estampada', 'Remera', 'S', 'Gris', 60000, 'fotos/d10-d10-re-05.jpg', 'D10-RE-05', '7791000000005', 2, 20),
  ('d10-d10-ro-06', 'Remera Oversize', 'Remera', 'L', 'Verde', 70000, 'fotos/d10-d10-ro-06.jpg', 'D10-RO-06', '7791000000006', 2, 20),
  ('d10-d10-mr-07', 'Musculosa Ribb', 'Remera', 'M', 'Blanco', 40000, 'fotos/d10-d10-mr-07.jpg', 'D10-MR-07', '7791000000007', 2, 20),
  ('d10-d10-vf-08', 'Vestido Floreado', 'Vestido', 'M', 'Azul', 230000, 'fotos/d10-d10-vf-08.jpg', 'D10-VF-08', '7791000000008', 2, 20),
  ('d10-d10-vn-09', 'Vestido Negro Corto', 'Vestido', 'S', 'Negro', 250000, 'fotos/d10-d10-vn-09.jpg', 'D10-VN-09', '7791000000009', 2, 20),
  ('d10-d10-vl-10', 'Vestido Largo Playero', 'Vestido', 'L', 'Coral', 270000, 'fotos/d10-d10-vl-10.jpg', 'D10-VL-10', '7791000000010', 2, 20),
  ('d10-d10-pp-11', 'Pollera Plisada', 'Pollera', 'M', 'Beige', 120000, 'fotos/d10-d10-pp-11.jpg', 'D10-PP-11', '7791000000011', 2, 20),
  ('d10-d10-pj-12', 'Pollera Jean', 'Pollera', '38', 'Celeste', 135000, 'fotos/d10-d10-pj-12.jpg', 'D10-PJ-12', '7791000000012', 2, 20),
  ('d10-d10-sj-13', 'Short Jean', 'Short', '36', 'Azul', 115000, 'fotos/d10-d10-sj-13.jpg', 'D10-SJ-13', '7791000000013', 2, 20),
  ('d10-d10-cd-14', 'Calza Deportiva', 'Calza', 'M', 'Negro', 85000, 'fotos/d10-d10-cd-14.jpg', 'D10-CD-14', '7791000000014', 2, 20),
  ('d10-d10-ms-15', 'Medias Soquete x3', 'Medias', 'Única', 'Surtido', 25000, 'fotos/d10-d10-ms-15.jpg', 'D10-MS-15', '7791000000015', 2, 20),
  ('d10-d10-ml-16', 'Medias Largas Lana', 'Medias', 'Única', 'Gris', 30000, 'fotos/d10-d10-ml-16.jpg', 'D10-ML-16', '7791000000016', 2, 20),
  ('d10-d10-ba-17', 'Bombacha Algodón', 'Ropa interior', 'M', 'Blanco', 20000, 'fotos/d10-d10-ba-17.jpg', 'D10-BA-17', '7791000000017', 2, 20),
  ('d10-d10-be-18', 'Bombacha Encaje', 'Ropa interior', 'S', 'Negro', 28000, 'fotos/d10-d10-be-18.jpg', 'D10-BE-18', '7791000000018', 2, 20),
  ('d10-d10-cp-19', 'Corpiño Deportivo', 'Ropa interior', 'M', 'Gris', 65000, 'fotos/d10-d10-cp-19.jpg', 'D10-CP-19', '7791000000019', 2, 20),
  ('d10-d10-ac-20', 'Anatómico Clásico', 'Higiene', 'Única', 'Blanco', 15000, 'fotos/d10-d10-ac-20.jpg', 'D10-AC-20', '7791000000020', 2, 20),
  ('d10-d10-an-21', 'Anatómico Nocturno', 'Higiene', 'Única', 'Blanco', 18000, 'fotos/d10-d10-an-21.jpg', 'D10-AN-21', '7791000000021', 2, 20),
  ('d10-d10-pc-22', 'Pijama Corto', 'Pijama', 'M', 'Lila', 105000, 'fotos/d10-d10-pc-22.jpg', 'D10-PC-22', '7791000000022', 2, 20),
  ('d10-d10-cr-23', 'Campera Rompeviento', 'Abrigo', 'L', 'Bordó', 210000, 'fotos/d10-d10-cr-23.jpg', 'D10-CR-23', '7791000000023', 2, 20),
  ('d10-d10-sh-24', 'Saco de Hilo', 'Abrigo', 'M', 'Crema', 160000, 'fotos/d10-d10-sh-24.jpg', 'D10-SH-24', '7791000000024', 2, 20),
  ('d10-d10-bz-25', 'Buzo Canguro', 'Abrigo', 'L', 'Azul marino', 150000, 'fotos/d10-d10-bz-25.jpg', 'D10-BZ-25', '7791000000025', 2, 20),
  ('d10-d10-cc-26', 'Cinto de Cuero', 'Accesorio', 'Única', 'Marrón', 55000, 'fotos/d10-d10-cc-26.jpg', 'D10-CC-26', '7791000000026', 2, 20),
  ('d10-d10-pe-27', 'Pañuelo Estampado', 'Accesorio', 'Única', 'Multicolor', 35000, 'fotos/d10-d10-pe-27.jpg', 'D10-PE-27', '7791000000027', 2, 20),
  ('d10-d10-gv-28', 'Gorra Visera', 'Accesorio', 'Única', 'Negro', 50000, 'fotos/d10-d10-gv-28.jpg', 'D10-GV-28', '7791000000028', 2, 20),
  ('d10-d10-ca-29', 'Cartera Chica', 'Accesorio', 'Única', 'Camel', 190000, 'fotos/d10-d10-ca-29.jpg', 'D10-CA-29', '7791000000029', 2, 20),
  ('d10-d10-bk-30', 'Bikini Triángulo', 'Malla', 'M', 'Turquesa', 125000, 'fotos/d10-d10-bk-30.jpg', 'D10-BK-30', '7791000000030', 2, 20)
on conflict (id) do nothing;

-- Las fotos son dibujos propios, guardados en fotos/ junto al programa
update public.prendas set foto = 'fotos/' || id || '.jpg' where id like 'd10-%' and foto is null;
