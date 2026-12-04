<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint de Ventas Directas de Mostrador - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · RF-02 y RF-03
   Autor: Jhamil Najum Chino Huarachi

   PROTEGIDO CON SESIÓN:
   - GET ventas.php: Lista las ventas directas del día (exige login).
   - POST ventas.php: Registra venta directa descontando stock en transacción;
     rechaza si la cantidad supera el stock físico disponible (RF-03).
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';
require 'utilidades.php';

header('Content-Type: application/json; charset=utf-8');

exigir_login();

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'GET') {
    $fecha = isset($_GET['fecha']) && trim($_GET['fecha']) !== ''
        ? trim($_GET['fecha'])
        : date('Y-m-d');

    if (!fecha_valida($fecha)) {
        responder(400, ['error' => 'La fecha debe tener formato válido (AAAA-MM-DD)']);
    }

    $stmt = $pdo->prepare("
        SELECT
          v.id,
          v.producto_id,
          p.nombre AS producto,
          p.unidad,
          v.cantidad,
          v.precio_unitario,
          (v.cantidad * v.precio_unitario) AS total,
          v.creado
        FROM ventas v
        JOIN productos p ON p.id = v.producto_id
        WHERE DATE(v.creado) = :fecha
        ORDER BY v.id DESC
    ");
    $stmt->bindValue(':fecha', $fecha);
    $stmt->execute();
    $ventas = $stmt->fetchAll();

    foreach ($ventas as &$v) {
        $v['id']              = (int)   $v['id'];
        $v['producto_id']     = (int)   $v['producto_id'];
        $v['cantidad']        = (int)   $v['cantidad'];
        $v['precio_unitario'] = (float) $v['precio_unitario'];
        $v['total']           = (float) $v['total'];
    }
    unset($v);

    responder(200, $ventas);
}

if ($metodo === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        responder(400, ['error' => 'Los datos deben enviarse en formato JSON']);
    }

    $productoId = filter_var($datos['producto_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $cantidad   = filter_var($datos['cantidad'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

    if ($productoId === false) {
        responder(400, ['error' => 'Debe seleccionar un producto válido', 'campo' => 'producto_id']);
    }
    if ($cantidad === false || $cantidad < 1) {
        responder(400, ['error' => 'La cantidad debe ser un entero mayor a 0', 'campo' => 'cantidad']);
    }

    try {
        $pdo->beginTransaction();

        $stmtProd = $pdo->prepare('SELECT id, nombre, precio, stock FROM productos WHERE id = :id FOR UPDATE');
        $stmtProd->bindValue(':id', $productoId, PDO::PARAM_INT);
        $stmtProd->execute();
        $producto = $stmtProd->fetch();

        if (!$producto) {
            $pdo->rollBack();
            responder(404, ['error' => 'El producto seleccionado no existe en el catálogo', 'campo' => 'producto_id']);
        }

        $stockActual = (int) $producto['stock'];
        if ($cantidad > $stockActual) {
            $pdo->rollBack();
            responder(400, [
                'error' => "Stock insuficiente para {$producto['nombre']}. Disponible: {$stockActual} unidades.",
                'campo' => 'cantidad',
                'stock_disponible' => $stockActual
            ]);
        }

        $upd = $pdo->prepare('UPDATE productos SET stock = stock - :cant WHERE id = :id');
        $upd->bindValue(':cant', $cantidad, PDO::PARAM_INT);
        $upd->bindValue(':id', $productoId, PDO::PARAM_INT);
        $upd->execute();

        $precioUnitario = (float) $producto['precio'];
        $ins = $pdo->prepare('
            INSERT INTO ventas (producto_id, cantidad, precio_unitario)
            VALUES (:prod, :cant, :precio)
        ');
        $ins->bindValue(':prod', $productoId, PDO::PARAM_INT);
        $ins->bindValue(':cant', $cantidad, PDO::PARAM_INT);
        $ins->bindValue(':precio', $precioUnitario);
        $ins->execute();

        $ventaId = (int) $pdo->lastInsertId();
        $pdo->commit();

        responder(201, [
            'ok'             => true,
            'id'             => $ventaId,
            'producto'       => $producto['nombre'],
            'cantidad'       => $cantidad,
            'total'          => round($precioUnitario * $cantidad, 2),
            'stock_restante' => $stockActual - $cantidad,
            'mensaje'        => 'Venta registrada y stock actualizado correctamente'
        ]);
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log($e->getMessage());
        responder(500, ['error' => 'No se pudo procesar la venta en la base de datos']);
    }
}

responder(405, ['error' => 'Método HTTP no permitido']);
