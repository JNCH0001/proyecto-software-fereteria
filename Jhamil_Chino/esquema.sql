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

DROP TABLE IF EXISTS ventas;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS proveedores;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS usuarios;

-- ── 1. Tabla de Usuarios (Autenticación del Dueño - Día 13) ───────────────────
-- RNF-06 / Sección 9 y 10: La contraseña NUNCA se guarda en texto plano.
-- Se guarda su hash calculado con password_hash().
-- La columna usa VARCHAR(255) para garantizar que los hashes de bcrypt no se corten.
CREATE TABLE usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  usuario    VARCHAR(50)  NOT NULL UNIQUE,
  clave_hash VARCHAR(255) NOT NULL,
  nombre     VARCHAR(100) NOT NULL,
  rol        VARCHAR(30)  NOT NULL DEFAULT 'dueno',
  creado     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuarios de prueba con hashes generados con PASSWORD_DEFAULT (bcrypt):
-- 1. usuario: 'jhamil'  | clave: 'katerey2026'
-- 2. usuario: 'dueno'   | clave: 'ferreteria-katerey'
INSERT INTO usuarios (id, usuario, clave_hash, nombre, rol) VALUES
  (1, 'jhamil', '$2y$10$0m2fxti1Oe4NHU8XmbXspe/bwr7PUAoHivwqblQa0VDl12MfwT0rW', 'Jhamil Chino Huarachi', 'administrador'),
  (2, 'dueno',  '$2y$10$.pyLxQVnq6xO4ypEQ1MzxONOGx.vSfttaE6XfsHSWnnliMo5DV5Km', 'Propietario KateRey',    'dueno');

-- ── 2. Tabla de Categorías ───────────────────────────────────────────────────
-- Normalización del datos.json original de Programación Web.
CREATE TABLE categorias (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO categorias (id, nombre) VALUES
  (1, 'cemento'),
  (2, 'acero'),
  (3, 'agregados'),
  (4, 'mamposteria');

-- ── 3. Tabla de Proveedores ──────────────────────────────────────────────────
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

-- ── 4. Tabla de Productos ────────────────────────────────────────────────────
-- Catálogo oficial de Ferretería KateRey.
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

-- ── 5. Tabla de Pedidos Anticipados ──────────────────────────────────────────
-- Solución al problema central: reemplaza el cuaderno único de mostrador.
-- 'precio_unitario' SE GUARDA en cada pedido para preservar el precio pactado;
-- 'total' y 'saldo' NO se guardan porque se calculan desde cantidad, precio_unitario y adelanto.
CREATE TABLE pedidos (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  cliente         VARCHAR(100)  NOT NULL,
  telefono        VARCHAR(20)   NOT NULL,
  producto_id     INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  adelanto        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  fecha_entrega   DATE          NOT NULL,
  entregado       BOOLEAN       NOT NULL DEFAULT FALSE,
  creado          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_despacho  DATETIME      NULL,

  FOREIGN KEY (producto_id) REFERENCES productos(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos de prueba para verificación inmediata en el mostrador:
INSERT INTO pedidos (cliente, telefono, producto_id, cantidad, precio_unitario, adelanto, fecha_entrega, entregado, fecha_despacho) VALUES
  ('Carlos Mamani',      '71234567', 3, 20, 52.00, 100.00, CURDATE(), FALSE, NULL),
  ('Policarpio Quispe',  '76543210', 1, 10, 45.00, 100.00, CURDATE(), FALSE, NULL),
  ('Elena Condori',      '78901234', 9, 1000, 1.80, 200.00, CURDATE() + INTERVAL 1 DAY, FALSE, NULL),
  ('Ramiro Flores',      '69871234', 7,  5, 18.00,  90.00, CURDATE() - INTERVAL 1 DAY, TRUE, NOW());

-- ── 6. Tabla de Ventas Directas de Mostrador (RF-02, RF-03) ──────────────────
-- El total no se guarda porque se calcula en consulta: (cantidad * precio_unitario).
CREATE TABLE ventas (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  producto_id     INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  creado          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (producto_id) REFERENCES productos(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO ventas (producto_id, cantidad, precio_unitario) VALUES
  (4, 5, 48.00),
  (5, 2, 28.00);

-- ── Referencia de consulta de métricas del Panel del Dueño ───────────────────
-- SELECT
--   COUNT(*)                                  AS pedidos_hoy,
--   COALESCE(SUM(pe.total), 0)                AS total_dia,
--   COALESCE(SUM(pe.entregado = FALSE), 0)    AS por_entregar,
--   COALESCE(SUM(CASE WHEN pe.entregado = FALSE THEN pe.saldo ELSE 0 END), 0) AS saldo_por_cobrar
-- FROM pedidos pe
-- WHERE pe.fecha_entrega = CURDATE();
