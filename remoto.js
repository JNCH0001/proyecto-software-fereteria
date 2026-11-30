// ── remoto.js ─────────────────────────────────────────────────────────────
// Conexión del frontend al backend propio (productos.php) - Día 13
// Implementa los 3 estados: cargando, con datos y error (+ botón reintentar)

const URL_PRODUCTOS = "productos.php";
const btnCargarRemoto = document.querySelector("#cargar-remoto");
const estadoCatalogo = document.querySelector("#estado-catalogo");
const contenedorProductos = document.querySelector("#lista-productos");

// ── 1. GESTIÓN DE LOS TRES ESTADOS DE PANTALLA ──────────────────────────────
function mostrarEstadoCargando(mensaje = "Conectando con la base de datos de Ferretería KateRey...") {
  if (estadoCatalogo) {
    estadoCatalogo.innerHTML = `
      <div class="estado-alerta estado-cargando">
        <span class="icono-spinner">⏳</span>
        <span>${mensaje}</span>
      </div>
    `;
    estadoCatalogo.hidden = false;
  }
}

function mostrarEstadoError(mensaje, callbackReintentar) {
  if (estadoCatalogo) {
    estadoCatalogo.innerHTML = "";
    const alerta = document.createElement("div");
    alerta.className = "estado-alerta estado-error";

    const texto = document.createElement("p");
    texto.innerHTML = `<strong>⚠️ Estado del servidor:</strong> ${mensaje}`;
    alerta.appendChild(texto);

    if (typeof callbackReintentar === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-reintentar";
      btn.textContent = "🔄 Reintentar conexión";
      btn.addEventListener("click", callbackReintentar);
      alerta.appendChild(btn);
    }

    estadoCatalogo.appendChild(alerta);
    estadoCatalogo.hidden = false;
  }
}

function mostrarEstadoVacio(mensaje = "No hay productos para mostrar en este momento.") {
  if (estadoCatalogo) {
    estadoCatalogo.innerHTML = `
      <div class="estado-alerta estado-vacio">
        <span>ℹ️ ${mensaje}</span>
      </div>
    `;
    estadoCatalogo.hidden = false;
  }
}

function ocultarEstadoCatalogo() {
  if (estadoCatalogo) {
    estadoCatalogo.innerHTML = "";
    estadoCatalogo.hidden = true;
  }
}

// ── 2. FUNCIÓN DE CARGA CON fetch AL ENDPOINT (Día 13) ───────────────────────
async function cargarProductosDesdeBackend(url = URL_PRODUCTOS) {
  mostrarEstadoCargando("Consultando existencias de materiales en MySQL...");

  try {
    const respuesta = await fetch(url);

    // fetch no lanza error con 404 o 500; se revisa .ok a mano (Sección 3 de la guía)
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió con código HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    // Normalizar si viene como array plano o como { productos: [...] }
    const listaRecibida = Array.isArray(datos) ? datos : (datos.productos || []);

    if (listaRecibida.length === 0) {
      mostrarEstadoVacio("No hay productos registrados en la base de datos.");
      return;
    }

    // Actualizamos el array global 'productos' de datos.js
    if (typeof productos !== "undefined" && Array.isArray(productos)) {
      listaRecibida.forEach(remoto => {
        const idx = productos.findIndex(p => p.id === remoto.id);
        if (idx !== -1) {
          productos[idx] = { ...productos[idx], ...remoto };
        } else {
          productos.push(remoto);
        }
      });
    }

    // Renderizar mediante el pipeline original de eventos.js / render.js
    if (typeof actualizar === "function") {
      actualizar();
    } else if (typeof render === "function") {
      render(productos);
    }

    if (typeof activarBotonesAgregar === "function") {
      activarBotonesAgregar();
    }

    if (typeof mostrarNotificacion === "function") {
      mostrarNotificacion(`${listaRecibida.length} materiales cargados desde la base de datos`, "exito");
    }

    ocultarEstadoCatalogo();
    console.log("Materiales cargados desde backend propio con éxito:", listaRecibida.length);

  } catch (error) {
    console.error("Detalle técnico del fallo al cargar catálogo:", error);
    mostrarEstadoError(
      "No se pudo conectar a la base de datos. Verifica que el servicio <strong>MySQL</strong> esté iniciado (Start) en el panel de XAMPP.",
      () => cargarProductosDesdeBackend(url)
    );
  }
}

// ── 3. EVENTOS DE INICIALIZACIÓN ────────────────────────────────────────────
if (btnCargarRemoto) {
  btnCargarRemoto.addEventListener("click", () => cargarProductosDesdeBackend());
}

// Carga automática inicial desde la base de datos
document.addEventListener("DOMContentLoaded", () => {
  cargarProductosDesdeBackend();
});
