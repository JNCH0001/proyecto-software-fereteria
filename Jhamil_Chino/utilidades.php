<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Utilidades compartidas de respuesta y validación - Ferretería KateRey
   ══════════════════════════════════════════════════════════════════════════════ */

/**
 * Envía una respuesta JSON con el código HTTP indicado y finaliza la ejecución.
 */
function responder(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

/**
 * Valida una fecha estricta en formato AAAA-MM-DD verificando calendario real.
 */
function fecha_valida(string $texto): bool
{
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $texto, $partes)) {
        return false;
    }
    return checkdate((int) $partes[2], (int) $partes[3], (int) $partes[1]);
}

/**
 * Convierte los campos numéricos y booleanos de una lista de pedidos a tipos nativos JSON.
 */
function formatear_pedidos(array $filas): array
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
