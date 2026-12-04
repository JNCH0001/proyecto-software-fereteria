// ── remoto.js ─────────────────────────────────────────────────────────────
// Conexión del frontend al backend propio (productos.php) - Día 13 y Día 14
// Implementa los 3 estados: cargando, con datos y error (+ botón reintentar)
// y limpia las tarjetas para nunca mezclar datos ficticios si MySQL falla o está vacío.

const URL_PRODUCTOS = "productos.php";
const btnCargarRemoto = document.querySelector("#cargar-remoto");
const estadoCatalogo = document.querySelector("#estado-catalogo");
const contenedorProductos = document.querySelector("#lista-productos");
const textoResultadoCatalogo = document.querySelector("#resultado");

window.catalogoRemotoDisponible = false;

function limpiarCatalogoRenderizado() {
  if (contenedorProductos) {
    contenedorProductos.innerHTML = "";
  }
  if (textoResultadoCatalogo) {
    textoResultadoCatalogo.textContent = "";
  }
}

// ── 1. GESTIÓN DE LOS TRES ESTADOS DE PANTALLA ──────────────────────────────
function mostrarEstadoCargando(mensaje = "Conectando con la base de datos de Ferretería KateRey...") {
  limpiarCatalogoRenderizado();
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
  window.catalogoRemotoDisponible = false;
  limpiarCatalogoRenderizado();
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
  limpiarCatalogoRenderizado();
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

// ── 2. FUNCIÓN DE CARGA CON fetch AL ENDPOINT ───────────────────────────────
async function cargarProductosDesdeBackend(url = URL_PRODUCTOS) {
  mostrarEstadoCargando("Consultando existencias de materiales en MySQL...");

  try {
    const respuesta = await fetch(url);

    // fetch no rechaza en HTTP 404/500; verificar respuesta.ok manualmente
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió con código HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    const listaRecibida = Array.isArray(datos) ? datos : (datos.productos || []);

    if (typeof productos !== "undefined" && Array.isArray(productos)) {
      productos.length = 0;
      productos.push(...listaRecibida);
    }

    if (listaRecibida.length === 0) {
      window.catalogoRemotoDisponible = true;
      mostrarEstadoVacio("No hay productos registrados en la base de datos.");
      return;
    }

    window.catalogoRemotoDisponible = true;

    if (typeof actualizar === "function") {
      actualizar();
    } else if (typeof render === "function") {
      render(productos);
    }

    if (typeof activarBotonesAgregar === "function") {
      activarBotonesAgregar();
    }

    if (typeof mostrarNotificacion === "function") {
      mostrarNotificacion(`${listaRecibida.length} materiales cargados desde MySQL`, "exito");
    }

    ocultarEstadoCatalogo();
  } catch (error) {
    console.error("Detalle técnico del fallo al cargar catálogo:", error);
    mostrarEstadoError(
      "No se pudo conectar a la base de datos. Verifica que Apache y <strong>MySQL</strong> estén iniciados en XAMPP.",
      () => cargarProductosDesdeBackend(url)
    );
  }
}

// ── 3. EVENTOS DE INICIALIZACIÓN ────────────────────────────────────────────
if (btnCargarRemoto) {
  btnCargarRemoto.addEventListener("click", () => cargarProductosDesdeBackend());
}

document.addEventListener("DOMContentLoaded", () => {
  cargarProductosDesdeBackend();
});
