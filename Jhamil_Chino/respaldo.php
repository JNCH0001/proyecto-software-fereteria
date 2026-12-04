<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint de Respaldo SQL de la Base de Datos - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · RF-09 / RNF-07 / HU-06
   Autor: Jhamil Najum Chino Huarachi

   PROTEGIDO CON SESIÓN:
   Exige iniciar sesión (exigir_login). Sin sesión responde HTTP 401.
   Genera un volcado SQL ejecutable con estructura e inserciones actuales.
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';

exigir_login();

$fechaArchivo = date('Y-m-d_His');
$nombreArchivo = "respaldo_ferreteria_katerey_{$fechaArchivo}.sql";

$tablasOrden = ['usuarios', 'categorias', 'proveedores', 'productos', 'pedidos', 'ventas'];

$salida = [];
$salida[] = "-- =============================================================================";
$salida[] = "-- Respaldo de Base de Datos: ferreteria_katerey";
$salida[] = "-- Generado: " . date('Y-m-d H:i:s');
$salida[] = "-- =============================================================================";
$salida[] = "";
$salida[] = "CREATE DATABASE IF NOT EXISTS `ferreteria_katerey` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;";
$salida[] = "USE `ferreteria_katerey`;";
$salida[] = "SET FOREIGN_KEY_CHECKS = 0;";
$salida[] = "";

foreach ($tablasOrden as $tabla) {
    $stmtCreate = $pdo->query("SHOW CREATE TABLE `{$tabla}`");
    $rowCreate = $stmtCreate->fetch(PDO::FETCH_NUM);
    if (!$rowCreate) {
        continue;
    }

    $salida[] = "-- ── Tabla: {$tabla} ────────────────────────────────────────────";
    $salida[] = "DROP TABLE IF EXISTS `{$tabla}`;";
    $salida[] = $rowCreate[1] . ";";
    $salida[] = "";

    $stmtRows = $pdo->query("SELECT * FROM `{$tabla}`");
    $filas = $stmtRows->fetchAll(PDO::FETCH_ASSOC);

    if (count($filas) > 0) {
        $columnas = array_map(fn($c) => "`{$c}`", array_keys($filas[0]));
        $colsSql = implode(', ', $columnas);

        foreach ($filas as $fila) {
            $valores = [];
            foreach ($fila as $val) {
                if ($val === null) {
                    $valores[] = 'NULL';
                } elseif (is_int($val) || is_float($val)) {
                    $valores[] = (string) $val;
                } else {
                    $valores[] = $pdo->quote((string) $val);
                }
            }
            $salida[] = "INSERT INTO `{$tabla}` ({$colsSql}) VALUES (" . implode(', ', $valores) . ");";
        }
        $salida[] = "";
    }
}

$salida[] = "SET FOREIGN_KEY_CHECKS = 1;";
$contenido = implode("\n", $salida) . "\n";

header('Content-Type: application/sql; charset=utf-8');
header("Content-Disposition: attachment; filename=\"{$nombreArchivo}\"");
header('Content-Length: ' . strlen($contenido));
echo $contenido;
