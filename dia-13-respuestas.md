# Guía de Estudio N.° 13: La página se conecta al backend
## Documento Oficial de Respuestas, Retos y Verificación de Criterios

**Universidad Mayor de San Andrés**  
**Programa Académico Desconcentrado "Técnico Superior en Informática" · Sede Colquencha**  
**Asignatura:** Proyecto de Software · Día 13  
**Docente:** MSc Victor Hugo Huanca Ibarra  
**Estudiante:** Jhamil Najum Chino Huarachi  
**Proyecto:** Sistema de Gestión de Inventario y Pedidos Anticipados - Ferretería KateRey  
**Ubicación comercial:** Av. Panamericana, Zona San Roque (Distrito 7, El Alto)  

---

## Primera Parte. Cuestionario de Repaso Completo (11 Preguntas de la Guía Oficial)

### 1. ¿Por qué con un servidor la petición puede fallar y con `datos.json` no?
**Respuesta:**  
Porque un archivo como `datos.json` es un recurso estático local que se lee directamente del sistema de archivos; si el archivo existe en la ruta, la lectura siempre se completa sin intermediarios.  
En cambio, con un servidor (`productos.php`, `pedidos.php` o `panel.php`), la petición depende de una cadena de componentes vivos que pueden fallar independientemente:
1. El servidor web Apache puede estar detenido o sobrecargado.
2. El motor de base de datos MySQL puede estar apagado o rechazar la autenticación.
3. El script PHP puede arrojar una excepción por un error en la consulta SQL o de sintaxis.
4. El enlace de red entre el cliente (navegador del celular en mostrador) y el servidor puede cortarse o experimentar latencia excesiva.  
Por esta razón, la arquitectura cliente-servidor obliga a anticipar y gestionar el fallo mediante bloques `try/catch` y verificación de respuestas HTTP.

---

### 2. ¿Cuáles son los tres estados de una pantalla que carga datos?
**Respuesta:**  
Toda interfaz profesional que consume datos asíncronos debe contemplar:

| Estado | Qué ve el dependiente / cliente | Implementación en Ferretería KateRey |
|---|---|---|
| **1. Cargando (*Loading*)** | Un aviso visual mientras llegan los datos. | Alerta ámbar con icono animado: *"Consultando catálogo de Ferretería KateRey..."* |
| **2. Cargó bien (*Success / Con datos*)** | Los datos procesados y estructurados. | Las tarjetas de materiales con precios formateados en bolivianos (`Bs ${precio.toFixed(2)}`) y stock disponible, o la tabla de pedidos. |
| **3. Algo falló (*Error*)** | Un mensaje claro y una forma de volver a intentar. | Alerta roja indicando: *"No se pudo cargar el catálogo. Verifica que Apache y MySQL estén encendidos en XAMPP"* junto con el botón interactivo **"🔄 Reintentar"**. |

*Nota de ingeniería:* El **caso vacío** (cuando el array llega con `length === 0`) no es un error de sistema sino un estado válido de negocio ("No hay pedidos pendientes para entrega hoy").

---

### 3. ¿Qué hace `fetch` cuando el servidor responde con un error 500, y cómo se detecta?
**Respuesta:**  
La función `fetch()` de JavaScript **no rechaza la promesa ni entra al bloque `catch`** ante errores HTTP como 404 (No encontrado) o 500 (Error interno del servidor). Para `fetch`, la comunicación con el servidor fue exitosa porque recibió una respuesta HTTP válida.  
Si no se controla manualmente, el flujo continúa hasta `await respuesta.json()`, donde falla abruptamente con un error confuso (`SyntaxError: Unexpected token '<'...`) debido a que el servidor devolvió una página HTML de error de PHP o texto plano en vez de JSON.  
**Cómo se detecta:** Se debe evaluar explícitamente la propiedad booleana `respuesta.ok` antes de parsear los datos:
```javascript
const respuesta = await fetch(URL_PRODUCTOS);
if (!respuesta.ok) {
  throw new Error(`El servidor respondió con código HTTP ${respuesta.status}`);
}
const productos = await respuesta.json();
```

---

### 4. ¿Por qué el array vacío se trata aparte, si no es un error?
**Respuesta:**  
Porque técnicamente la consulta SQL se ejecutó a la perfección y el servidor respondió con código HTTP 200 y `[]`. No hubo fallo técnico.  
Sin embargo, desde la perspectiva de la experiencia de usuario (UX) en el mostrador:
- Si no se trata aparte, el contenedor o la tabla queda completamente en blanco, dando la falsa impresión de que la aplicación se congeló, se rompió o la pantalla está averiada.
- Tratarlo aparte permite renderizar un mensaje explícito de negocio, por ejemplo: *"No hay pedidos pendientes para entrega hoy"* o *"No se encontraron materiales que coincidan con la búsqueda"*, brindando certeza operativa al usuario.

---

### 5. ¿Por qué el detalle del error va a la consola y no al usuario?
**Respuesta:**  
Por dos razones fundamentales de ingeniería y seguridad de software:
1. **Seguridad informática (evitar fuga de información):** El detalle técnico del error suele contener nombres de tablas, estructura de columnas, rutas de archivos del servidor (`C:\xampp\htdocs\...`) o nombres de usuarios de la base de datos (`root@localhost`). Mostrar esto en pantalla expone vectores de ataque para inyecciones o vulnerabilidades.
2. **Usabilidad:** Al dependiente de mostrador o al cliente no le sirve ver un mensaje como `PDOException: SQLSTATE[HY000] [2002] Connection refused`. Ese mensaje genera confusión y alarma. Al usuario se le entrega una indicación en lenguaje natural y una acción correctiva (*"Verifica tu conexión e intenta de nuevo"*), mientras que el registro técnico va a `console.error()` para el desarrollador.

---

### 6. ¿Por qué la página no funciona si se abre con doble clic?
**Respuesta:**  
Al abrir un archivo con doble clic, el navegador lo carga bajo el protocolo `file:///` (`file:///C:/Users/.../index.html`).  
Desde este protocolo:
1. El navegador aplica políticas estrictas de seguridad (CORS / Same-Origin Policy) que impiden a JavaScript realizar peticiones `fetch()` a scripts externos o archivos locales.
2. Un archivo `.php` requiere obligatoriamente de un servidor web (Apache) con el intérprete de PHP configurado para ejecutarse. Bajo `file://`, el navegador no puede interpretar PHP; si se intentara leer `productos.php`, el navegador descargaría el código fuente PHP o devolvería un error de acceso.  
Por ello, la aplicación debe servirse bajo el protocolo HTTP mediante Apache en: `http://localhost/Jhamil_Chino/`.

---

### 7. ¿Qué pasa en tu página cuando apagas MySQL? Descríbelo.
**Respuesta:**  
Al detener el servicio de MySQL desde el panel de XAMPP y recargar `http://localhost/Jhamil_Chino/`:
1. `productos.php` intenta instanciar el objeto PDO en `conexion.php`.
2. Al no estar activo el puerto 3306, se dispara una excepción `PDOException`, la cual es capturada por el bloque `catch` de `conexion.php`, devolviendo un código `HTTP 500` con JSON `{"error": "No se pudo conectar a la base de datos..."}`.
3. En el frontend (`app.js`), `fetch()` recibe la respuesta, pero la validación `if (!respuesta.ok)` detecta que el estado es 500 y lanza una excepción.
4. El bloque `catch` de JavaScript se activa:
   - Registra en la consola del navegador (`F12`): `Fallo al cargar: Error: El servidor respondió con código HTTP 500`.
   - Oculta el mensaje de carga y despliega en la interfaz una caja de alerta roja destacada:
     > *"No se pudo cargar el catálogo. Verifica que Apache y MySQL estén encendidos en XAMPP."*
   - Renderiza inmediatamente el botón interactivo **"🔄 Reintentar"**.
5. La página **nunca queda en blanco**. Al volver a iniciar MySQL en XAMPP y presionar el botón "Reintentar" sin recargar el navegador, el sistema recupera la conexión y muestra instantáneamente el catálogo de materiales y la lista de pedidos.

---

### 8. ¿Por qué la base guarda el hash de la contraseña y no la contraseña?
**Respuesta:**  
Porque si la base de datos se viera comprometida (por un volcado no autorizado, una inyección SQL o una copia física indebida), almacenar contraseñas en texto plano permitiría a cualquier atacante leer y utilizar de inmediato las credenciales de todos los usuarios.  
Un **hash** generado con algoritmos criptográficos robustos (como bcrypt mediante `password_hash()`) es una función **unidireccional e irreversible**: no existe operación matemática que permita reconstruir la contraseña original a partir del hash.  
Al iniciar sesión, la función `password_verify($clave_ingresada, $clave_hash)` calcula el hash de lo que escribió el usuario y lo compara matemáticamente con el resumen almacenado, validando la identidad sin necesidad de que el sistema conozca ni almacene jamás la contraseña en claro.

---

### 9. ¿Qué es la sesión, y qué viaja en cada petición después de entrar?
**Respuesta:**  
El protocolo HTTP es un protocolo sin estado (*stateless*): no retiene memoria de peticiones anteriores y trata cada solicitud como si viniera de un cliente totalmente nuevo.  
La **sesión** es el mecanismo del servidor que permite conservar el estado de autenticación a lo largo de múltiples peticiones:
1. Al invocar `session_start()` en el servidor, PHP genera un identificador aleatorio, largo e infalsificable denominado *Session ID* (almacenado en la cookie `PHPSESSID` en el navegador del cliente).
2. En cada petición subsecuente, **la contraseña no vuelve a enviarse jamás; únicamente viaja esa cookie con el identificador de sesión**.
3. El servidor recibe la cookie, busca en su memoria o disco el arreglo superglobal `$_SESSION` asociado a ese identificador y comprueba si existe `$_SESSION['usuario_id']`. Si existe, reconoce al usuario como autenticado.

---

### 10. ¿Por qué esconder el enlace al panel no protege los datos de los clientes?
**Respuesta:**  
Porque ocultar un enlace en el HTML mediante CSS (`display: none` o quitando la etiqueta `<a>`) es una medida cosmética en el cliente (*seguridad por oscuridad*), la cual no ofrece ninguna barrera real:
- Cualquier usuario puede abrir las herramientas de desarrollador (`F12`), inspeccionar el código o simplemente escribir la URL directa en el navegador: `http://localhost/Jhamil_Chino/pedidos.php` o `panel.php`.
- Si el backend no exigiera autenticación, devolvería los nombres, números de celular y saldos de todos los clientes a cualquiera que consulte el endpoint.  
**La verdadera protección reside en el servidor**: en `pedidos.php` y `panel.php` se incluye la función `exigir_login()`. Si alguien consulta el archivo sin una sesión activa, el servidor corta la ejecución inmediatamente y responde con un código de error `HTTP 401 (No autorizado)`, protegiendo la información independientemente de lo que se vea en el HTML.

---

### 11. El total del panel se calcula con el precio de hoy. ¿Qué pasa si mañana sube el precio de un producto? ¿Qué habría que guardar en el pedido para evitarlo?
**Respuesta:**  
Si el total del pedido se calculara al vuelo mediante `pe.cantidad * pr.precio` usando el precio actual de la tabla `productos`:
- Si mañana la bolsa de cemento sube de Bs 52 a Bs 55, todos los pedidos registrados en días anteriores sufrirían una alteración retrospectiva e indebida en su total y en su saldo restante.
- Esto generaría graves distorsiones contables, reclamos de clientes en mostrador al cobrarles un saldo diferente al convenido y falsificación involuntaria del historial de ventas.  
**Para evitarlo:** En la tabla `pedidos` **se debe guardar obligatoriamente una columna `precio_unitario` (y/o la columna `total`) al momento exacto en que se realiza el encargo**.  
De este modo, aunque el catálogo de la ferretería actualice sus precios en el futuro, los pedidos históricos mantienen su precio contractual inalterable.

---

## Segunda Parte. Retos del Día 13 Resueltos

### Nivel Base - ¿Qué estado es?

| Situación | Qué debe ver el dependiente / cliente | Estado técnico correspondiente |
|---|---|---|
| **1. El servidor tarda dos segundos en responder.** | Un aviso visible de carga: *"⏳ Consultando catálogo de Ferretería KateRey..."* sin pantalla congelada. | **Cargando** (*Loading*) |
| **2. MySQL está apagado.** | Un mensaje claro de error indicando que no se pudo conectar y el botón *"🔄 Reintentar"*. | **Error** (*Failure*) |
| **3. La consulta funciona pero no hay productos del filtro.** | Mensaje informativo: *"ℹ️ No se encontraron materiales que coincidan con la búsqueda."* | **Con datos (Caso vacío)** |
| **4. El servidor responde con un error 500.** | Mensaje comprensible de servidor no disponible con opción de reintentar. | **Error** (*HTTP status no ok*) |
| **5. Todo funciona y hay 20 productos.** | Las tarjetas completas de materiales con nombre, foto, categoría, precio en Bs y botón para encargo. | **Con datos / Éxito** (*Success*) |

**Pregunta reflexiva:** *¿Cuáles de estos cinco maneja una página que **solo** escribió el caso exitoso?*  
**Respuesta:** Solo maneja el **caso 5**. En los casos 1, 2, 3 y 4, una página ingenua muestra una pantalla blanca rota o se queda indefinidamente pegada sin dar ninguna explicación al usuario.

---

### Nivel Medio - Tu Proyecto Completo en Apache

- [x] Proyecto copiado dentro de `C:\xampp\htdocs\Jhamil_Chino\`
- [x] Llamadas `fetch` apuntando a `productos.php`, `pedidos.php`, `login.php` y `panel.php`
- [x] Servido y accesible vía Apache en: `http://localhost/Jhamil_Chino/`
- [x] Catálogo y pedidos poblados con datos normalizados de `ferreteria_katerey`
- [x] Manejo robusto de los tres estados (cargando, éxito, error y caso vacío)

---

### Nivel Extra - El Botón de Reintentar

Se implementó dinámicamente en `app.js` y `panel.js` dentro de la función `mostrarError()`:

```javascript
function mostrarError(contenedorEstado, mensaje, callbackReintentar) {
  if (!contenedorEstado) return;
  contenedorEstado.innerHTML = "";

  const caja = document.createElement("div");
  caja.className = "estado-alerta estado-error";

  const texto = document.createElement("span");
  texto.textContent = mensaje;
  caja.appendChild(texto);

  if (typeof callbackReintentar === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-reintentar";
    btn.textContent = "🔄 Reintentar";
    btn.addEventListener("click", callbackReintentar);
    caja.appendChild(btn);
  }

  contenedorEstado.appendChild(caja);
  contenedorEstado.hidden = false;
}
```

#### Respuesta a la pregunta clave del Nivel Extra:
> **¿Por qué la carga estaba escrita como una función `cargarProductos()` desde el principio, y no como código suelto que corre una sola vez?**

**Respuesta:**  
Porque encapsular la lógica dentro de una función reutilizable desacopla la **definición** de la operación de su **momento de invocación**.  
Si el código estuviese escrito de forma lineal suelta en el script, se ejecutaría una sola vez al cargar la página y quedaría inaccesible; para volver a intentar una carga fallida, el usuario no tendría otra opción que recargar toda la página web (perdiendo datos de formularios u otros estados).  
Al haber diseñado `cargarProductos()` como una función pura que acepta parámetros de filtro y gestiona sus propios estados:
1. Se puede invocar al inicio en `DOMContentLoaded`.
2. Se puede invocar reactivamente cuando el usuario escribe en el buscador o cambia de categoría.
3. Se puede pasar como parámetro *callback* al botón **"🔄 Reintentar"** ante un error de red o de base de datos.  
Esta decisión de arquitectura inicial permite que agregar la funcionalidad de recuperación ante fallos requiera apenas unas líneas de código sin reescribir la lógica de consulta.

---

## Tercera Parte. Lista de Verificación Final (Checklist de la Guía)

Antes de dar por terminada la sección, revisa:
- [x] **La página carga datos de tu base, abierta desde Apache:** Operable en `http://localhost/Jhamil_Chino/index.html`.
- [x] **Con MySQL apagado se ve un mensaje claro:** Despliega alerta roja explicativa con botón de reintentar.
- [x] **Sin datos se ve un mensaje de "no hay", no un error:** Mensajes explícitos para catálogo y pedidos.
- [x] **Los precios se ven como números formateados:** `Bs ${precio.toFixed(2)}`.
- [x] **Tu endpoint privado, abierto sin sesión, responde 401:** `pedidos.php` y `panel.php` devuelven HTTP 401 con `{"error": "Hay que iniciar sesión..."}`.
- [x] **Con el usuario de prueba se entra al panel, y «Cerrar sesión» vuelve a pedir la contraseña:** Probado con `jhamil / katerey2026` y `dueno / ferreteria-katerey`.
- [x] **En la tabla usuarios no hay ninguna contraseña escrita, solo hashes:** Hashes `bcrypt` generados con `password_hash()`.
