-- =============================================================================
-- Base de Datos: ferreteria_katerey
-- Proyecto Integrador: Sistema de Gestión de Inventario y Pedidos Anticipados
-- Cliente: Ferretería KateRey (Zona San Roque, Distrito 7, El Alto)
-- Autor: Jhamil Najum Chino Huarachi
-- Asignatura: Proyecto de Software - Día 11 / Día 12 / Día 13
-- Docente: MSc Victor Hugo Huanca Ibarra - UMSA Sede Colquencha
-- =============================================================================

CREATE DATABASE IF NOT EXISTS ferreteria_katerey
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ferreteria_katerey;

-- ── 1. Tabla de Categorías ───────────────────────────────────────────────────
-- En datos.json las categorías eran un array de textos repetidos en cada producto.
-- Normalización: Se crea una tabla con id y nombre único.
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS proveedores;
DROP TABLE IF EXISTS categorias;

CREATE TABLE categorias (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO categorias (id, nombre) VALUES
  (1, 'cemento'),
  (2, 'acero'),
  (3, 'agregados'),
  (4, 'mamposteria');

-- ── 2. Tabla de Proveedores ──────────────────────────────────────────────────
-- En el negocio real los materiales provienen de plantas industriales específicas.
CREATE TABLE proveedores (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(100) NOT NULL UNIQUE,
  telefono VARCHAR(20)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO proveedores (id, nombre, telefono) VALUES
  (1, 'SOBOCE S.A. / Cemento Viacha', '2810000'),
  (2, 'Las Lomas S.A. (Aceros y Fierros)', '2820000'),
  (3, 'Cantera y Agregados San Roque', '71500000'),
  (4, 'Cerámica Roja y Bloques El Alto', '72000000');

-- ── 3. Tabla de Productos ────────────────────────────────────────────────────
-- Catálogo oficial de Ferretería KateRey proveniente del frontend (datos.json).
-- 'disponible' no se guarda como columna fija porque se calcula: (stock > 0).
CREATE TABLE productos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  categoria_id INT NOT NULL,
  proveedor_id INT NULL,
  precio       DECIMAL(10,2) NOT NULL,
  unidad       VARCHAR(20) NOT NULL,
  stock        INT NOT NULL DEFAULT 0,
  img          VARCHAR(100) NOT NULL,
  descripcion  TEXT NULL,

  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON UPDATE CASCADE,
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO productos (id, nombre, categoria_id, proveedor_id, precio, unidad, stock, img, descripcion) VALUES
  (1,  'Barra corrugada',          2, 2, 45.00, 'unidad', 40,  'corrugada.jpg',      'Medidas de 6, 9 y 12 metros.'),
  (2,  'Barra angular',            2, 2, 38.00, 'unidad', 25,  'angular.jpg',        'Medidas de 6, 9 y 12 metros.'),
  (3,  'Cemento VIACHA Plus',      1, 1, 52.00, 'bolsa',   8,  'viacha.jpg',         'Fraguado rápido, resistente al frío.'),
  (4,  'Cemento SOBOCE',           1, 1, 48.00, 'bolsa',  30,  'soboce.jpg',         '-30% huella de carbono.'),
  (5,  'Alambre de amarre',        2, 2, 28.00, 'rollo',  50,  'alambre.jpg',        'Rollo de 25 kg.'),
  (6,  'Clavos de 3 pulgadas',     2, 2, 35.00, 'caja',   40,  'clavos.jpg',         'Caja de 25 kg.'),
  (7,  'Arena fina',               3, 3, 18.00, 'm3',    100,  'arena.jpg',          'Metro cúbico.'),
  (8,  'Grava',                    3, 3, 22.00, 'm3',     80,  'grava.jpg',          'Metro cúbico.'),
  (9,  'Ladrillo 6 huecos',        4, 4,  1.80, 'unidad', 500, 'ladrillo.jpg',       'Unidad.'),
  (10, 'Bloque de hormigón',       4, 4,  4.50, 'unidad', 300, 'bloque.jpg',         '15x20x40 cm.'),
  (11, 'Varilla lisa 6mm',         2, 2, 32.00, 'unidad', 60,  'varilla-lisa.jpg',   'Barra de 12 metros.'),
  (12, 'Cemento blanco',           1, 1, 95.00, 'bolsa',  15,  'cemento-blanco.jpg',  'Bolsa de 25 kg.');

-- ── 4. Tabla de Pedidos Anticipados ──────────────────────────────────────────
-- Solución al problema central: reemplaza el cuaderno único de mostrador.
-- Incluye cliente, celular, producto, cantidad, adelanto monetario (Bs 100 ref),
-- cálculo automático de saldo, fecha convenida y control de entrega.
CREATE TABLE pedidos (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  cliente         VARCHAR(100)  NOT NULL,
  telefono        VARCHAR(20)   NOT NULL,
  producto_id     INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  total           DECIMAL(10,2) NOT NULL,
  adelanto        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  saldo           DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  fecha_entrega   DATE          NOT NULL,
  entregado       BOOLEAN       NOT NULL DEFAULT FALSE,
  creado          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_despacho  DATETIME      NULL,

  FOREIGN KEY (producto_id) REFERENCES productos(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos de prueba para verificación inmediata en el mostrador:
INSERT INTO pedidos (cliente, telefono, producto_id, cantidad, precio_unitario, total, adelanto, saldo, fecha_entrega, entregado, fecha_despacho) VALUES
  ('Carlos Mamani',      '71234567', 3, 20, 52.00, 1040.00, 100.00, 940.00, CURDATE(), FALSE, NULL),
  ('Policarpio Quispe',  '76543210', 1, 10, 45.00,  450.00, 100.00, 350.00, CURDATE(), FALSE, NULL),
  ('Elena Condori',      '78901234', 9, 1000, 1.80, 1800.00, 200.00, 1600.00, CURDATE() + INTERVAL 1 DAY, FALSE, NULL),
  ('Ramiro Flores',      '69871234', 7,  5, 18.00,   90.00,  90.00,   0.00, CURDATE() - INTERVAL 1 DAY, TRUE, NOW());

-- ── 5. Consulta de verificación del catálogo ─────────────────────────────────
-- Devuelve exactamente los campos que espera el frontend con JOIN y LEFT JOIN
SELECT
  p.id,
  p.nombre,
  c.nombre AS categoria,
  p.precio,
  p.unidad,
  p.stock,
  (p.stock > 0) AS disponible,
  p.img,
  p.descripcion,
  v.nombre AS proveedor
FROM productos p
JOIN categorias c ON c.id = p.categoria_id
LEFT JOIN proveedores v ON v.id = p.proveedor_id
ORDER BY p.id;
