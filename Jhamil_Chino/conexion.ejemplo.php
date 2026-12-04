<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Plantilla de conexión a la base de datos - Ferretería KateRey
   Copia este archivo como conexion.php y coloca tus credenciales locales.
   Proyecto Integrador · UMSA Colquencha · Día 12 y Día 13
   Autor: Jhamil Najum Chino Huarachi
   ══════════════════════════════════════════════════════════════════════════════ */

$host    = 'localhost';
$base    = 'ferreteria_katerey';
$usuario = 'root';
$clave   = '';          // Coloca aquí la contraseña de tu servidor MySQL

$dsn = "mysql:host=$host;dbname=$base;charset=utf8mb4";

$opciones = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $usuario, $clave, $opciones);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'error' => 'No se pudo conectar a la base de datos de Ferretería KateRey. Verifica que MySQL esté iniciado.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
