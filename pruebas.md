# Matriz de pruebas y control de calidad (Laboratorio 3)

**Proyecto:** Sistema de gestión de inventario y pedidos anticipados — Ferretería KateRey  
**Asignatura:** Proyecto de Software · Día 14 (Laboratorio 3)  
**Docente:** MSc Victor Hugo Huanca Ibarra · UMSA Sede Colquencha  
**Autor:** Jhamil Najum Chino Huarachi  
**Fecha de ejecución:** 4 de diciembre de 2026  
**Entorno de prueba:** PHP 8.2 (`C:\xampp\php\php.exe`), MariaDB/MySQL (`C:\xampp\mysql\bin\mysqld.exe`), base `ferreteria_katerey` cargada desde [esquema.sql](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/esquema.sql).

---

## 1. Matriz de casos de prueba ejecutados (Requerimientos Lab 2 + Seguridad + Borde)

> Cada fila deriva de un requerimiento de [requerimientos.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/requerimientos.md) y los criterios de [historias_usuario.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/historias_usuario.md). Por cada caso `normal` se incluyen casos de `error`, `borde`, `vacío` y `seguridad`.

| ID | Req. / HU | Entrada | Acción | Resultado esperado | Tipo | Resultado real observado | Estado |
|---|---|---|---|---|---|---|---|
| **P-01** | RF-01, HU-01 | Sin parámetros | `GET productos.php` | HTTP 200 con los 12 productos en JSON y números tipados (`id`, `stock` int; `precio` float; `disponible` bool) | normal | HTTP 200, 12 productos (3952 bytes), `"id": 1`, `"precio": 45`, `"stock": 40`, `"disponible": true` | **PASA** |
| **P-02** | RF-01 | `?categoria=cemento` | `GET productos.php?categoria=cemento` | HTTP 200 solo con productos de categoría `cemento` | normal | HTTP 200, devuelve únicamente productos de categoría `cemento` (1006 bytes) | **PASA** |
| **P-03** | RF-01, HU-01 | `?q=cemento` | `GET productos.php?q=cemento` | HTTP 200 con coincidencias en nombre, descripción o categoría | normal | HTTP 200 tras corregir marcadores `:busq1..3` (en la 1.ª corrida falló con `SQLSTATE[HY093]`, ver Sección 2) | **PASA** |
| **P-04** | RF-01, HU-01 | `?q=producto_inexistente_xyz` | `GET productos.php?q=producto_inexistente_xyz` | HTTP 200 con array vacío `[]` sin error 500; UI muestra mensaje de vacío | vacío | HTTP 200, respuesta `[]` (2 bytes) | **PASA** |
| **P-05** | Lab 3 Seg. | `?categoria=1 OR 1=1` | `GET productos.php?categoria=1%20OR%201=1` | No expone todo el catálogo; trata la entrada como parámetro seguro y devuelve `[]` | seguridad | HTTP 200, respuesta `[]` (2 bytes); sin inyección SQL | **PASA** |
| **P-06** | Lab 3 Seg. | `?q=cemento'` (comilla simple) | `GET productos.php?q=cemento'` | No genera error de sintaxis SQL; devuelve `[]` | seguridad | HTTP 200, respuesta `[]` sin error SQL | **PASA** |
| **P-07** | RNF-08, Día 13 | Servicio MySQL detenido en XAMPP | `GET productos.php` | HTTP 500 con JSON explicativo (sin credenciales ni rutas) y UI con alerta roja + botón reintentar sin tarjetas falsas | error | HTTP 500: `{"error":"No se pudo conectar a la base de datos de Ferretería KateRey..."}` | **PASA** |
| **P-08** | RF-02, HU-05 | Sesión activa, `producto_id=3`, `cantidad=2` (stock inicial 8) | `POST ventas.php` | HTTP 201, registra venta en tabla `ventas` y descuenta stock a `6` | normal | HTTP 201: `{"ok":true,"id":3,"producto":"Cemento VIACHA Plus","cantidad":2,"total":104,"stock_restante":6}` | **PASA** |
| **P-09** | RF-03, HU-05 | Sesión activa, `producto_id=3`, `cantidad=9999` (supera stock 6) | `POST ventas.php` | HTTP 400 rechazando la venta e indicando stock disponible sin descontar inventario | borde | HTTP 400: `{"error":"Stock insuficiente para Cemento VIACHA Plus. Disponible: 6 unidades.","stock_disponible":6}` | **PASA** |
| **P-10** | RF-04, RF-05, HU-02 | `cliente="Juan Perez"`, `telefono="71234567"`, `fecha=hoy`, `adelanto=100`, `producto_id=3`, `cantidad=4` | `POST pedidos.php` | HTTP 201, guarda el pedido y calcula `total=208` y `saldo=108` | normal | HTTP 201: `{"ok":true,"id":5,"total":208,"adelanto":100,"saldo":108}` | **PASA** |
| **P-11** | RF-06, HU-02 | `cliente=""` (vacío) | `POST pedidos.php` | HTTP 400 señalando el campo `cliente` | error | HTTP 400: `{"error":"El nombre del cliente es obligatorio","campo":"cliente"}` | **PASA** |
| **P-12** | RF-06 | `telefono="123"` (menos de 7 dígitos) | `POST pedidos.php` | HTTP 400 rechazando formato de celular | error | HTTP 400: `{"error":"El teléfono de contacto debe contener 7 u 8 dígitos","campo":"telefono"}` | **PASA** |
| **P-13** | RF-06, HU-02 | `fecha_entrega=ayer` | `POST pedidos.php` | HTTP 400 bloqueando fecha pasada | borde | HTTP 400: `{"error":"La fecha de entrega no puede ser anterior a hoy","campo":"fecha_entrega"}` | **PASA** |
| **P-14** | RF-06, HU-02 | `adelanto=0` | `POST pedidos.php` | HTTP 400 rechazando adelanto `<= 0` | borde | HTTP 400: `{"error":"El adelanto debe ser un monto mayor a Bs 0","campo":"adelanto"}` | **PASA** |
| **P-15** | RF-06 | `adelanto=99999` (mayor al total Bs 45) | `POST pedidos.php` | HTTP 400 rechazando adelanto superior al total | borde | HTTP 400: `{"error":"El adelanto no puede superar el total del pedido (Bs 45.00)","campo":"adelanto"}` | **PASA** |
| **P-16** | RF-04 | `cantidad=0` | `POST pedidos.php` | HTTP 400 rechazando cantidad no positiva | borde | HTTP 400: `{"error":"La cantidad debe ser un número entero mayor a 0","campo":"cantidad"}` | **PASA** |
| **P-17** | RF-04 | `cliente` de 200 caracteres `"AAA..."` | `POST pedidos.php` | Recorta de forma segura a 100 caracteres UTF-8 y guarda sin error SQL | borde | HTTP 201, pedido ID 6 guardado sin truncamiento abrupto ni error de BD | **PASA** |
| **P-18** | Lab 3 Seg. | `cliente="O'Connor"` (con comilla simple) | `POST pedidos.php` | Guarda literalmente `"O'Connor"` mediante prepared statement sin inyección SQL | seguridad | HTTP 201, pedido ID 7 guardado correctamente | **PASA** |
| **P-19** | RNF-07, Día 13 | Sin cookie de sesión | `GET pedidos.php`, `GET panel.php`, `GET ventas.php`, `GET respaldo.php` | HTTP 401 JSON en los 4 endpoints privados | seguridad | Los 4 devolvieron HTTP 401: `{"error":"Hay que iniciar sesión para acceder a este recurso"}` | **PASA** |
| **P-20** | RNF-07, Día 13 | `usuario="dueno"`, `clave="incorrecta"` | `POST login.php` | HTTP 401 con mensaje genérico único (no revela si existe el usuario) | error | HTTP 401: `{"error":"Usuario o contraseña incorrectos"}` | **PASA** |
| **P-21** | RNF-07, Día 13 | `usuario="dueno"`, `clave="ferreteria-katerey"` | `POST login.php` | HTTP 200 y creación de sesión PHP (`PHPSESSID`) | normal | HTTP 200: `{"ok":true,"mensaje":"Inicio de sesión exitoso","usuario":{"id":2,"login":"dueno",...}}` | **PASA** |
| **P-22** | RF-07, RF-10, HU-03 | Sesión activa, `fecha=hoy` | `GET panel.php?fecha=hoy` | HTTP 200 con métricas del día (`pedidos_hoy`, `total_dia`, `por_entregar`, `saldo_por_cobrar`, `ventas_hoy`) y lista ordenada | normal | HTTP 200, métricas completas (`pedidos_hoy: 5`, `total_dia: 1906`, etc.) y lista de pedidos | **PASA** |
| **P-23** | RF-07 | Sesión activa, `?cliente=Carlos` | `GET panel.php?cliente=Carlos` y `GET pedidos.php?cliente=Carlos` | HTTP 200 devolviendo coincidencias del cliente | normal | HTTP 200 en ambos endpoints tras separar `:cli1` y `:cli2` | **PASA** |
| **P-24** | RF-07, RF-10 | Sesión activa, `?fecha=no-es-fecha` | `GET panel.php?fecha=no-es-fecha` | HTTP 400 rechazando formato de fecha inválido | error | HTTP 400: `{"error":"La fecha de filtro debe tener formato válido (AAAA-MM-DD)"}` | **PASA** |
| **P-25** | RF-08, HU-04 | Sesión activa, pedido ID `1` pendiente | `POST pedidos.php?accion=entregar&id=1` | HTTP 200, marca `entregado = TRUE` y registra `fecha_despacho = NOW()` | normal | HTTP 200: `{"ok":true,"mensaje":"Pedido marcado como entregado y saldo cancelado"}` | **PASA** |
| **P-26** | RF-08 | Sesión activa, pedido ID `1` ya entregado | `POST pedidos.php?accion=entregar&id=1` | HTTP 404 evitando doble entrega | borde | HTTP 404: `{"error":"El pedido no existe o ya fue marcado como entregado"}` | **PASA** |
| **P-27** | RF-09, HU-06 | Sesión activa | `GET respaldo.php` + importación en `mysql` | HTTP 200 descarga `.sql` válido (9762 bytes) y restaura sin errores en MySQL (`EXIT=0`) | normal | HTTP 200 (9762 bytes), restauración en MariaDB exitosa con código de salida `0` | **PASA** |
| **P-28** | RNF-07, Día 13 | Sesión activa | `POST login.php?accion=logout` y luego `GET panel.php` | Cierra sesión y la siguiente consulta al panel devuelve HTTP 401 | normal | Logout HTTP 200 y consulta posterior a `panel.php` devolvió HTTP 401 | **PASA** |
| **P-29** | RF-11 | Sesión activa, búsqueda por rango de fechas (`fecha_desde` a `fecha_hasta`) | Filtrar historial de entregas completadas por rango en el panel | El panel permite consultar un intervalo de dos fechas para arqueo | normal | El panel actual (`panel.html` / `panel.php`) solo filtra por un día puntual (`?fecha=`), no por rango | **FALLA** |
| **P-30** | RNF-02 | Conteo de campos obligatorios (`required`) en `index.html` | Revisión del formulario `#formulario-pedido` | Máximo 5 campos con `required` | normal | 5 campos obligatorios (`nombre`, `telefono`, `fecha`, `adelanto`, `terminos`); `email` y `notas` opcionales | **PASA** |
| **P-31** | RNF-01, RNF-03, RNF-04, RNF-05 | Operación táctil en móvil a `360 px` y cronometraje en mostrador | Prueba manual con navegador móvil y cronómetro | Sin scroll horizontal, botones `>= 44 px`, búsqueda `< 2 s`, registro `<= 45 s` | normal | Pendiente de cronometraje presencial y captura en emulador 360 px en aula | **PENDIENTE** |

---

## 2. Fallas detectadas y acciones documentadas

1. **Falla detectada en ejecución inicial y corregida (`P-03`, `P-04`, `P-06`, `P-23`):**  
   - **Qué ocurrió:** Durante la primera corrida en vivo contra MariaDB, `GET productos.php?q=producto_inexistente_xyz` y `GET productos.php?q=cemento'` lanzaron `Fatal error: Uncaught PDOException: SQLSTATE[HY093]: Invalid parameter number`.  
   - **Causa raíz:** En [conexion.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/conexion.php) se desactivó la emulación (`PDO::ATTR_EMULATE_PREPARES => false`), por lo que MySQL nativo no permite repetir el mismo marcador nominal (`:busq` o `:cli`) múltiples veces en una misma consulta SQL.  
   - **Solución:** Se renombraron los marcadores a `:busq1`, `:busq2`, `:busq3` en [productos.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/productos.php) y `:cli1`, `:cli2` en [pedidos.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/pedidos.php) y [panel.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/panel.php). Tras re-ejecutar las pruebas, todos los casos pasaron.
2. **Falla abierta documentada (`P-29` · RF-11, prioridad baja):**  
   - **Qué ocurrió:** [panel.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/panel.php) y [panel.html](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/panel.html) filtran pedidos y ventas por una única fecha (`fecha`), pero aún no implementan el filtro por rango de fechas (`fecha_desde` – `fecha_hasta`) indicado en `RF-11` (prioridad baja).  
   - **Plan:** Se agregará soporte de intervalo de fechas para arqueo semanal en la fase de cierre.

---

## 3. Cuestionario de repaso (Día 14 — Pruebas y calidad)

1. **¿De dónde salen las pruebas?**  
   Salen directamente de los requerimientos funcionales/no funcionales del Día 9 ([requerimientos.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/requerimientos.md)) y de los criterios de aceptación del Día 10 ([historias_usuario.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/historias_usuario.md)). Cada caso verifica objetivamente algo especificado antes de programar.
2. **¿Qué tiene un caso de prueba bien escrito?**  
   Tiene un identificador, una **entrada** concreta, una **acción** exacta, un **resultado esperado** verificable sin ambigüedad (PASA o FALLA), un **tipo** (`normal`, `error`, `borde`, `vacío`, `seguridad`) y la evidencia del resultado real obtenido al ejecutarlo.
3. **¿Por qué se escribe al menos un caso de error o de borde por cada caso normal?**  
   Porque el software rara vez falla con entradas ideales; los errores reales aparecen en los límites, campos vacíos, fechas pasadas, cantidades cero o montos que superan el stock o el total.
4. **¿Qué es una prueba de caja negra?**  
   Es verificar el comportamiento del sistema observando únicamente sus entradas y salidas (peticiones HTTP, formularios, respuestas JSON y mensajes en pantalla) sin depender de su implementación interna.
5. **¿Cómo se prueba la protección contra la inyección de SQL sin mirar el código?**  
   Enviando cargas como `?categoria=1 OR 1=1` o comillas simples (`O'Connor`, `cemento'`) en parámetros de búsqueda y formularios: si el sistema está protegido con *prepared statements*, no arroja errores SQL ni devuelve registros ajenos (`1 OR 1=1` devuelve `[]` y `O'Connor` se guarda literal como texto).
6. **¿Qué indica una matriz en la que todo pasa?**  
   Suele indicar que faltan casos de borde, entradas inválidas o pruebas reales ejecutadas, o que no se probaron condiciones negativas. Documentar fallas reales encontradas (como el error `HY093` o `RF-11` pendiente) demuestra que la matriz sí se ejecutó.
7. **Caso de borde propio de Ferretería KateRey:**  
   Intentar registrar una venta directa de mostrador de `9999` bolsas de cemento cuando solo quedan `6` en almacén (`P-09`), o registrar un pedido con adelanto de `Bs 0` (`P-14`) o superior al valor total del material (`P-15`).
