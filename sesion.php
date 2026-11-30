<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Control de Sesiones - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13
   Autor: Jhamil Najum Chino Huarachi

   Regla importante de PHP: ninguna salida ni espacio en blanco antes de <?php
   para evitar el error "Cannot modify header information - headers already sent".
   ══════════════════════════════════════════════════════════════════════════════ */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

/**
 * Protege los endpoints privados del dueño.
 * Si el cliente no tiene una sesión activa, responde inmediatamente con código
 * HTTP 401 (No autorizado) en JSON y detiene la ejecución.
 */
function exigir_login(): void
{
    if (!isset($_SESSION['usuario_id'])) {
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'error' => 'Hay que iniciar sesión para acceder a este recurso'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

/**
 * Devuelve los datos del usuario logueado en la sesión o null si es visitante.
 */
function usuario_actual(): ?array
{
    if (!isset($_SESSION['usuario_id'])) {
        return null;
    }
    return [
        'id'      => (int) $_SESSION['usuario_id'],
        'usuario' => $_SESSION['usuario_login'] ?? '',
        'nombre'  => $_SESSION['usuario_nombre'] ?? '',
        'rol'     => $_SESSION['usuario_rol'] ?? 'dueno'
    ];
}
