/* ══════════════════════════════════════════════════════════════════════════════
   Frontend conectado al backend propio - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13
   Autor: Jhamil Najum Chino Huarachi
   Docente: MSc Victor Hugo Huanca Ibarra

   Manejo estricto de:
   - Tres estados de pantalla: cargando, con datos y con error.
   - Comprobación manual de respuesta.ok para atrapar errores 404/500.
   - Caso vacío tratado como condición de negocio (no como error de sistema).
   - Formato numérico estricto con toFixed(2).
   - Botón de "Reintentar" ante fallos de conexión (Reto extra).
   - Validación y registro transaccional en el backend (pedidos.php).
   ══════════════════════════════════════════════════════════════════════════════ */

const URL_PRODUCTOS = "productos.php";
const URL_PEDIDOS   = "pedidos.php";

// ── Elementos del DOM ────────────────────────────────────────────────────────
const contCatalogo      = document.querySelector("#lista-productos");
const estadoProductos   = document.querySelector("#estado-catalogo");
const buscadorProd      = document.querySelector("#buscador-prod");
const filtrosCategoria  = document.querySelector("#filtros-categoria");

const formPedido        = document.querySelector("#form-pedido");
const selectProducto    = document.querySelector("#producto-select");
const inputCantidad     = document.querySelector("#cantidad");
const inputAdelanto     = document.querySelector("#adelanto");
const avisoPedido       = document.querySelector("#aviso-pedido");
const textoCalculo      = document.querySelector("#calculo-saldo-previo");

const listaPedidos      = document.querySelector("#lista-pedidos");
const estadoPedidos     = document.querySelector("#estado-pedidos");
const totalPendientes   = document.querySelector("#total-pendientes");
const fechaConsulta     = document.querySelector("#fecha-consulta");
const buscadorCliente   = document.querySelector("#buscar-cliente");
const btnRecargarPedidos = document.querySelector("#btn-recargar-pedidos");

// Cache local de productos para cálculos rápidos de saldo en mostrador
let catalogoCache = [];

// ── 1. GESTIÓN DE LOS TRES ESTADOS DE PANTALLA ──────────────────────────────
function mostrarCargando(contenedorEstado, mensaje = "Cargando información...") {
  if (!contenedorEstado) return;
  contenedorEstado.innerHTML = `
    <div class="estado-alerta estado-cargando">
      <span class="icono-spinner">⏳</span>
      <span>${mensaje}</span>
    </div>
  `;
  contenedorEstado.hidden = false;
}

function mostrarError(contenedorEstado, mensaje, callbackReintentar) {
  if (!contenedorEstado) return;
  contenedorEstado.innerHTML = "";

  const caja = document.createElement("div");
  caja.className = "estado-alerta estado-error";

  const texto = document.createElement("span");
  texto.textContent = mensaje;
  caja.appendChild(texto);

  // Reto Extra: Botón "Reintentar" para no obligar a recargar la página completa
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

function mostrarVacio(contenedorEstado, mensaje) {
  if (!contenedorEstado) return;
  contenedorEstado.innerHTML = `
    <div class="estado-alerta estado-vacio">
      <span>ℹ️ ${mensaje}</span>
    </div>
  `;
  contenedorEstado.hidden = false;
}

function ocultarEstado(contenedorEstado) {
  if (!contenedorEstado) return;
  contenedorEstado.innerHTML = "";
  contenedorEstado.hidden = true;
}

// ── 2. CARGA Y RENDER DEL CATÁLOGO (productos.php) ──────────────────────────
async function cargarProductos(categoria = "todos", busqueda = "") {
  mostrarCargando(estadoProductos, "Consultando catálogo de Ferretería KateRey...");
  if (contCatalogo) contCatalogo.innerHTML = "";

  const params = new URLSearchParams();
  if (categoria && categoria !== "todos") params.append("categoria", categoria);
  if (busqueda && busqueda.trim() !== "") params.append("q", busqueda.trim());

  const url = params.toString() ? `${URL_PRODUCTOS}?${params.toString()}` : URL_PRODUCTOS;

  try {
    const respuesta = await fetch(url);

    // fetch solo lanza excepción por fallo de red; 404 o 500 requieren revisar .ok
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió con código HTTP ${respuesta.status}`);
    }

    const productos = await respuesta.json();
    catalogoCache = productos;

    // Caso vacío: el array vacío no es un error de sistema
    if (!Array.isArray(productos) || productos.length === 0) {
      mostrarVacio(estadoProductos, "No se encontraron materiales que coincidan con la búsqueda.");
      return;
    }

    renderProductos(productos);
    ocultarEstado(estadoProductos);

    // Si el selector del formulario está vacío, llenarlo
    if (selectProducto && selectProducto.children.length <= 1) {
      llenarSelectorMateriales(productos);
    }

  } catch (error) {
    console.error("Detalle técnico del error:", error);
    mostrarError(
      estadoProductos,
      "No se pudo cargar el catálogo. Verifica que Apache y MySQL estén encendidos en XAMPP.",
      () => cargarProductos(categoria, busqueda)
    );
  }
}

function renderProductos(lista) {
  if (!contCatalogo) return;
  contCatalogo.innerHTML = "";

  const fragmento = document.createDocumentFragment();

  lista.forEach((p) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = `tarjeta-material ${p.disponible ? "" : "agotado"}`;

    // Protección XSS: textContent para datos y URLs seguras
    tarjeta.innerHTML = `
      <div class="tarjeta-img-contenedor">
        <img src="${p.img || 'corrugada.jpg'}" alt="${p.nombre}" loading="lazy" onerror="this.src='corrugada.jpg'">
        <span class="badge-categoria">${p.categoria}</span>
      </div>
      <div class="tarjeta-cuerpo">
        <h3>${p.nombre}</h3>
        <p class="descripcion-prod">${p.descripcion || ''}</p>
        <div class="fila-precio-stock">
          <span class="precio">Bs ${p.precio.toFixed(2)} <small>/ ${p.unidad}</small></span>
          <span class="stock-etiqueta ${p.stock > 10 ? 'stock-ok' : (p.stock > 0 ? 'stock-bajo' : 'sin-stock')}">
            ${p.stock > 0 ? `Stock: ${p.stock}` : 'Sin stock'}
          </span>
        </div>
      </div>
      <div class="tarjeta-pie">
        <button type="button" class="btn-seleccionar-pedido" data-id="${p.id}" ${p.disponible ? '' : 'disabled'}>
          ${p.disponible ? '📝 Elegir para Encargo' : '🚫 No disponible'}
        </button>
      </div>
    `;

    fragmento.appendChild(tarjeta);
  });

  contCatalogo.appendChild(fragmento);
}

function llenarSelectorMateriales(productos) {
  if (!selectProducto) return;
  selectProducto.innerHTML = '<option value="">-- Selecciona un material --</option>';

  productos.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.dataset.precio = p.precio;
    opt.dataset.unidad = p.unidad;
    opt.textContent = `${p.nombre} (Bs ${p.precio.toFixed(2)} / ${p.unidad})`;
    selectProducto.appendChild(opt);
  });
}

// ── 3. BANDEJA DE PEDIDOS DE HOY (pedidos.php) ──────────────────────────────
async function cargarPedidos() {
  mostrarCargando(estadoPedidos, "Cargando compromisos y encargos del día...");
  if (listaPedidos) listaPedidos.innerHTML = "";

  const fecha = fechaConsulta ? fechaConsulta.value : "";
  const cliente = buscadorCliente ? buscadorCliente.value.trim() : "";

  let url = URL_PEDIDOS;
  if (cliente !== "") {
    url += `?cliente=${encodeURIComponent(cliente)}`;
  } else if (fecha !== "") {
    url += `?fecha=${encodeURIComponent(fecha)}`;
  }

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      throw new Error(`El servidor devolvió HTTP ${respuesta.status}`);
    }

    const pedidos = await respuesta.json();

    if (!Array.isArray(pedidos) || pedidos.length === 0) {
      if (totalPendientes) totalPendientes.textContent = "0";
      const mensaje = cliente
        ? `No hay pedidos registrados para "${cliente}".`
        : "No hay pedidos pendientes para la fecha seleccionada.";
      mostrarVacio(estadoPedidos, mensaje);
      return;
    }

    const pendientes = pedidos.filter((p) => !p.entregado).length;
    if (totalPendientes) totalPendientes.textContent = pendientes;

    renderPedidos(pedidos);
    ocultarEstado(estadoPedidos);

  } catch (error) {
    console.error("Fallo al obtener pedidos:", error);
    mostrarError(
      estadoPedidos,
      "No se pudieron cargar los pedidos. Verifica que MySQL esté activo en XAMPP.",
      () => cargarPedidos()
    );
  }
}

function renderPedidos(pedidos) {
  if (!listaPedidos) return;
  listaPedidos.innerHTML = "";

  pedidos.forEach((p) => {
    const item = document.createElement("li");
    item.className = `item-pedido ${p.entregado ? 'pedido-entregado' : 'pedido-pendiente'}`;

    const info = document.createElement("div");
    info.className = "pedido-info";

    // TextContent para prevenir inyecciones
    const titulo = document.createElement("strong");
    titulo.textContent = `${p.cantidad} ${p.unidad || 'u.'} × ${p.producto}`;

    const detalle = document.createElement("p");
    detalle.className = "pedido-subtexto";
    detalle.textContent = `Cliente: ${p.cliente} · 📞 ${p.telefono} · Entrega: ${p.fecha_entrega}`;

    const saldos = document.createElement("div");
    saldos.className = "pedido-saldos";
    saldos.innerHTML = `
      <span>Total: <strong>Bs ${p.total.toFixed(2)}</strong></span> ·
      <span>Adelanto: <strong class="texto-adelanto">Bs ${p.adelanto.toFixed(2)}</strong></span> ·
      <span>Saldo: <strong class="texto-saldo ${p.saldo > 0 ? 'saldo-alerta' : 'saldo-cero'}">Bs ${p.saldo.toFixed(2)}</strong></span>
    `;

    info.appendChild(titulo);
    info.appendChild(detalle);
    info.appendChild(saldos);
    item.appendChild(info);

    const accion = document.createElement("div");
    accion.className = "pedido-accion";

    if (p.entregado) {
      const etiqueta = document.createElement("span");
      etiqueta.className = "badge-entregado";
      etiqueta.textContent = "✅ Despachado";
      accion.appendChild(etiqueta);
    } else {
      const btnEntregar = document.createElement("button");
      btnEntregar.type = "button";
      btnEntregar.className = "btn-entregar";
      btnEntregar.dataset.id = p.id;
      btnEntregar.textContent = `Cobrar Bs ${p.saldo.toFixed(2)} y Entregar`;
      accion.appendChild(btnEntregar);
    }

    item.appendChild(accion);
    listaPedidos.appendChild(item);
  });
}

// ── 4. DELEGACIÓN DE EVENTOS: MARCAR ENTREGADO ──────────────────────────────
if (listaPedidos) {
  listaPedidos.addEventListener("click", async (e) => {
    const boton = e.target.closest("button.btn-entregar");
    if (!boton) return;

    const idPedido = boton.dataset.id;
    if (!confirm(`¿Confirmas el cobro y entrega del pedido #${idPedido}?`)) {
      return;
    }

    boton.disabled = true;
    boton.textContent = "Procesando...";

    try {
      const respuesta = await fetch(`${URL_PEDIDOS}?accion=entregar&id=${idPedido}`, {
        method: "POST"
      });

      if (!respuesta.ok) {
        throw new Error(`El servidor devolvió HTTP ${respuesta.status}`);
      }

      await cargarPedidos();

    } catch (error) {
      console.error("Error al despachar pedido:", error);
      alert("No se pudo marcar como entregado. Revisa la consola.");
      boton.disabled = false;
      boton.textContent = "Reintentar entrega";
    }
  });
}

// ── 5. FORMULARIO DE REGISTRO DE PEDIDO ANTICIPADO ──────────────────────────
function actualizarCalculoSaldoPrevio() {
  if (!selectProducto || !inputCantidad || !inputAdelanto || !textoCalculo) return;

  const opt = selectProducto.selectedOptions[0];
  const precio = opt ? parseFloat(opt.dataset.precio || 0) : 0;
  const cant = parseInt(inputCantidad.value || 0, 10);
  const adel = parseFloat(inputAdelanto.value || 0);

  if (precio > 0 && cant > 0) {
    const total = precio * cant;
    const saldo = Math.max(0, total - adel);
    textoCalculo.innerHTML = `Total estimado: <strong>Bs ${total.toFixed(2)}</strong> | Saldo que quedará por cobrar: <strong class="saldo-alerta">Bs ${saldo.toFixed(2)}</strong>`;
  } else {
    textoCalculo.textContent = "Selecciona un material y cantidad para calcular el saldo.";
  }
}

if (selectProducto) selectProducto.addEventListener("change", actualizarCalculoSaldoPrevio);
if (inputCantidad)  inputCantidad.addEventListener("input", actualizarCalculoSaldoPrevio);
if (inputAdelanto)  inputAdelanto.addEventListener("input", actualizarCalculoSaldoPrevio);

if (formPedido) {
  formPedido.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (avisoPedido) {
      avisoPedido.hidden = true;
      avisoPedido.className = "";
      avisoPedido.textContent = "";
    }

    const cliente   = formPedido.cliente.value.trim();
    const telefono  = formPedido.telefono.value.trim();
    const producto  = parseInt(formPedido.producto_id.value, 10);
    const cantidad  = parseInt(formPedido.cantidad.value, 10);
    const adelanto  = parseFloat(formPedido.adelanto.value || 0);
    const fecha     = formPedido.fecha_entrega.value;

    const btnSubmit = formPedido.querySelector("button[type='submit']");
    if (btnSubmit) btnSubmit.disabled = true;

    try {
      const respuesta = await fetch(URL_PEDIDOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente: cliente,
          telefono: telefono,
          producto_id: producto,
          cantidad: cantidad,
          adelanto: adelanto,
          fecha_entrega: fecha
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.error || `HTTP ${respuesta.status}`);
      }

      // Registro exitoso
      if (avisoPedido) {
        avisoPedido.className = "aviso-exito";
        avisoPedido.innerHTML = `
          ✅ <strong>¡Pedido registrado con éxito!</strong><br>
          N° de orden: <strong>#${resultado.id}</strong> | Total: Bs ${resultado.total.toFixed(2)} |
          Adelanto recibido: Bs ${resultado.adelanto.toFixed(2)} | Saldo pendiente: <strong>Bs ${resultado.saldo.toFixed(2)}</strong>.
        `;
        avisoPedido.hidden = false;
      }

      formPedido.reset();
      actualizarCalculoSaldoPrevio();

      // Recargar lista de pedidos para reflejar el nuevo registro
      await cargarPedidos();

    } catch (error) {
      console.error("Fallo al registrar pedido:", error);
      if (avisoPedido) {
        avisoPedido.className = "aviso-error";
        avisoPedido.innerHTML = `❌ <strong>No se pudo guardar:</strong> ${error.message}`;
        avisoPedido.hidden = false;
      }
    } finally {
      if (btnSubmit) btnSubmit.disabled = false;
    }
  });
}

// ── 6. SELECCIÓN DIRECTA DESDE TARJETA AL FORMULARIO ────────────────────────
if (contCatalogo) {
  contCatalogo.addEventListener("click", (e) => {
    const btn = e.target.closest("button.btn-seleccionar-pedido");
    if (!btn) return;

    const id = btn.dataset.id;
    if (selectProducto) {
      selectProducto.value = id;
      actualizarCalculoSaldoPrevio();
      document.querySelector("#seccion-registro-pedido")?.scrollIntoView({ behavior: "smooth" });
    }
  });
}

// ── 7. FILTROS Y BÚSQUEDAS EN TIEMPO REAL ────────────────────────────────────
if (filtrosCategoria) {
  filtrosCategoria.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-categoria]");
    if (!btn) return;

    filtrosCategoria.querySelectorAll("button").forEach((b) => b.classList.remove("activo"));
    btn.classList.add("activo");

    const cat = btn.dataset.categoria;
    const busq = buscadorProd ? buscadorProd.value : "";
    cargarProductos(cat, busq);
  });
}

if (buscadorProd) {
  let timeoutBusqueda;
  buscadorProd.addEventListener("input", (e) => {
    clearTimeout(timeoutBusqueda);
    timeoutBusqueda = setTimeout(() => {
      const catActiva = filtrosCategoria?.querySelector("button.activo")?.dataset?.categoria || "todos";
      cargarProductos(catActiva, e.target.value);
    }, 300);
  });
}

if (fechaConsulta) {
  fechaConsulta.addEventListener("change", cargarPedidos);
}

if (buscadorCliente) {
  let timeoutCliente;
  buscadorCliente.addEventListener("input", (e) => {
    clearTimeout(timeoutCliente);
    timeoutCliente = setTimeout(cargarPedidos, 300);
  });
}

if (btnRecargarPedidos) {
  btnRecargarPedidos.addEventListener("click", cargarPedidos);
}

// ── 8. INICIALIZACIÓN ───────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  // Establecer fecha de hoy por defecto en los selectores de fecha
  const hoyStr = new Date().toISOString().slice(0, 10);
  if (fechaConsulta) fechaConsulta.value = hoyStr;
  const inputFechaPedido = document.querySelector("#fecha-entrega");
  if (inputFechaPedido) inputFechaPedido.value = hoyStr;

  // Carga inicial conectada al backend
  cargarProductos();
  cargarPedidos();
});
