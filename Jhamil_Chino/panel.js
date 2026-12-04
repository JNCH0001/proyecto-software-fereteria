/* ══════════════════════════════════════════════════════════════════════════════
   Lógica del Panel del Dueño - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13 y Día 14
   Autor: Jhamil Najum Chino Huarachi

   Maneja:
   - Verificación de sesión (401 muestra formulario de login).
   - Consulta de métricas del día (pedidos, ventas, saldos).
   - Tres estados de pantalla: cargando, con datos y con error (+ botón reintentar).
   - Registro de ventas directas con descuento de stock (RF-02, RF-03).
   - Descarga de respaldo SQL de la base de datos (RF-09).
   - Despacho de pedidos y cobro de saldos (RF-08).
   ══════════════════════════════════════════════════════════════════════════════ */

const URL_LOGIN     = "login.php";
const URL_PANEL     = "panel.php";
const URL_PEDIDOS   = "pedidos.php";
const URL_VENTAS    = "ventas.php";
const URL_PRODUCTOS = "productos.php";
const URL_RESPALDO  = "respaldo.php";

// ── Elementos del DOM ────────────────────────────────────────────────────────
const vistaLogin        = document.querySelector("#vista-login");
const vistaPanel        = document.querySelector("#vista-panel");
const formLogin         = document.querySelector("#form-login");
const inputUsuario      = document.querySelector("#usuario-login");
const inputClave        = document.querySelector("#clave-login");
const errorLogin        = document.querySelector("#error-login");

const spanUsuarioNombre = document.querySelector("#usuario-nombre");
const btnCerrarSesion   = document.querySelector("#btn-cerrar-sesion");
const btnRespaldoSql    = document.querySelector("#btn-respaldo-sql");
const estadoRespaldo    = document.querySelector("#estado-respaldo");

const kpiPedidos        = document.querySelector("#kpi-pedidos-hoy");
const kpiTotal          = document.querySelector("#kpi-total-dia");
const kpiPorEntregar    = document.querySelector("#kpi-por-entregar");
const kpiSaldoCobrar    = document.querySelector("#kpi-saldo-cobrar");
const kpiVentasHoy      = document.querySelector("#kpi-ventas-hoy");

const formVenta         = document.querySelector("#form-venta-directa");
const selectVentaProd   = document.querySelector("#venta-producto");
const inputVentaCant    = document.querySelector("#venta-cantidad");
const estadoVenta       = document.querySelector("#estado-venta");
const listaVentasPanel  = document.querySelector("#lista-ventas-panel");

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

function mostrarMensajeInline(el, mensaje, esError = false) {
  if (!el) return;
  el.textContent = mensaje;
  el.className = esError ? "aviso-error" : "aviso-exito";
  el.hidden = false;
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

    if (respuesta.status === 401) {
      mostrarVistaLogin();
      return;
    }

    if (!respuesta.ok) {
      const errJson = await respuesta.json().catch(() => ({}));
      throw new Error(errJson.error || `El servidor respondió con código HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    if (datos.metricas) {
      if (kpiPedidos)     kpiPedidos.textContent     = datos.metricas.pedidos_hoy;
      if (kpiTotal)       kpiTotal.textContent       = `Bs ${datos.metricas.total_dia.toFixed(2)}`;
      if (kpiPorEntregar) kpiPorEntregar.textContent = datos.metricas.por_entregar;
      if (kpiSaldoCobrar) kpiSaldoCobrar.textContent = `Bs ${datos.metricas.saldo_por_cobrar.toFixed(2)}`;
      if (kpiVentasHoy)   kpiVentasHoy.textContent   = `${datos.metricas.ventas_hoy} (Bs ${datos.metricas.monto_ventas_hoy.toFixed(2)})`;
    }

    const pedidos = datos.pedidos || [];
    const pendientes = pedidos.filter((p) => !p.entregado).length;
    if (totalPendientes) totalPendientes.textContent = pendientes;

    if (pedidos.length === 0) {
      const msg = cliente
        ? `No hay pedidos para «${cliente}».`
        : "No hay pedidos registrados para este día.";
      mostrarVacio(msg);
      return;
    }

    renderPedidosPanel(pedidos);
    ocultarEstado();
  } catch (error) {
    console.error("Error al cargar panel:", error);
    mostrarError(
      error.message || "No se pudieron cargar los datos del panel. Verifica la conexión con Apache y MySQL.",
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

// ── 4. CATÁLOGO Y VENTAS DIRECTAS DE MOSTRADOR (RF-02, RF-03) ────────────────
async function cargarProductosVenta() {
  if (!selectVentaProd) return;
  try {
    const resp = await fetch(URL_PRODUCTOS);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const prods = await resp.json();

    selectVentaProd.innerHTML = "";
    prods.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.nombre} (Stock: ${p.stock} ${p.unidad} · Bs ${Number(p.precio).toFixed(2)})`;
      selectVentaProd.appendChild(opt);
    });
  } catch (err) {
    console.error("Error al cargar productos para venta:", err);
    selectVentaProd.innerHTML = '<option value="">Error al cargar catálogo</option>';
  }
}

async function cargarVentasHoy() {
  if (!listaVentasPanel) return;
  const fecha = fechaFiltro ? fechaFiltro.value : hoyStr;
  try {
    const resp = await fetch(`${URL_VENTAS}?fecha=${encodeURIComponent(fecha)}`);
    if (resp.status === 401) return;
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const ventas = await resp.json();

    listaVentasPanel.innerHTML = "";
    if (ventas.length === 0) {
      const li = document.createElement("li");
      li.className = "pedido-detalle-linea";
      li.textContent = "No hay ventas directas registradas en esta fecha.";
      listaVentasPanel.appendChild(li);
      return;
    }

    ventas.forEach((v) => {
      const li = document.createElement("li");
      li.className = "item-pedido-panel";
      li.innerHTML = `
        <div class="pedido-caja-datos">
          <span class="pedido-texto-principal">${v.cantidad} × ${v.producto}</span>
          <small class="pedido-detalle-linea">Total: Bs ${v.total.toFixed(2)} · Venta #${v.id}</small>
        </div>
        <span class="entregado-badge">Cobrado</span>
      `;
      listaVentasPanel.appendChild(li);
    });
  } catch (err) {
    console.error("Error al cargar ventas:", err);
  }
}

if (formVenta) {
  formVenta.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (estadoVenta) estadoVenta.hidden = true;

    const productoId = parseInt(selectVentaProd?.value || "", 10);
    const cantidad   = parseInt(inputVentaCant?.value || "", 10);

    if (!productoId || Number.isNaN(cantidad) || cantidad < 1) {
      mostrarMensajeInline(estadoVenta, "Selecciona un producto e ingresa una cantidad mayor a 0.", true);
      return;
    }

    const btn = formVenta.querySelector("button[type='submit']");
    if (btn) btn.disabled = true;

    try {
      const resp = await fetch(URL_VENTAS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ producto_id: productoId, cantidad })
      });

      if (resp.status === 401) {
        mostrarVistaLogin();
        return;
      }

      const res = await resp.json();
      if (!resp.ok) {
        throw new Error(res.error || "No se pudo registrar la venta");
      }

      mostrarMensajeInline(
        estadoVenta,
        `✅ Venta #${res.id}: ${res.cantidad} × ${res.producto} (Total: Bs ${res.total.toFixed(2)}). Stock restante: ${res.stock_restante}.`
      );
      if (inputVentaCant) inputVentaCant.value = "1";
      await Promise.all([cargarProductosVenta(), cargarVentasHoy(), cargarPanel()]);
    } catch (error) {
      mostrarMensajeInline(estadoVenta, `⚠️ ${error.message}`, true);
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

// ── 5. RESPALDO SQL DESCARGABLE (RF-09) ──────────────────────────────────────
if (btnRespaldoSql) {
  btnRespaldoSql.addEventListener("click", async () => {
    if (estadoRespaldo) estadoRespaldo.hidden = true;
    btnRespaldoSql.disabled = true;

    try {
      const resp = await fetch(URL_RESPALDO);
      if (resp.status === 401) {
        mostrarVistaLogin();
        return;
      }
      if (!resp.ok) {
        throw new Error(`No se pudo generar el respaldo (HTTP ${resp.status})`);
      }

      const blob = await resp.blob();
      const disp = resp.headers.get("Content-Disposition") || "";
      const match = disp.match(/filename="([^"]+)"/);
      const nombreArchivo = match ? match[1] : `respaldo_katerey_${hoyStr}.sql`;

      const urlObj = URL.createObjectURL(blob);
      const enlace = document.createElement("a");
      enlace.href = urlObj;
      enlace.download = nombreArchivo;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      URL.revokeObjectURL(urlObj);

      mostrarMensajeInline(estadoRespaldo, `✅ Respaldo ${nombreArchivo} exportado y descargado correctamente.`);
    } catch (err) {
      console.error("Error al descargar respaldo SQL:", err);
      mostrarMensajeInline(estadoRespaldo, `⚠️ ${err.message}`, true);
    } finally {
      btnRespaldoSql.disabled = false;
    }
  });
}

// ── 6. DELEGACIÓN DE EVENTO "ENTREGADO" ──────────────────────────────────────
if (listaPedidos) {
  listaPedidos.addEventListener("click", async (e) => {
    const boton = e.target.closest("button.btn-marcar-entregado");
    if (!boton) return;

    boton.disabled = true;

    try {
      const res = await fetch(`${URL_PEDIDOS}?accion=entregar&id=${boton.dataset.id}`, {
        method: "POST"
      });

      if (res.status === 401) {
        mostrarVistaLogin();
        return;
      }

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

// ── 7. FORMULARIO DE LOGIN ──────────────────────────────────────────────────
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
      await Promise.all([cargarPanel(), cargarProductosVenta(), cargarVentasHoy()]);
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

// ── 8. CIERRE DE SESIÓN (LOGOUT) ────────────────────────────────────────────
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

// ── 9. FILTROS REACTIVOS ────────────────────────────────────────────────────
if (fechaFiltro) {
  fechaFiltro.value = hoyStr;
  fechaFiltro.addEventListener("change", () => {
    cargarPanel();
    cargarVentasHoy();
  });
}

if (buscarCliente) {
  let debounceTimeout;
  buscarCliente.addEventListener("input", () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(cargarPanel, 300);
  });
}

// ── 10. INICIO: COMPROBAR SESIÓN ────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const respuesta = await fetch(URL_LOGIN);
    if (respuesta.ok) {
      const datos = await respuesta.json();
      mostrarVistaPanel(datos.usuario);
      await Promise.all([cargarPanel(), cargarProductosVenta(), cargarVentasHoy()]);
    } else {
      mostrarVistaLogin();
    }
  } catch (error) {
    mostrarVistaLogin();
  }
});
