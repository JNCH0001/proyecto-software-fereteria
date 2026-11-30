# Guía de Estudio N.° 13: La página se conecta al backend
## Respuestas y Resolución de Retos Adaptados al Proyecto Integrador

**Universidad Mayor de San Andrés**  
**Programa Académico Desconcentrado "Técnico Superior en Informática" · Sede Colquencha**  
**Asignatura:** Proyecto de Software · Día 13  
**Docente:** MSc Victor Hugo Huanca Ibarra  
**Estudiante:** Jhamil Najum Chino Huarachi  
**Proyecto:** Sistema de Gestión de Inventario y Pedidos Anticipados - Ferretería KateRey  
**Ubicación comercial:** Av. Panamericana, Zona San Roque (Distrito 7, El Alto)  

---

## Primera Parte. Cuestionario de Repaso del Día 13

### 1. ¿Por qué con un servidor la petición puede fallar y con `datos.json` no?
**Respuesta:**  
Porque un archivo como `datos.json` es un recurso estático local que se lee directamente del sistema de archivos; si el archivo existe en la ruta, la lectura siempre se completa sin intermediarios.  
En cambio, con un servidor (`productos.php` o `pedidos.php`), la petición depende de una cadena de componentes vivos que pueden fallar independientemente:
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
| **1. Cargando (*Loading*)** | Un indicador visual claro de espera mientras los datos viajan. | Alerta ámbar con icono animado: *"Consultando catálogo de Ferretería KateRey..."* |
| **2. Cargó bien (*Success / Con datos*)** | La información procesada y estructurada en pantalla. | Las tarjetas de materiales con precios formateados en bolivianos (`Bs ${precio.toFixed(2)}`) y stock disponible, o la tabla de pedidos. |
| **3. Algo falló (*Error*)** | Un mensaje comprensible que orienta al usuario y ofrece una salida. | Alerta roja indicando: *"No se pudo cargar el catálogo. Verifica que Apache y MySQL estén encendidos en XAMPP"* junto con el botón interactivo **"🔄 Reintentar"**. |

*Nota de ingeniería:* Existe además el **caso vacío** (cuando el array llega con `length === 0`), el cual no es un error de sistema sino un estado válido de negocio ("No hay pedidos pendientes para entrega hoy").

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
1. `productos.php` y `pedidos.php` intentan instanciar el objeto PDO en `conexion.php`.
2. Al no estar activo el puerto 3306, se dispara una excepción `PDOException`, la cual es capturada por el bloque `catch` de `conexion.php`, devolviendo un código `HTTP 500` con JSON `{"error": "No se pudo conectar a la base de datos..."}`.
3. En el frontend (`app.js`), `fetch()` recibe la respuesta, pero la validación `if (!respuesta.ok)` detecta que el estado es 500 y lanza una excepción.
4. El bloque `catch` de JavaScript se activa:
   - Registra en la consola del navegador (`F12`): `Fallo al cargar: Error: El servidor respondió con código HTTP 500`.
   - Oculta el mensaje de carga y despliega en la interfaz una caja de alerta roja destacada:
     > *"No se pudo cargar el catálogo. Verifica que Apache y MySQL estén encendidos en XAMPP."*
   - Renderiza inmediatamente el botón interactivo **"🔄 Reintentar"**.
5. La página **nunca queda en blanco**. Al volver a iniciar MySQL en XAMPP y presionar el botón "Reintentar" sin recargar el navegador, el sistema recupera la conexión y muestra instantáneamente el catálogo de materiales y la lista de pedidos.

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
- [x] Llamadas `fetch` apuntando a `productos.php` y `pedidos.php`
- [x] Servido y accesible vía Apache en: `http://localhost/Jhamil_Chino/`
- [x] Catálogo y pedidos poblados con datos normalizados de `ferreteria_katerey`
- [x] Manejo robusto de los tres estados (cargando, éxito, error y caso vacío)

---

### Nivel Extra - El Botón de Reintentar

Se implementó dinámicamente en `app.js` dentro de la función `mostrarError()`:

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
    const btnReintentar = document.createElement("button");
    btnReintentar.type = "button";
    btnReintentar.className = "btn-reintentar";
    btnReintentar.textContent = "🔄 Reintentar";
    btnReintentar.addEventListener("click", () => {
      callbackReintentar();
    });
    caja.appendChild(btnReintentar);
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

## Tercera Parte. Guía de Ejecución y Pruebas del Proyecto

### Pasos para levantar el sistema en tu computadora:

1. **Abrir XAMPP Control Panel:**
   - Iniciar **Apache** (botón *Start*).
   - Iniciar **MySQL** (botón *Start*).

2. **Cargar la Base de Datos:**
   - Abre tu navegador en `http://localhost/phpmyadmin/`.
   - Haz clic en la pestaña **Importar** (o pestaña **SQL**).
   - Selecciona el archivo `C:\xampp\htdocs\Jhamil_Chino\esquema.sql` (o cópialo y pégalo) y presiona **Continuar**.
   - Esto creará la base de datos `ferreteria_katerey` con sus tablas normalizadas (`categorias`, `proveedores`, `productos`, `pedidos`) y sus datos iniciales.

3. **Abrir el Sistema Web:**
   - Ingresa en el navegador a:  
     `http://localhost/Jhamil_Chino/`
   - Podrás registrar nuevos pedidos con cálculo en vivo de saldo, despachar pedidos de hoy y consultar existencias en almacén.
