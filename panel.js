/* ══════════════════════════════════════════════════════════════════════════════
   Lógica del Panel del Dueño - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13
   Autor: Jhamil Najum Chino Huarachi

   Maneja:
   - Verificación de sesión (401 muestra formulario de login).
   - Consulta de métricas del día (KPIs).
   - Tres estados de pantalla: cargando, con datos y con error (+ botón reintentar).
   - Despacho de pedidos y cobro de saldos con delegación de eventos.
   ══════════════════════════════════════════════════════════════════════════════ */

const URL_LOGIN   = "login.php";
const URL_PANEL   = "panel.php";
const URL_PEDIDOS = "pedidos.php";

// ── Elementos del DOM ────────────────────────────────────────────────────────
const vistaLogin        = document.querySelector("#vista-login");
const vistaPanel        = document.querySelector("#vista-panel");
const formLogin         = document.querySelector("#form-login");
const inputUsuario      = document.querySelector("#usuario-login");
const inputClave        = document.querySelector("#clave-login");
const errorLogin        = document.querySelector("#error-login");

const spanUsuarioNombre = document.querySelector("#usuario-nombre");
const btnCerrarSesion   = document.querySelector("#btn-cerrar-sesion");

const kpiPedidos        = document.querySelector("#kpi-pedidos-hoy");
const kpiTotal          = document.querySelector("#kpi-total-dia");
const kpiPorEntregar    = document.querySelector("#kpi-por-entregar");
const kpiSaldoCobrar    = document.querySelector("#kpi-saldo-cobrar");

const fechaFiltro       = document.querySelector("#fecha-filtro");
const buscarCliente     = document.querySelector("#buscar-cliente-panel");
const totalPendientes   = document.querySelector("#total-pendientes-panel");
const estadoPanel       = document.querySelector("#estado-panel-pedidos");
const listaPedidos      = document.querySelector("#lista-pedidos-panel");

const hoyStr = new Date().toISOString().slice(0, 10);

// ── 1. GESTIÓN DE VISTAS (LOGIN / PANEL) ─────────────────────────────────────
function mostrarVistaLogin() {
  if (vistaLogin) vistaLogin.hidden = false;
  if (vistaPanel) vistaPanel.hidden = true;
  if (inputClave) inputClave.value = "";
  if (errorLogin) errorLogin.hidden = true;
}

function mostrarVistaPanel(usuario) {
  if (vistaLogin) vistaLogin.hidden = true;
  if (vistaPanel) vistaPanel.hidden = false;
  if (spanUsuarioNombre && usuario) {
    spanUsuarioNombre.textContent = usuario.nombre || usuario.login || "Dueño";
  }
}

// ── 2. ESTADOS DE PANTALLA ──────────────────────────────────────────────────
function mostrarCargando(mensaje = "Cargando datos del panel...") {
  if (!estadoPanel) return;
  estadoPanel.innerHTML = `
    <div class="estado-alerta estado-cargando">
      <span>⏳ ${mensaje}</span>
    </div>
  `;
  estadoPanel.hidden = false;
}

function mostrarError(mensaje, callbackReintentar) {
  if (!estadoPanel) return;
  estadoPanel.innerHTML = "";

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

  estadoPanel.appendChild(caja);
  estadoPanel.hidden = false;
}

function mostrarVacio(mensaje) {
  if (!estadoPanel) return;
  estadoPanel.innerHTML = `
    <div class="estado-alerta estado-vacio">
      <span>ℹ️ ${mensaje}</span>
    </div>
  `;
  estadoPanel.hidden = false;
}

function ocultarEstado() {
  if (estadoPanel) estadoPanel.hidden = true;
}

// ── 3. CARGA DE DATOS Y MÉTRICAS DEL PANEL ──────────────────────────────────
async function cargarPanel() {
  mostrarCargando("Consultando métricas y compromisos del negocio...");
  if (listaPedidos) listaPedidos.innerHTML = "";

  const fecha = fechaFiltro ? fechaFiltro.value : hoyStr;
  const cliente = buscarCliente ? buscarCliente.value.trim() : "";

  const params = new URLSearchParams();
  if (fecha) params.append("fecha", fecha);
  if (cliente) params.append("cliente", cliente);

  try {
    const respuesta = await fetch(`${URL_PANEL}?${params.toString()}`);

    // Si devuelve 401, la sesión expiró o no se inició
    if (respuesta.status === 401) {
      mostrarVistaLogin();
      return;
    }

    if (!respuesta.ok) {
      throw new Error(`El servidor respondió con código HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    // Actualizar tarjetas de métricas del día (Sección 11)
    if (datos.metricas) {
      if (kpiPedidos)     kpiPedidos.textContent     = datos.metricas.pedidos_hoy;
      if (kpiTotal)       kpiTotal.textContent       = `Bs ${datos.metricas.total_dia.toFixed(2)}`;
      if (kpiPorEntregar) kpiPorEntregar.textContent = datos.metricas.por_entregar;
      if (kpiSaldoCobrar) kpiSaldoCobrar.textContent = `Bs ${datos.metricas.saldo_por_cobrar.toFixed(2)}`;
    }

    // Renderizar lista de pedidos
    const pedidos = datos.pedidos || [];
    const pendientes = pedidos.filter((p) => !p.entregado).length;
    if (totalPendientes) totalPendientes.textContent = pendientes;

    if (pedidos.length === 0) {
      const msg = cliente
        ? `No hay pedidos para «${cliente}».`
        : "No hay pedidos pendientes para este día.";
      mostrarVacio(msg);
      return;
    }

    renderPedidosPanel(pedidos);
    ocultarEstado();

  } catch (error) {
    console.error("Error al cargar panel:", error);
    mostrarError(
      "No se pudieron cargar los datos del panel. Verifica la conexión con Apache y MySQL.",
      cargarPanel
    );
  }
}

function renderPedidosPanel(pedidos) {
  if (!listaPedidos) return;
  listaPedidos.innerHTML = "";

  pedidos.forEach((p) => {
    const item = document.createElement("li");
    item.className = "item-pedido-panel";

    const texto = document.createElement("span");
    texto.className = "pedido-texto-principal";
    texto.textContent = `${p.cantidad} × ${p.producto} · ${p.cliente}`;

    const infoDetalle = document.createElement("small");
    infoDetalle.className = "pedido-detalle-linea";
    infoDetalle.textContent = `📞 ${p.telefono} · Total: Bs ${p.total.toFixed(2)} | Adelanto: Bs ${p.adelanto.toFixed(2)} | Saldo: Bs ${p.saldo.toFixed(2)}`;

    const contenedorTexto = document.createElement("div");
    contenedorTexto.className = "pedido-caja-datos";
    contenedorTexto.appendChild(texto);
    contenedorTexto.appendChild(infoDetalle);
    item.appendChild(contenedorTexto);

    if (p.entregado) {
      const marca = document.createElement("span");
      marca.className = "entregado-badge";
      marca.textContent = "Entregado";
      item.appendChild(marca);
    } else {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "btn-marcar-entregado";
      boton.dataset.id = p.id;
      boton.textContent = "Entregado";
      item.appendChild(boton);
    }

    listaPedidos.appendChild(item);
  });
}

// ── 4. DELEGACIÓN DE EVENTO "ENTREGADO" ──────────────────────────────────────
if (listaPedidos) {
  listaPedidos.addEventListener("click", async (e) => {
    const boton = e.target.closest("button.btn-marcar-entregado");
    if (!boton) return;

    boton.disabled = true; // Prevenir doble clic

    try {
      const res = await fetch(`${URL_PEDIDOS}?accion=entregar&id=${boton.dataset.id}`, {
        method: "POST"
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      await cargarPanel();

    } catch (error) {
      console.error("Fallo al entregar pedido:", error);
      boton.disabled = false;
      alert("No se pudo marcar como entregado. Revisa la consola.");
    }
  });
}

// ── 5. FORMULARIO DE LOGIN ──────────────────────────────────────────────────
if (formLogin) {
  formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (errorLogin) errorLogin.hidden = true;

    const usuario = inputUsuario ? inputUsuario.value.trim() : "";
    const clave   = inputClave ? inputClave.value : "";

    if (!usuario || !clave) {
      if (errorLogin) {
        errorLogin.textContent = "Por favor ingresa usuario y contraseña.";
        errorLogin.hidden = false;
      }
      return;
    }

    const btnSubmit = formLogin.querySelector("button[type='submit']");
    if (btnSubmit) btnSubmit.disabled = true;

    try {
      const respuesta = await fetch(URL_LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, clave })
      });

      const res = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(res.error || "Usuario o contraseña incorrectos");
      }

      mostrarVistaPanel(res.usuario);
      await cargarPanel();

    } catch (error) {
      if (errorLogin) {
        errorLogin.textContent = error.message;
        errorLogin.hidden = false;
      }
    } finally {
      if (btnSubmit) btnSubmit.disabled = false;
    }
  });
}

// ── 6. CIERRE DE SESIÓN (LOGOUT) ────────────────────────────────────────────
if (btnCerrarSesion) {
  btnCerrarSesion.addEventListener("click", async () => {
    try {
      await fetch(`${URL_LOGIN}?accion=logout`, { method: "POST" });
    } catch (err) {
      console.warn("Fallo en logout de red:", err);
    }
    mostrarVistaLogin();
  });
}

// ── 7. FILTROS REACTIVOS ────────────────────────────────────────────────────
if (fechaFiltro) {
  fechaFiltro.value = hoyStr;
  fechaFiltro.addEventListener("change", cargarPanel);
}

if (buscarCliente) {
  let debounceTimeout;
  buscarCliente.addEventListener("input", () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(cargarPanel, 300);
  });
}

// ── 8. INICIO: COMPROBAR SESIÓN ─────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const respuesta = await fetch(URL_LOGIN);
    if (respuesta.ok) {
      const datos = await respuesta.json();
      mostrarVistaPanel(datos.usuario);
      await cargarPanel();
    } else {
      // 401: Respuesta normal cuando nadie ha entrado todavía
      mostrarVistaLogin();
    }
  } catch (error) {
    // Si no hay red o Apache está apagado
    mostrarVistaLogin();
  }
});
