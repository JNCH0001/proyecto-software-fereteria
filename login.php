<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Autenticación de Usuarios (Login y Logout) - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13
   Autor: Jhamil Najum Chino Huarachi

   Uso:
     POST login.php                  Inicia sesión enviando usuario y clave en JSON
     GET  login.php                  Verifica si ya existe una sesión activa
     POST login.php?accion=logout    Cierra la sesión del usuario
     GET  login.php?accion=logout    Cierra la sesión del usuario
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';

header('Content-Type: application/json; charset=utf-8');

$metodo = $_SERVER['REQUEST_METHOD'];
$accion = $_GET['accion'] ?? '';

// ── CERRAR SESIÓN ─────────────────────────────────────────────────────────────
if ($accion === 'logout') {
    $_SESSION = [];
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }
    session_destroy();
    echo json_encode(['ok' => true, 'mensaje' => 'Sesión cerrada correctamente'], JSON_UNESCAPED_UNICODE);
    exit;
}

// ── VERIFICAR SESIÓN ACTUAL ───────────────────────────────────────────────────
if ($metodo === 'GET') {
    $actual = usuario_actual();
    if ($actual !== null) {
        echo json_encode(['autenticado' => true, 'usuario' => $actual], JSON_UNESCAPED_UNICODE);
    } else {
        http_response_code(401);
        echo json_encode(['autenticado' => false, 'error' => 'No hay sesión activa'], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

// ── INICIAR SESIÓN (POST) ─────────────────────────────────────────────────────
if ($metodo === 'POST') {
    $entrada = json_decode(file_get_contents('php://input'), true);
    if (!is_array($entrada)) {
        $entrada = $_POST;
    }

    $usuario = is_string($entrada['usuario'] ?? null) ? trim($entrada['usuario']) : '';
    $clave   = is_string($entrada['clave'] ?? null) ? $entrada['clave'] : '';

    if ($usuario === '' || $clave === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Debes ingresar tu usuario y contraseña'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $consulta = $pdo->prepare('SELECT id, usuario, clave_hash, nombre, rol FROM usuarios WHERE usuario = :usuario LIMIT 1');
    $consulta->bindValue(':usuario', $usuario);
    $consulta->execute();
    $fila = $consulta->fetch();

    /* Sección 9 de la guía:
       El mensaje de error DEBE ser idéntico si el usuario no existe o si la clave
       está mal. Si fueran distintos, un atacante sabría qué usuarios existen en la BD.
       password_verify() compara el texto plano con el hash de bcrypt de forma segura. */
    if ($fila === false || !password_verify($clave, $fila['clave_hash'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Usuario o contraseña incorrectos'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Iniciar sesión persistente
    $_SESSION['usuario_id']     = (int) $fila['id'];
    $_SESSION['usuario_login']  = $fila['usuario'];
    $_SESSION['usuario_nombre'] = $fila['nombre'];
    $_SESSION['usuario_rol']    = $fila['rol'];

    echo json_encode([
        'ok'      => true,
        'mensaje' => 'Inicio de sesión exitoso',
        'usuario' => [
            'id'     => (int) $fila['id'],
            'login'  => $fila['usuario'],
            'nombre' => $fila['nombre'],
            'rol'    => $fila['rol']
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido'], JSON_UNESCAPED_UNICODE);
