<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint del Panel del Dueño - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13
   Autor: Jhamil Najum Chino Huarachi

   PROTEGIDO CON SESIÓN (Sección 10 y 11):
   Si se abre directamente sin iniciar sesión, responde HTTP 401.
   Entrega las métricas del negocio del día (COALESCE) y la lista de encargos.
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';

header('Content-Type: application/json; charset=utf-8');

// Exigir autenticación: abierto sin entrar devuelve 401
exigir_login();

$fechaConsulta = $_GET['fecha'] ?? date('Y-m-d');
$clienteFiltro = trim($_GET['cliente'] ?? '');

// ── 1. MÉTRICAS DEL DÍA (Sección 11 de la guía) ──────────────────────────────
// COALESCE(..., 0) porque un día sin pedidos SUM() devuelve NULL, no 0.
$sqlMetricas = "
    SELECT
      COUNT(*)                               AS pedidos_hoy,
      COALESCE(SUM(pe.total), 0)             AS total_dia,
      COALESCE(SUM(pe.entregado = FALSE), 0) AS por_entregar,
      COALESCE(SUM(CASE WHEN pe.entregado = FALSE THEN pe.saldo ELSE 0 END), 0) AS saldo_por_cobrar
    FROM pedidos pe
    WHERE pe.fecha_entrega = :fecha_met
";

$stmtMetricas = $pdo->prepare($sqlMetricas);
$stmtMetricas->bindValue(':fecha_met', $fechaConsulta);
$stmtMetricas->execute();
$metricas = $stmtMetricas->fetch();

// ── 2. LISTA DE PEDIDOS ──────────────────────────────────────────────────────
$sqlPedidos = "
    SELECT
      pe.id,
      pe.cliente,
      pe.telefono,
      pe.producto_id,
      pr.nombre AS producto,
      pr.unidad,
      pe.cantidad,
      pe.precio_unitario,
      pe.total,
      pe.adelanto,
      pe.saldo,
      pe.fecha_entrega,
      pe.entregado,
      pe.creado,
      pe.fecha_despacho
    FROM pedidos pe
    JOIN productos pr ON pr.id = pe.producto_id
    WHERE 1=1
";

$params = [];

if ($clienteFiltro !== '') {
    $sqlPedidos .= " AND (pe.cliente LIKE :cli OR pe.telefono LIKE :cli)";
    $params[':cli'] = "%$clienteFiltro%";
} else {
    $sqlPedidos .= " AND pe.fecha_entrega = :fecha";
    $params[':fecha'] = $fechaConsulta;
}

$sqlPedidos .= " ORDER BY pe.entregado ASC, pe.id DESC";

$stmtPedidos = $pdo->prepare($sqlPedidos);
foreach ($params as $k => $v) {
    $stmtPedidos->bindValue($k, $v);
}
$stmtPedidos->execute();
$pedidos = $stmtPedidos->fetchAll();

// Conversión estricta de tipos
foreach ($pedidos as &$p) {
    $p['id']              = (int)   $p['id'];
    $p['producto_id']     = (int)   $p['producto_id'];
    $p['cantidad']        = (int)   $p['cantidad'];
    $p['precio_unitario'] = (float) $p['precio_unitario'];
    $p['total']           = (float) $p['total'];
    $p['adelanto']        = (float) $p['adelanto'];
    $p['saldo']           = (float) $p['saldo'];
    $p['entregado']       = (bool)  $p['entregado'];
}
unset($p);

echo json_encode([
    'ok'       => true,
    'usuario'  => usuario_actual(),
    'metricas' => [
        'pedidos_hoy'      => (int)   $metricas['pedidos_hoy'],
        'total_dia'        => (float) $metricas['total_dia'],
        'por_entregar'     => (int)   $metricas['por_entregar'],
        'saldo_por_cobrar' => (float) $metricas['saldo_por_cobrar']
    ],
    'pedidos'  => $pedidos
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
