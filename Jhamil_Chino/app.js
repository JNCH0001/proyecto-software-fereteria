// ── ELEMENTOS DEL DOM ───────────────────────────────────────────────────
const listaItems     = document.getElementById('lista-items-carrito');
const montoTotal     = document.getElementById('monto-total');
const totalCarrito   = document.getElementById('total-carrito');
const sectionCarrito = document.getElementById('resumen-carrito');
const btnWhatsApp    = document.getElementById('btn-whatsapp');
const btnSeguir      = document.getElementById('btn-seguir');

// ── ACTUALIZAR INTERFAZ DEL CARRITO ─────────────────────────────────────
function actualizarUICarrito() {
  generarHTMLCarrito();

  const { total, count } = obtenerTotalCarrito();

  if (montoTotal)   montoTotal.textContent   = `Bs ${total.toFixed(2)}`;
  if (totalCarrito) totalCarrito.textContent  = count;

  if (sectionCarrito) {
    sectionCarrito.style.display = count === 0 ? 'none' : 'block';
  }
}

// ── EVENTOS DE LOS BOTONES "AGREGAR" ────────────────────────────────────
function activarBotonesAgregar() {
  const btnsAgregar = document.querySelectorAll('.btn-agregar');

  btnsAgregar.forEach(btn => {
    if (btn.disabled || btn.dataset.escuchando === 'true') return;
    btn.dataset.escuchando = 'true';

    btn.addEventListener('click', (e) => {
      const articulo = e.target.closest('article');
      if (!articulo) return;

      const id     = articulo.dataset.id;
      const nombre = articulo.dataset.nombre;
      const precio = parseFloat(articulo.dataset.precio);
      const img    = articulo.dataset.img;

      agregarAlCarrito(id, nombre, precio, img);

      const textoOriginal = btn.textContent;
      btn.textContent = '✓ Agregado';
      btn.classList.add('agregado');

      setTimeout(() => {
        btn.textContent = textoOriginal;
        btn.classList.remove('agregado');
      }, 1500);

      actualizarUICarrito();

      if (window.matchMedia('(hover: hover)').matches && sectionCarrito) {
        sectionCarrito.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });
}

// ── BOTONES DEL RESUMEN ─────────────────────────────────────────────────
if (btnWhatsApp) {
  btnWhatsApp.addEventListener('click', enviarPedidoWhatsApp);
}

// ── INICIO ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  actualizarUICarrito();
});

// ── FORMULARIO DE PEDIDO ────────────────────────────────────────────────
const btnIrFormulario = document.getElementById('btn-ir-formulario');
if (btnIrFormulario) {
  btnIrFormulario.addEventListener('click', () => {
    document.getElementById('pedido').scrollIntoView({ behavior: 'smooth' });
  });
}

const formulario = document.querySelector('#formulario-pedido');
const errorPedido = document.querySelector('#error-pedido');

function mostrarErrorPedido(mensaje) {
  if (errorPedido) {
    errorPedido.textContent = mensaje;
    errorPedido.hidden = false;
  } else {
    alert(mensaje);
  }
}

function ocultarErrorPedido() {
  if (errorPedido) {
    errorPedido.textContent = '';
    errorPedido.hidden = true;
  }
}

if (formulario) {
  formulario.addEventListener('submit', async (event) => {
    event.preventDefault();
    ocultarErrorPedido();

    // 1. Validación nativa
    if (!formulario.reportValidity()) return;

    // 2. Debe haber productos en el carrito
    const { count, total } = obtenerTotalCarrito();
    if (count === 0) {
      mostrarErrorPedido('Tu carrito está vacío. Agrega productos antes de confirmar el pedido.');
      document.getElementById('Catalogo').scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // 3. Validar fecha >= hoy
    const fechaInput = formulario.querySelector('#fecha');
    const hoy = new Date().toISOString().slice(0, 10);
    if (fechaInput.value < hoy) {
      fechaInput.setCustomValidity('La fecha de entrega no puede ser anterior a hoy.');
      fechaInput.reportValidity();
      fechaInput.addEventListener('input', () => fechaInput.setCustomValidity(''), { once: true });
      return;
    }

    // 4. Recolectar datos y validar adelanto
    const datos = Object.fromEntries(new FormData(formulario));
    const items = Object.values(carrito);
    const adelanto = parseFloat(datos.adelanto);
    if (Number.isNaN(adelanto) || adelanto <= 0) {
      mostrarErrorPedido('El adelanto debe ser mayor a Bs 0.');
      return;
    }

    const btnSubmit = formulario.querySelector('button[type="submit"]');
    if (btnSubmit) btnSubmit.disabled = true;

    // 4.1 Persistir TODOS los ítems del pedido en MySQL mediante pedidos.php
    let respuestaServidor;
    try {
      const resp = await fetch('pedidos.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente: datos.nombre || '',
          telefono: datos.telefono || '',
          fecha_entrega: datos.fecha,
          adelanto,
          items: items.map(it => ({
            producto_id: parseInt(it.id, 10),
            cantidad: parseInt(it.cantidad || 1, 10)
          }))
        })
      });

      const resJson = await resp.json();
      if (!resp.ok) {
        throw new Error(resJson.error || `El servidor rechazó el pedido (HTTP ${resp.status})`);
      }
      respuestaServidor = resJson;
    } catch (err) {
      console.error('Error al registrar pedido en el servidor:', err);
      mostrarErrorPedido(err.message || 'No se pudo conectar al servidor para guardar el pedido.');
      if (btnSubmit) btnSubmit.disabled = false;
      return;
    } finally {
      if (btnSubmit) btnSubmit.disabled = false;
    }

    const codigo = typeof generarCodigoPedido === 'function'
      ? generarCodigoPedido()
      : `KR-${String(respuestaServidor.id || Date.now()).padStart(5, '0')}`;

    // 5. Generar y descargar el Recibo en formato PDF
    if (typeof generarPDFRecibo === 'function') {
      generarPDFRecibo(datos, items, total, codigo);
    }

    // 6. Enviar por WhatsApp (con formato de recibo y código)
    const waUrl = enviarPedidoWhatsApp(datos, codigo);

    if (waUrl) {
      const seccionConfirmacion = document.getElementById('confirmacion-pedido');
      const spanCodigo = document.getElementById('conf-codigo-recibo');
      const btnReDescargar = document.getElementById('btn-re-descargar-pdf');
      const linkWA = document.getElementById('btn-abrir-whatsapp-link');

      if (seccionConfirmacion) {
        if (spanCodigo) spanCodigo.textContent = codigo;
        if (linkWA) linkWA.href = waUrl;

        const btnCompartir = document.getElementById('btn-compartir-pdf');
        if (btnCompartir) {
          btnCompartir.onclick = () => {
            if (typeof compartirReciboPDF === 'function') {
              compartirReciboPDF(datos, items, total, codigo);
            }
          };
        }

        if (btnReDescargar) {
          btnReDescargar.onclick = () => {
            if (typeof generarPDFRecibo === 'function') {
              generarPDFRecibo(datos, items, total, codigo);
            }
          };
        }

        seccionConfirmacion.style.display = 'block';
        seccionConfirmacion.scrollIntoView({ behavior: 'smooth' });
      }

      vaciarCarrito();
      actualizarUICarrito();
      formulario.reset();
      if (sectionCarrito) sectionCarrito.style.display = 'none';
    }
  });
}
