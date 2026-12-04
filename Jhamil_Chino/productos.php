<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint: Catálogo de Productos y Existencias - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 12 y Día 13
   Autor: Jhamil Najum Chino Huarachi

   Uso:
     GET productos.php                     Devuelve el catálogo completo
     GET productos.php?categoria=cemento   Filtra por nombre o ID de categoría
     GET productos.php?q=alambre           Búsqueda rápida por nombre o descripción
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';

header('Content-Type: application/json; charset=utf-8');

// Parámetros opcionales de búsqueda o filtrado
$categoria = isset($_GET['categoria']) ? trim($_GET['categoria']) : null;
$busqueda  = isset($_GET['q']) ? trim($_GET['q']) : null;

$sql = "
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
    WHERE 1=1
";

$params = [];

if (!empty($categoria) && strtolower($categoria) !== 'todos') {
    if (is_numeric($categoria)) {
        $sql .= " AND p.categoria_id = :cat_id";
        $params[':cat_id'] = (int) $categoria;
    } else {
        $sql .= " AND LOWER(c.nombre) = :cat_nom";
        $params[':cat_nom'] = strtolower($categoria);
    }
}

if (!empty($busqueda)) {
    $sql .= " AND (p.nombre LIKE :busq1 OR p.descripcion LIKE :busq2 OR c.nombre LIKE :busq3)";
    $likeBusq = '%' . $busqueda . '%';
    $params[':busq1'] = $likeBusq;
    $params[':busq2'] = $likeBusq;
    $params[':busq3'] = $likeBusq;
}

$sql .= " ORDER BY p.id ASC";

$consulta = $pdo->prepare($sql);

foreach ($params as $clave => $valor) {
    if (is_int($valor)) {
        $consulta->bindValue($clave, $valor, PDO::PARAM_INT);
    } else {
        $consulta->bindValue($clave, $valor, PDO::PARAM_STR);
    }
}

$consulta->execute();
$filas = $consulta->fetchAll();

// Contrato de tipos estricto para frontend (evitar concatenación de textos en JS)
foreach ($filas as &$fila) {
    $fila['id']         = (int)   $fila['id'];
    $fila['precio']     = (float) $fila['precio'];
    $fila['stock']      = (int)   $fila['stock'];
    $fila['disponible'] = (bool)  $fila['disponible'];
}
unset($fila);

echo json_encode($filas, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
