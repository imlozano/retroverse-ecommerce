// assets/js/perfil.js

document.addEventListener("DOMContentLoaded", () => {
  console.log("perfil.js cargado ✅");

  // ====== DOM ======
  const ordersSection = document.querySelector(".profile-orders");
  const tabButtons = document.querySelectorAll(".profile-tab");
  const logoutBtn = document.querySelector(".profile-card__logout");

  // sección de favoritos
  const sectionFavoritos = document.querySelector("#profile-favorites");
  const favoritesList = document.querySelector("#favorites-list");

  if (!ordersSection) {
    console.warn("No se encontró .profile-orders en perfil.html");
    return;
  }

  // Reconstruimos el contenedor del listado para tener control total
  let tituloTexto = "Historial de Pedidos";
  const tituloExistente = ordersSection.querySelector(".profile-section-title");
  if (tituloExistente) {
    tituloTexto = tituloExistente.textContent.trim() || tituloTexto;
  }

  ordersSection.innerHTML = `
    <h2 class="profile-section-title">${tituloTexto}</h2>
    <div class="profile-orders__list" id="orders-list"></div>
  `;

  const ordersList = document.querySelector("#orders-list");

  // =========================
  // UTILIDADES DE FECHAS / PEDIDOS
  // =========================

  function formatearFecha(fechaStr) {
    if (!fechaStr) return "Fecha: No disponible";

    const normalizada = fechaStr.replace(" ", "T");
    const fecha = new Date(normalizada);

    if (isNaN(fecha.getTime())) {
      return `Fecha: ${fechaStr}`;
    }

    const opciones = {
      day: "2-digit",
      month: "short",
      year: "numeric",
    };

    return `Fecha: ${fecha.toLocaleDateString("es-CO", opciones)}`;
  }

  // 🔹 pedidos que vienen de pedido.json
  function normalizarPedidoDesdeJson(p) {
    const id = Number(p.id_pedido);
    return {
      id_pedido: id,
      codigo: p.codigo_pedido || `RV80-${String(id).padStart(4, "0")}`,
      fechaTexto: formatearFecha(p.fecha_pedido),
      estado: p.estado || "Sin estado",
      total: p.total ?? 0,
    };
  }

  // 🔹 pedidos que vienen de localStorage (pedidos_usuario)
  function normalizarPedidoDesdeLocalStorage(p) {
    const id = p.id_pedido != null ? Number(p.id_pedido) : null;
    const codigo =
      p.codigo_pedido ||
      p.codigo ||
      (id != null
        ? `RV-${String(id)}`
        : `RV80-${String(Date.now()).slice(-4)}`);

    const fechaFuente = p.fecha_creacion || p.fecha || null;

    return {
      id_pedido: id,
      codigo,
      fechaTexto: formatearFecha(fechaFuente),
      estado: p.estado || "Procesando",
      total: p.total ?? 0,
    };
  }

  // =========================
  // DETALLES DE PEDIDO
  // =========================

  async function mostrarDetallesPedido(idPedido, codigoVisible, totalPedido) {
    if (idPedido == null) {
      alert(
        `Este pedido (${codigoVisible}) no tiene un ID asociado.\n` +
          "Solo se registró el total, no hay detalles para mostrar."
      );
      return;
    }

    try {
      // 1) Cargar detalles "semilla" desde detalle_pedido.json
      let detallesJson = [];
      try {
        const respDetalles = await fetch("./assets/json/detalle_pedido.json");
        if (respDetalles.ok) {
          detallesJson = await respDetalles.json();
        }
      } catch (e) {
        console.warn("No se pudo cargar detalle_pedido.json:", e);
      }

      // 2) Cargar detalles de pedidos del usuario (localStorage)
      let detallesLocal = [];
      try {
        const raw = localStorage.getItem("detalles_pedido_usuario");
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) detallesLocal = arr;
        }
      } catch (e) {
        console.warn("Error leyendo detalles_pedido_usuario:", e);
      }

      // 3) Unir y filtrar por pedido_id
      const idNum = Number(idPedido);
      let detalles = [];

      if (Array.isArray(detallesJson)) {
        detalles = detallesJson.filter(
          (d) => Number(d.pedido_id) === idNum
        );
      }

      if (Array.isArray(detallesLocal)) {
        detalles = detalles.concat(
          detallesLocal.filter((d) => Number(d.pedido_id) === idNum)
        );
      }

      if (!detalles.length) {
        alert(
          `No se encontraron detalles para el pedido ${codigoVisible} (id ${idNum}).`
        );
        return;
      }

      // 4) Cargar productos para obtener los nombres
      let productos = [];
      try {
        const respProd = await fetch("./assets/json/producto.json");
        if (respProd.ok) {
          productos = await respProd.json();
        }
      } catch (e) {
        console.warn("Error cargando producto.json:", e);
      }

      // 5) Construir líneas legibles
      const lineas = detalles.map((d) => {
        const prod = productos.find(
          (p) => Number(p.id_producto) === Number(d.producto_id)
        );

        const nombre = prod ? prod.titulo : `Producto #${d.producto_id}`;
        const cantidad = d.cantidad ?? 1;
        const precio = d.precio_unitario ?? (prod ? prod.precio : 0);
        const subtotal = d.subtotal ?? precio * cantidad;

        return `• ${nombre} (x${cantidad}) — $${subtotal.toFixed(2)}`;
      });

      const totalCalculado = detalles.reduce((acc, d) => {
        const cantidad = d.cantidad ?? 1;
        const precio = d.precio_unitario ?? 0;
        const sub = d.subtotal ?? precio * cantidad;
        return acc + sub;
      }, 0);

      const totalTexto =
        totalPedido != null
          ? `$${Number(totalPedido).toFixed(2)}`
          : `$${totalCalculado.toFixed(2)}`;

      alert(
        `Detalle del pedido ${codigoVisible}\n\n` +
          lineas.join("\n") +
          `\n\nTotal registrado: ${totalTexto}`
      );
    } catch (error) {
      console.error("Error cargando detalles de pedido:", error);
      alert(
        `No se pudieron cargar los detalles del pedido ${codigoVisible}. ` +
          "Intenta de nuevo más tarde."
      );
    }
  }

  // Construye el HTML de una card de pedido
  function crearCardPedido(pedidoNormalizado) {
    const { id_pedido, codigo, fechaTexto, estado, total } = pedidoNormalizado;

    const article = document.createElement("article");
    article.className = "order-card";

    if (id_pedido != null) {
      article.dataset.pedidoId = String(id_pedido);
    }

    article.innerHTML = `
      <div class="order-card__icon">📦</div>
      <div class="order-card__info">
        <p class="order-card__id">Pedido #${codigo}</p>
        <p class="order-card__meta">
          ${fechaTexto} · Estado: ${estado} · Total: $${total.toFixed(2)}
        </p>
      </div>
      <button class="order-card__details" type="button">
        Ver Detalles
      </button>
    `;

    const detailsBtn = article.querySelector(".order-card__details");
    detailsBtn.addEventListener("click", () => {
      mostrarDetallesPedido(id_pedido, codigo, total);
    });

    return article;
  }

  // =========================
  // CARGA DE PEDIDOS
  // =========================

  async function cargarPedidosDesdeJson() {
    try {
      const resp = await fetch("./assets/json/pedido.json");
      if (!resp.ok) throw new Error("Error HTTP " + resp.status);
      const pedidosJson = await resp.json();

      const pedidosNormalizados = pedidosJson.map(normalizarPedidoDesdeJson);
      return pedidosNormalizados;
    } catch (error) {
      console.error("Error cargando pedido.json:", error);
      return [];
    }
  }

  function cargarPedidosDesdeLocalStorage() {
    const data = localStorage.getItem("pedidos_usuario");
    if (!data) return [];

    try {
      const arr = JSON.parse(data);
      if (!Array.isArray(arr)) return [];
      return arr.map(normalizarPedidoDesdeLocalStorage);
    } catch (error) {
      console.error("Error parseando pedidos_usuario de localStorage:", error);
      return [];
    }
  }

  async function renderHistorialPedidos() {
    if (!ordersList) return;

    ordersList.innerHTML = `<p class="profile-loading">Cargando pedidos...</p>`;

    const [pedidosLocales, pedidosJson] = await Promise.all([
      cargarPedidosDesdeLocalStorage(),
      cargarPedidosDesdeJson(),
    ]);

    const todosLosPedidos = [...pedidosLocales, ...pedidosJson];

    console.log("Pedidos mostrados en perfil:", todosLosPedidos);

    if (todosLosPedidos.length === 0) {
      ordersList.innerHTML = `
        <p class="profile-empty">
          Sin pedidos guardados todavía. 🕹️
        </p>
      `;
      return;
    }

    ordersList.innerHTML = "";

    todosLosPedidos.forEach((p) => {
      const card = crearCardPedido(p);
      ordersList.appendChild(card);
    });
  }

  // =========================
  // FAVORITOS EN PERFIL
  // =========================

  function renderFavoritosEnPerfil() {
    if (!favoritesList) return;

    const favoritosIds = loadFavorites(); // helpers en app.js

    if (!favoritosIds.length) {
      favoritesList.innerHTML = `
        <p class="profile-empty">
          Aún no tienes favoritos. 💜<br />
          Ve al catálogo y marca productos con el corazón.
        </p>
      `;
      return;
    }

    fetch("./assets/json/producto.json")
      .then((resp) => {
        if (!resp.ok) throw new Error("Error al cargar producto.json");
        return resp.json();
      })
      .then((productos) => {
        const favoritos = productos.filter((p) =>
          favoritosIds.includes(Number(p.id_producto))
        );

        if (!favoritos.length) {
          favoritesList.innerHTML = `
            <p class="profile-empty">
              No se encontraron productos para tus favoritos actuales.
            </p>
          `;
          return;
        }

        favoritesList.innerHTML = "";

        favoritos.forEach((p) => {
          const art = document.createElement("article");
          art.className = "favorite-card";

          art.innerHTML = `
            <div class="favorite-card__info">
              <p class="favorite-card__title">${p.titulo}</p>
              <p class="favorite-card__meta">
                ${p.plataforma || ""} · ${p.anio_lanzamiento || ""}
              </p>
              <p class="favorite-card__price">$${p.precio.toFixed(2)}</p>
            </div>
            <a href="producto.html?id=${p.id_producto}" class="favorite-card__link">
              Ver producto
            </a>
          `;

          favoritesList.appendChild(art);
        });
      })
      .catch((err) => {
        console.error("Error cargando favoritos en perfil:", err);
        favoritesList.innerHTML = `
          <p class="profile-error">
            No se pudieron cargar tus favoritos. Intenta recargar la página.
          </p>
        `;
      });
  }

  // =========================
  // TABS
  // =========================

  function marcarTabActiva(tab) {
    tabButtons.forEach((btn) =>
      btn.classList.toggle("profile-tab--active", btn === tab)
    );
  }

  if (tabButtons.length) {
    tabButtons.forEach((tab) => {
      tab.addEventListener("click", () => {
        const label = tab.textContent.trim();

        marcarTabActiva(tab);

        if (label === "Mis pedidos") {
          ordersSection.hidden = false;
          if (sectionFavoritos) sectionFavoritos.hidden = true;
          renderHistorialPedidos();
        } else if (label === "Mis favoritos") {
          if (sectionFavoritos) sectionFavoritos.hidden = false;
          ordersSection.hidden = true;
          renderFavoritosEnPerfil();
        } else if (label === "Configuración") {
          ordersSection.hidden = true;
          if (sectionFavoritos) sectionFavoritos.hidden = true;

          ordersList.innerHTML = `
            <p class="profile-empty">
              Sección "Configuración" en construcción. ⚙️
            </p>
          `;
        }
      });
    });
  }

  // =========================
  // CERRAR SESIÓN (DEMO)
  // =========================

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      alert(
        "Sesión cerrada (demo).\nEn una app real aquí limpiarías la sesión y redirigirías al login."
      );
      window.location.href = "index.html";
    });
  }

  // =========================
  // EJECUCIÓN INICIAL
  // =========================

  renderHistorialPedidos();

  const tabPedidos = Array.from(tabButtons).find(
    (t) => t.textContent.trim() === "Mis pedidos"
  );
  if (tabPedidos) {
    marcarTabActiva(tabPedidos);
    ordersSection.hidden = false;
    if (sectionFavoritos) sectionFavoritos.hidden = true;
  }
});

