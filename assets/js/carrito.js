// ===============================
// ESTADO GLOBAL DE RESUMEN
// ===============================
let subtotalActual = 0;
let descuentoActual = 0;

document.addEventListener("DOMContentLoaded", () => {
  console.log("carrito.js cargado ✅");

  const itemsContainer = document.querySelector("#cart-items");
  const subtotalSpan = document.querySelector("#cart-subtotal");
  const discountSpan = document.querySelector("#cart-discount");
  const totalSpan = document.querySelector("#cart-total");

  if (!itemsContainer) {
    console.warn("No se encontró #cart-items en carrito.html");
    return;
  }

  // Carrito actual (se sincroniza con localStorage)
  let cart = loadCart(); // función global de app.js
  let productosPorId = new Map(); // id -> producto

  // ==========================
  // Helpers de RESUMEN
  // ==========================

  // Actualiza SOLO los textos del resumen usando
  // subtotalActual y descuentoActual
  function actualizarUIResumen() {
    const total = subtotalActual - descuentoActual;

    if (subtotalSpan) subtotalSpan.textContent = `$${subtotalActual.toFixed(2)}`;
    if (discountSpan) discountSpan.textContent = `$${descuentoActual.toFixed(2)}`;
    if (totalSpan) totalSpan.textContent = `$${total.toFixed(2)}`;
  }

  // Recalcula subtotal a partir del carrito + productos,
  // guarda en subtotalActual y luego refresca la UI
  function recalcularResumenDesdeCarrito() {
    let subtotal = 0;

    cart.forEach((item) => {
      const producto = productosPorId.get(Number(item.id_producto));
      if (!producto) return;
      subtotal += producto.precio * item.cantidad;
    });

    subtotalActual = subtotal;
    // si no hay cupón, dejamos descuentoActual como esté (normalmente 0)
    actualizarUIResumen();
  }

  // ==========================
  // Render del CARRITO
  // ==========================

  function renderCarrito() {
    cart = loadCart(); // nos aseguramos de tener la versión actual
    updateCartBadge(cart); // actualiza el numerito del header

    // Si carrito vacío
    if (!cart || cart.length === 0) {
      itemsContainer.innerHTML = `
        <p class="cart-empty">
          Tu carrito está vacío. ✨
        </p>
      `;
      subtotalActual = 0;
      descuentoActual = 0;
      actualizarUIResumen();
      return;
    }

    // Hay items → dibujamos cards
    itemsContainer.innerHTML = "";

    cart.forEach((item) => {
      const producto = productosPorId.get(Number(item.id_producto));
      if (!producto) return;

      const lineaSubtotal = producto.precio * item.cantidad;

      const itemHTML = `
        <article class="cart-item" data-product-id="${producto.id_producto}">
          <div class="cart-item__media">
            <img
              src="assets/img/${producto.imagen_principal}"
              alt="${producto.titulo}"
              class="cart-item__image"
            />
          </div>

          <div class="cart-item__info">
            <h2 class="cart-item__name">${producto.titulo}</h2>
            <p class="cart-item__category">
              ${producto.plataforma} · ${producto.anio_lanzamiento}
            </p>

            <div class="cart-item__controls">
              <!-- Control de cantidad -->
              <div class="cart-qty">
                <button
                  class="cart-qty__btn"
                  type="button"
                  data-action="decrease"
                  aria-label="Disminuir cantidad"
                >-</button>

                <span class="cart-qty__value">${item.cantidad}</span>

                <button
                  class="cart-qty__btn"
                  type="button"
                  data-action="increase"
                  aria-label="Aumentar cantidad"
                >+</button>
              </div>

              <!-- Precio línea -->
              <p class="cart-item__price">
                $${lineaSubtotal.toFixed(2)}
              </p>
            </div>
          </div>

          <!-- Botón eliminar -->
          <button
            class="cart-item__remove"
            type="button"
            data-action="remove"
            aria-label="Eliminar producto"
          >
            🗑️
          </button>
        </article>
      `;

      itemsContainer.innerHTML += itemHTML;
    });

    // Después de pintar las cards, conectamos los listeners de +/- y eliminar
    enlazarEventosDeItems();

    // Recalcular resumen en base a los datos actuales
    recalcularResumenDesdeCarrito();
  }

  // ==========================
  // Modificaciones de carrito
  // ==========================

  function cambiarCantidad(idProducto, delta) {
    const idNum = Number(idProducto);
    const index = cart.findIndex((item) => item.id_producto === idNum);
    if (index === -1) return;

    cart[index].cantidad += delta;

    // Si baja a 0 o menos, lo quitamos
    if (cart[index].cantidad <= 0) {
      cart.splice(index, 1);
    }

    saveCart(cart);
    renderCarrito();
  }

  function eliminarItem(idProducto) {
    const idNum = Number(idProducto);
    cart = cart.filter((item) => item.id_producto !== idNum);
    saveCart(cart);
    renderCarrito();
  }

  // ==========================
  // Listeners internos de cada card
  // ==========================

  function enlazarEventosDeItems() {
    // Botones de cantidad
    itemsContainer.querySelectorAll(".cart-qty__btn").forEach((btn) => {
      const article = btn.closest(".cart-item");
      if (!article) return;
      const id = article.dataset.productId;

      const action = btn.dataset.action;
      if (action === "increase") {
        btn.onclick = () => cambiarCantidad(id, +1);
      } else if (action === "decrease") {
        btn.onclick = () => cambiarCantidad(id, -1);
      }
    });

    // Botones eliminar
    itemsContainer.querySelectorAll("[data-action='remove']").forEach((btn) => {
      const article = btn.closest(".cart-item");
      if (!article) return;
      const id = article.dataset.productId;

      btn.onclick = () => eliminarItem(id);
    });
  }

  // ==========================
  // Cupones de descuento
  // ==========================

  const couponForm = document.querySelector("#cart-coupon-form");
  const couponInput = document.querySelector("#coupon-code");

  if (couponForm && couponInput) {
    couponForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const code = couponInput.value.trim().toUpperCase();

      if (!code) {
        descuentoActual = 0;
        alert("No ingresaste ningún código.");
      } else if (code === "RETRO10") {
        descuentoActual = subtotalActual * 0.10;
        alert("Se aplicó un descuento del 10% 🎉");
      } else if (code === "RETRO20") {
        descuentoActual = subtotalActual * 0.20;
        alert("Se aplicó un descuento del 20% 🎮");
      } else {
        descuentoActual = 0;
        alert("Código no válido. Intenta con RETRO10 o RETRO20.");
      }

      actualizarUIResumen();
    });
  }

  // ==========================
  // Guardar PEDIDO al finalizar compra
  // ==========================

  const checkoutBtn = document.querySelector(".checkout-btn");

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const totalFinal = subtotalActual - descuentoActual;

      if (!cart || cart.length === 0 || totalFinal <= 0) {
        alert(
          "Tu carrito está vacío o el total es 0. Agrega productos antes de finalizar la compra."
        );
        return;
      }

      // 1) Cargar pedidos/detalles previos del usuario (en localStorage)
      const pedidosGuardados = JSON.parse(
        localStorage.getItem("pedidos_usuario") || "[]"
      );
      const detallesGuardados = JSON.parse(
        localStorage.getItem("detalles_pedido_usuario") || "[]"
      );

      // 2) Generar IDs (simple, pero únicos en el navegador)
      const nuevoPedidoId =
        pedidosGuardados.length > 0
          ? pedidosGuardados[pedidosGuardados.length - 1].id_pedido + 1
          : 1001; // partimos de 1001 para no chocar con los de pedido.json

      // 3) Crear objeto pedido (similar a pedido.json)
      const ahora = new Date();
      const fechaIso = ahora.toISOString(); // para guardar crudo
      const codigoPedido = `RV-${nuevoPedidoId}`;

      const nuevoPedido = {
        id_pedido: nuevoPedidoId,
        codigo: codigoPedido,
        // si en tu pedido.json tienes usuario_id, puedes simular uno fijo:
        usuario_id: 1,
        fecha: fechaIso,
        estado: "Procesando",
        total: Number(totalFinal.toFixed(2))
      };

      // 4) Crear detalles de pedido (similar a detalle_pedido.json)
      let ultimoIdDetalle =
        detallesGuardados.length > 0
          ? detallesGuardados[detallesGuardados.length - 1].id_detalle
          : 0;

      const nuevosDetalles = cart.map((item) => {
        const producto = productosPorId.get(Number(item.id_producto));
        if (!producto) return null;

        const precioUnit = producto.precio;
        const subtotalLinea = precioUnit * item.cantidad;

        ultimoIdDetalle += 1;

        return {
          id_detalle: ultimoIdDetalle,
          pedido_id: nuevoPedidoId,
          producto_id: producto.id_producto,
          cantidad: item.cantidad,
          precio_unitario: precioUnit,
          subtotal: Number(subtotalLinea.toFixed(2))
        };
      }).filter(Boolean);

      // 5) Guardar todo en localStorage
      pedidosGuardados.push(nuevoPedido);
      detallesGuardados.push(...nuevosDetalles);

      localStorage.setItem("pedidos_usuario", JSON.stringify(pedidosGuardados));
      localStorage.setItem(
        "detalles_pedido_usuario",
        JSON.stringify(detallesGuardados)
      );

      // 6) Mensaje al usuario
      alert(
        `¡Gracias por tu compra! 🕹️\n` +
          `Código de pedido: ${codigoPedido}\n` +
          `Total pagado: $${totalFinal.toFixed(2)}`
      );

      // 7) Limpiar carrito
      localStorage.removeItem("carrito");
      updateCartBadge(); // viene de app.js

      // 8) Redirigir (puedes cambiar a catalogo.html si prefieres)
      window.location.href = "perfil.html";
    });
  }

  // ==========================
  // Carga inicial de productos y render
  // ==========================

  fetch("./assets/json/producto.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Error al cargar producto.json");
      }
      return response.json();
    })
    .then((productos) => {
      productos.forEach((p) => {
        productosPorId.set(Number(p.id_producto), p);
      });

      console.log("Productos para el carrito:", productos);
      console.log("Carrito leído en carrito.html:", cart);

      renderCarrito();
    })
    .catch((error) => {
      console.error("Error cargando productos para el carrito:", error);
      itemsContainer.innerHTML = `
        <p class="cart-error">
          No se pudo cargar el carrito. Intenta recargar la página.
        </p>
      `;
      subtotalActual = 0;
      descuentoActual = 0;
      actualizarUIResumen();
    });
});
