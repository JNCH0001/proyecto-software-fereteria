// ── 1. SELECCIONAR ──────────────────────────────────────────────────────
const contenedor = document.querySelector("#lista-productos");

// ── 2. CREAR ELEMENTOS ──────────────────────────────────────────────────
function crearTarjeta(producto) {
  const articulo = document.createElement("article");
  const disponible = Boolean(producto.disponible) && Number(producto.stock) > 0;

  articulo.classList.add("tarjeta");
  if (!disponible) {
    articulo.classList.add("agotado");
  }

  // Datos necesarios para el carrito
  articulo.dataset.id = producto.id;
  articulo.dataset.nombre = producto.nombre;
  articulo.dataset.precio = producto.precio;
  articulo.dataset.img = producto.img;

  const estadoStock = disponible
    ? `<p class="stock-disponible">Disponible: ${producto.stock} ${producto.unidad || "unid."}</p>`
    : `<p class="badge-agotado">Sin existencias</p>`;

  const botonHtml = disponible
    ? `<button type="button" class="btn-agregar">+ Agregar al pedido</button>`
    : `<button type="button" class="btn-agregar" disabled>Sin existencias</button>`;

  articulo.innerHTML = `
    <img src="${producto.img}" alt="${producto.nombre}">
    <div class="info-producto">
      <h3>${producto.nombre}</h3>
      <p class="descripcion">${producto.descripcion || ""}</p>
      <p class="precio">Bs ${Number(producto.precio).toFixed(2)}</p>
      ${estadoStock}
    </div>
    ${botonHtml}
  `;

  return articulo;
}

// ── 3. RENDER ───────────────────────────────────────────────────────────
function render(lista) {
  if (!contenedor) return;

  contenedor.innerHTML = "";

  lista.forEach(producto => {
    contenedor.append(crearTarjeta(producto));
  });

  if (contenedor.children.length === 0) {
    contenedor.innerHTML = '<div class="estado-alerta estado-vacio"><span>ℹ️ Producto no encontrado con ese criterio de búsqueda.</span></div>';
  }
}

// ── 4. EXPONER PARA USAR DESDE OTROS SCRIPTS ────────────────────────────
window.renderizarProductos = () => render(productos);
window.render = render;
