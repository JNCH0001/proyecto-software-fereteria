<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint de Pedidos Anticipados - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13 y Día 14
   Autor: Jhamil Najum Chino Huarachi

   PROTECCIÓN DE ACCESO:
   - GET pedidos.php: Exige sesión activa (exigir_login). Sin sesión responde 401.
   - POST pedidos.php?accion=entregar: Exige sesión activa (exigir_login).
   - POST pedidos.php: Público con validación estricta en servidor (RF-04, RF-05, RF-06).
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';
require 'utilidades.php';

header('Content-Type: application/json; charset=utf-8');

$metodo = $_SERVER['REQUEST_METHOD'];

// ── GET: Listar pedidos (PRIVADO - EXIGE LOGIN) ──────────────────────────────
if ($metodo === 'GET') {
    exigir_login();

    $base = "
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
    ";

    if (isset($_GET['cliente']) && trim($_GET['cliente']) !== '') {
        $busq = trim($_GET['cliente']);
        $consulta = $pdo->prepare($base . "
            WHERE pe.cliente LIKE :cli1 OR pe.telefono LIKE :cli2
            ORDER BY pe.fecha_entrega ASC, pe.id DESC
        ");
        $consulta->bindValue(':cli1', "%$busq%");
        $consulta->bindValue(':cli2', "%$busq%");
    } elseif (isset($_GET['fecha'])) {
        if (!fecha_valida($_GET['fecha'])) {
            responder(400, ['error' => 'La fecha debe tener formato válido (AAAA-MM-DD)']);
        }
        $consulta = $pdo->prepare($base . "
            WHERE pe.fecha_entrega = :fecha
            ORDER BY pe.entregado ASC, pe.id DESC
        ");
        $consulta->bindValue(':fecha', $_GET['fecha']);
    } elseif (isset($_GET['todos']) && $_GET['todos'] === '1') {
        $consulta = $pdo->prepare($base . " ORDER BY pe.fecha_entrega DESC, pe.id DESC");
    } else {
        $consulta = $pdo->prepare($base . "
            WHERE pe.fecha_entrega = CURDATE() AND pe.entregado = FALSE
            ORDER BY pe.id ASC
        ");
    }

    $consulta->execute();
    responder(200, formatear_pedidos($consulta->fetchAll()));
}

// ── POST: Marcar como entregado y cobrado (PRIVADO - EXIGE LOGIN) ─────────────
if ($metodo === 'POST' && ($_GET['accion'] ?? '') === 'entregar') {
    exigir_login();

    $id = filter_var($_GET['id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        responder(400, ['error' => 'Identificador de pedido no válido']);
    }

    $consulta = $pdo->prepare('
        UPDATE pedidos
        SET entregado = TRUE, fecha_despacho = NOW()
        WHERE id = :id AND entregado = FALSE
    ');
    $consulta->bindValue(':id', $id, PDO::PARAM_INT);
    $consulta->execute();

    if ($consulta->rowCount() === 0) {
        responder(404, ['error' => 'El pedido no existe o ya fue marcado como entregado']);
    }
    responder(200, ['ok' => true, 'mensaje' => 'Pedido marcado como entregado y saldo cancelado']);
}

// ── POST: Registrar nuevo pedido anticipado (PÚBLICO CON VALIDACIÓN) ──────────
if ($metodo === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        responder(400, ['error' => 'Los datos deben enviarse en formato JSON']);
    }

    $cliente  = is_string($datos['cliente'] ?? null) ? trim($datos['cliente']) : '';
    $telefono = is_string($datos['telefono'] ?? null) ? trim($datos['telefono']) : '';
    $fecha    = is_string($datos['fecha_entrega'] ?? null) ? trim($datos['fecha_entrega']) : '';
    $adelanto = filter_var($datos['adelanto'] ?? null, FILTER_VALIDATE_FLOAT);

    // Validaciones de negocio obligatorias (RF-04, RF-06)
    if ($cliente === '') {
        responder(400, ['error' => 'El nombre del cliente es obligatorio', 'campo' => 'cliente']);
    }
    if ($telefono === '' || !preg_match('/^[0-9]{7,8}$/', $telefono)) {
        responder(400, ['error' => 'El teléfono de contacto debe contener 7 u 8 dígitos', 'campo' => 'telefono']);
    }
    if (!fecha_valida($fecha)) {
        responder(400, ['error' => 'La fecha de entrega debe ser una fecha válida (AAAA-MM-DD)', 'campo' => 'fecha_entrega']);
    }
    if ($fecha < date('Y-m-d')) {
        responder(400, ['error' => 'La fecha de entrega no puede ser anterior a hoy', 'campo' => 'fecha_entrega']);
    }
    if ($adelanto === false || $adelanto <= 0) {
        responder(400, ['error' => 'El adelanto debe ser un monto mayor a Bs 0', 'campo' => 'adelanto']);
    }

    // Soportar tanto carrito multi-ítem ('items') como ítem único ('producto_id', 'cantidad')
    $rawItems = (isset($datos['items']) && is_array($datos['items']))
        ? $datos['items']
        : [['producto_id' => $datos['producto_id'] ?? '', 'cantidad' => $datos['cantidad'] ?? '']];

    if (count($rawItems) === 0) {
        responder(400, ['error' => 'Debe seleccionar al menos un producto del catálogo', 'campo' => 'producto_id']);
    }

    $itemsValidados = [];
    foreach ($rawItems as $item) {
        $prodId = filter_var($item['producto_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $cant   = filter_var($item['cantidad'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if ($prodId === false) {
            responder(400, ['error' => 'Debe seleccionar un producto válido del catálogo', 'campo' => 'producto_id']);
        }
        if ($cant === false || $cant < 1) {
            responder(400, ['error' => 'La cantidad debe ser un número entero mayor a 0', 'campo' => 'cantidad']);
        }
        $itemsValidados[] = ['producto_id' => $prodId, 'cantidad' => $cant];
    }

    if (mb_strlen($cliente, 'UTF-8') > 100) {
        $cliente = mb_substr($cliente, 0, 100, 'UTF-8');
    }

    $stmtProd = $pdo->prepare('SELECT precio FROM productos WHERE id = :id');
    $subtotales = [];
    $totalGeneral = 0.0;

    foreach ($itemsValidados as $item) {
        $stmtProd->bindValue(':id', $item['producto_id'], PDO::PARAM_INT);
        $stmtProd->execute();
        $prodData = $stmtProd->fetch();
        if (!$prodData) {
            responder(400, ['error' => 'El material seleccionado no existe en el catálogo', 'campo' => 'producto_id']);
        }
        $precio = (float) $prodData['precio'];
        $sub = round($precio * $item['cantidad'], 2);
        $subtotales[] = ['producto_id' => $item['producto_id'], 'cantidad' => $item['cantidad'], 'precio' => $precio, 'subtotal' => $sub];
        $totalGeneral = round($totalGeneral + $sub, 2);
    }

    $adelanto = round((float) $adelanto, 2);
    if ($adelanto > $totalGeneral) {
        responder(400, ['error' => 'El adelanto no puede superar el total del pedido (Bs ' . number_format($totalGeneral, 2) . ')', 'campo' => 'adelanto']);
    }

    $insert = $pdo->prepare('
        INSERT INTO pedidos (
          cliente, telefono, producto_id, cantidad,
          precio_unitario, adelanto, fecha_entrega, entregado
        ) VALUES (
          :cliente, :telefono, :producto, :cantidad,
          :precio, :adelanto, :fecha, FALSE
        )
    ');

    $idsCreados = [];
    $adelantoRestante = $adelanto;

    try {
        $pdo->beginTransaction();
        foreach ($subtotales as $idx => $linea) {
            // Distribuir el adelanto proporcionalmente sin exceder el subtotal de la línea
            if ($idx === count($subtotales) - 1) {
                $adelantoLinea = round($adelantoRestante, 2);
            } else {
                $adelantoLinea = min($linea['subtotal'], round($adelantoRestante, 2));
            }
            $adelantoRestante = round($adelantoRestante - $adelantoLinea, 2);

            $insert->bindValue(':cliente',  $cliente);
            $insert->bindValue(':telefono', $telefono);
            $insert->bindValue(':producto', $linea['producto_id'], PDO::PARAM_INT);
            $insert->bindValue(':cantidad', $linea['cantidad'], PDO::PARAM_INT);
            $insert->bindValue(':precio',   $linea['precio']);
            $insert->bindValue(':adelanto', $adelantoLinea);
            $insert->bindValue(':fecha',    $fecha);
            $insert->execute();
            $idsCreados[] = (int) $pdo->lastInsertId();
        }
        $pdo->commit();
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log($e->getMessage());
        responder(500, ['error' => 'No se pudo registrar el pedido en la base de datos']);
    }

    $saldoGeneral = max(0.00, round($totalGeneral - $adelanto, 2));
    responder(201, [
        'ok'       => true,
        'id'       => $idsCreados[0],
        'ids'      => $idsCreados,
        'total'    => $totalGeneral,
        'adelanto' => $adelanto,
        'saldo'    => $saldoGeneral,
        'mensaje'  => 'Pedido registrado exitosamente en el sistema de Ferretería KateRey'
    ]);
}

responder(405, ['error' => 'Método HTTP no permitido']);
