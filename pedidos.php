<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint de Pedidos Anticipados - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13
   Autor: Jhamil Najum Chino Huarachi

   Usos:
     GET  pedidos.php                          Lista pendientes de hoy
     GET  pedidos.php?fecha=2026-11-30         Lista pedidos de una fecha
     GET  pedidos.php?cliente=Mamani           Busca pedidos por cliente o teléfono
     GET  pedidos.php?todos=1                  Lista histórico completo
     POST pedidos.php                          Registra un nuevo pedido (JSON)
     POST pedidos.php?accion=entregar&id=3     Marca un pedido como entregado / cobrado
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';

header('Content-Type: application/json; charset=utf-8');

function responder(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function fecha_valida(string $texto): bool
{
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $texto, $partes)) {
        return false;
    }
    return checkdate((int) $partes[2], (int) $partes[3], (int) $partes[1]);
}

function formatear_tipos(array $filas): array
{
    foreach ($filas as &$fila) {
        $fila['id']              = (int)   $fila['id'];
        $fila['producto_id']     = (int)   $fila['producto_id'];
        $fila['cantidad']        = (int)   $fila['cantidad'];
        $fila['precio_unitario'] = (float) $fila['precio_unitario'];
        $fila['total']           = (float) $fila['total'];
        $fila['adelanto']        = (float) $fila['adelanto'];
        $fila['saldo']           = (float) $fila['saldo'];
        $fila['entregado']       = (bool)  $fila['entregado'];
    }
    unset($fila);
    return $filas;
}

$metodo = $_SERVER['REQUEST_METHOD'];

// ── GET: Listar pedidos ───────────────────────────────────────────────────────
if ($metodo === 'GET') {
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
          pe.total,
          pe.adelanto,
          pe.saldo,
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
            WHERE pe.cliente LIKE :cli OR pe.telefono LIKE :cli
            ORDER BY pe.fecha_entrega ASC, pe.id DESC
        ");
        $consulta->bindValue(':cli', "%$busq%");
    } elseif (isset($_GET['fecha']) && fecha_valida($_GET['fecha'])) {
        $consulta = $pdo->prepare($base . "
            WHERE pe.fecha_entrega = :fecha
            ORDER BY pe.entregado ASC, pe.id DESC
        ");
        $consulta->bindValue(':fecha', $_GET['fecha']);
    } elseif (isset($_GET['todos']) && $_GET['todos'] === '1') {
        $consulta = $pdo->prepare($base . " ORDER BY pe.fecha_entrega DESC, pe.id DESC");
    } else {
        // Por defecto: Pedidos pendientes del día de hoy
        $consulta = $pdo->prepare($base . "
            WHERE pe.fecha_entrega = CURDATE() AND pe.entregado = FALSE
            ORDER BY pe.id ASC
        ");
    }

    $consulta->execute();
    $pedidos = formatear_tipos($consulta->fetchAll());
    responder(200, $pedidos);
}

// ── POST: Marcar como entregado y cobrado ──────────────────────────────────────
if ($metodo === 'POST' && ($_GET['accion'] ?? '') === 'entregar') {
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

// ── POST: Registrar nuevo pedido anticipado ───────────────────────────────────
if ($metodo === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        responder(400, ['error' => 'Los datos deben enviarse en formato JSON']);
    }

    $cliente  = is_string($datos['cliente'] ?? null) ? trim($datos['cliente']) : '';
    $telefono = is_string($datos['telefono'] ?? null) ? trim($datos['telefono']) : '';
    $fecha    = is_string($datos['fecha_entrega'] ?? null) ? trim($datos['fecha_entrega']) : '';
    $producto = filter_var($datos['producto_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $cantidad = filter_var($datos['cantidad'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $adelanto = filter_var($datos['adelanto'] ?? 0, FILTER_VALIDATE_FLOAT);

    // Validaciones obligatorias de negocio (RF-04, RF-06)
    if ($cliente === '') {
        responder(400, ['error' => 'El nombre del cliente es obligatorio', 'campo' => 'cliente']);
    }
    if ($telefono === '' || !preg_match('/^[0-9]{7,8}$/', $telefono)) {
        responder(400, ['error' => 'El teléfono de contacto debe contener 7 u 8 dígitos', 'campo' => 'telefono']);
    }
    if ($producto === false) {
        responder(400, ['error' => 'Debe seleccionar un producto del catálogo', 'campo' => 'producto_id']);
    }
    if ($cantidad === false || $cantidad < 1) {
        responder(400, ['error' => 'La cantidad debe ser un número entero mayor a 0', 'campo' => 'cantidad']);
    }
    if (!fecha_valida($fecha)) {
        responder(400, ['error' => 'La fecha de entrega debe ser una fecha válida (AAAA-MM-DD)', 'campo' => 'fecha_entrega']);
    }
    if ($adelanto === false || $adelanto < 0) {
        responder(400, ['error' => 'El adelanto no puede ser un monto negativo', 'campo' => 'adelanto']);
    }

    // Comprobar existencia del producto y obtener su precio oficial
    $stmtProd = $pdo->prepare('SELECT precio FROM productos WHERE id = :id');
    $stmtProd->bindValue(':id', $producto, PDO::PARAM_INT);
    $stmtProd->execute();
    $prodData = $stmtProd->fetch();

    if (!$prodData) {
        responder(400, ['error' => 'El material seleccionado no existe en el catálogo', 'campo' => 'producto_id']);
    }

    $precioUnitario = (float) $prodData['precio'];
    $totalCalculado = round($precioUnitario * $cantidad, 2);
    $saldoCalculado = max(0.00, round($totalCalculado - $adelanto, 2));

    // Ajuste de longitud segura para el cliente
    if (mb_strlen($cliente, 'UTF-8') > 100) {
        $cliente = mb_substr($cliente, 0, 100, 'UTF-8');
    }

    $insert = $pdo->prepare('
        INSERT INTO pedidos (
          cliente, telefono, producto_id, cantidad,
          precio_unitario, total, adelanto, saldo, fecha_entrega, entregado
        ) VALUES (
          :cliente, :telefono, :producto, :cantidad,
          :precio, :total, :adelanto, :saldo, :fecha, FALSE
        )
    ');

    $insert->bindValue(':cliente',  $cliente);
    $insert->bindValue(':telefono', $telefono);
    $insert->bindValue(':producto', $producto, PDO::PARAM_INT);
    $insert->bindValue(':cantidad', $cantidad, PDO::PARAM_INT);
    $insert->bindValue(':precio',   $precioUnitario);
    $insert->bindValue(':total',    $totalCalculado);
    $insert->bindValue(':adelanto', $adelanto);
    $insert->bindValue(':saldo',    $saldoCalculado);
    $insert->bindValue(':fecha',    $fecha);

    try {
        $insert->execute();
    } catch (PDOException $e) {
        error_log($e->getMessage());
        responder(500, ['error' => 'No se pudo registrar el pedido en la base de datos']);
    }

    responder(201, [
        'ok'              => true,
        'id'              => (int) $pdo->lastInsertId(),
        'total'           => $totalCalculado,
        'adelanto'        => (float) $adelanto,
        'saldo'           => $saldoCalculado,
        'mensaje'         => 'Pedido registrado exitosamente en el sistema de Ferretería KateRey'
    ]);
}

responder(405, ['error' => 'Método HTTP no permitido']);
