<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint del Panel del Dueño - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13 y Día 14
   Autor: Jhamil Najum Chino Huarachi

   PROTEGIDO CON SESIÓN (Sección 10 y 11):
   Si se abre directamente sin iniciar sesión, responde HTTP 401.
   Entrega métricas del día (pedidos, ventas directas, saldo por cobrar) y la lista de encargos.
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';
require 'utilidades.php';

header('Content-Type: application/json; charset=utf-8');

exigir_login();

$fechaConsulta = isset($_GET['fecha']) && trim($_GET['fecha']) !== ''
    ? trim($_GET['fecha'])
    : date('Y-m-d');

if (!fecha_valida($fechaConsulta)) {
    responder(400, ['error' => 'La fecha de filtro debe tener formato válido (AAAA-MM-DD)']);
}

$clienteFiltro = trim($_GET['cliente'] ?? '');

// ── 1. MÉTRICAS DE PEDIDOS DEL DÍA ───────────────────────────────────────────
$sqlMetricas = "
    SELECT
      COUNT(*)                               AS pedidos_hoy,
      COALESCE(SUM(pe.cantidad * pe.precio_unitario), 0) AS total_dia,
      COALESCE(SUM(pe.entregado = FALSE), 0) AS por_entregar,
      COALESCE(SUM(
        CASE WHEN pe.entregado = FALSE
             THEN GREATEST(0, (pe.cantidad * pe.precio_unitario) - pe.adelanto)
             ELSE 0 END
      ), 0) AS saldo_por_cobrar
    FROM pedidos pe
    WHERE pe.fecha_entrega = :fecha_met
";

$stmtMetricas = $pdo->prepare($sqlMetricas);
$stmtMetricas->bindValue(':fecha_met', $fechaConsulta);
$stmtMetricas->execute();
$metricas = $stmtMetricas->fetch();

// ── 2. MÉTRICAS DE VENTAS DIRECTAS DEL DÍA ───────────────────────────────────
$stmtVentasMet = $pdo->prepare("
    SELECT
      COUNT(*) AS ventas_hoy,
      COALESCE(SUM(v.cantidad * v.precio_unitario), 0) AS monto_ventas_hoy
    FROM ventas v
    WHERE DATE(v.creado) = :fecha_ven
");
$stmtVentasMet->bindValue(':fecha_ven', $fechaConsulta);
$stmtVentasMet->execute();
$ventasMet = $stmtVentasMet->fetch();

// ── 3. LISTA DE PEDIDOS ──────────────────────────────────────────────────────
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
      (pe.cantidad * pe.precio_unitario) AS total,
      pe.adelanto,
      GREATEST(0, (pe.cantidad * pe.precio_unitario) - pe.adelanto) AS saldo,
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
    $sqlPedidos .= " AND (pe.cliente LIKE :cli1 OR pe.telefono LIKE :cli2)";
    $params[':cli1'] = "%$clienteFiltro%";
    $params[':cli2'] = "%$clienteFiltro%";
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
$pedidos = formatear_pedidos($stmtPedidos->fetchAll());

responder(200, [
    'ok'       => true,
    'usuario'  => usuario_actual(),
    'metricas' => [
        'pedidos_hoy'      => (int)   $metricas['pedidos_hoy'],
        'total_dia'        => (float) $metricas['total_dia'],
        'por_entregar'     => (int)   $metricas['por_entregar'],
        'saldo_por_cobrar' => (float) $metricas['saldo_por_cobrar'],
        'ventas_hoy'       => (int)   $ventasMet['ventas_hoy'],
        'monto_ventas_hoy' => (float) $ventasMet['monto_ventas_hoy']
    ],
    'pedidos'  => $pedidos
]);
