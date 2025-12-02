// assets/js/catalogo.js

document.addEventListener("DOMContentLoaded", () => {
  console.log("catalogo.js cargado ✅");

  // ====== REFERENCIAS AL DOM, SEGÚN TU HTML ======
  const grid = document.querySelector("#catalog-products"); // div.catalog-grid
  const resultsCount = document.querySelector("#results-count");

  const form = document.querySelector("#filters-form");
  const filtersToggle = document.querySelector(".catalog-filters__toggle");
  const filtersPanel = document.querySelector(".catalog-filters__panel");

  const chipButtons = document.querySelectorAll(".catalog-header__chips .chip");
  const searchInput = document.querySelector(".catalog-search__input");

  if (!grid || !form) {
    console.warn("Faltan elementos de catálogo (grid o form) en catalogo.html");
    return; // sin esto no podemos seguir
  }

  const yearRange = form.querySelector('input[name="anio"]');

  let productosOriginales = [];
  let productosFiltrados = [];

  // ====== HELPERS ======
  function normalizarTexto(str) {
    return (str || "").toString().toLowerCase().trim();
  }

  function leerFiltros() {
    // checkboxes categoría
    const categoriasSeleccionadas = Array.from(
      form.querySelectorAll('input[name="categoria"]:checked')
    ).map((el) => el.value); // nes, sega, snes, atari

    // checkboxes marca
    const marcasSeleccionadas = Array.from(
      form.querySelectorAll('input[name="marca"]:checked')
    ).map((el) => el.value); // nintendo, sega, playstation

    // chip activo (NES / Sega Genesis / etc.)
    const chipActiva = document.querySelector(".chip.chip--active");
    let categoriaChip = "";
    if (chipActiva) {
      // usamos data-chip si existe, si no el texto
      categoriaChip =
        chipActiva.dataset.chip || chipActiva.textContent.toLowerCase();
      categoriaChip = categoriaChip.replace(/-/g, " "); // "sega-genesis" -> "sega genesis"
    }

    const anioMax = yearRange ? Number(yearRange.value) : 0;

    const textoBusqueda = searchInput
      ? normalizarTexto(searchInput.value)
      : "";

    return {
      categoriasSeleccionadas,
      marcasSeleccionadas,
      categoriaChip,
      anioMax,
      textoBusqueda,
    };
  }

  function pasaFiltros(producto, filtros) {
    const {
      categoriasSeleccionadas,
      marcasSeleccionadas,
      categoriaChip,
      anioMax,
      textoBusqueda,
    } = filtros;

    const categoriaProd = normalizarTexto(
      producto.categoria || producto.plataforma || ""
    );
    const marcaProd = normalizarTexto(producto.marca || "");
    const anioProd = Number(producto.anio_lanzamiento || producto.anio || 0);

    const titulo = normalizarTexto(producto.titulo);
    const descripcion = normalizarTexto(producto.descripcion);

    // 1) Filtro por chip de categoría
    let coincideChip = true;
    if (categoriaChip) {
      coincideChip =
        categoriaProd.includes(categoriaChip) ||
        categoriaChip.includes(categoriaProd);
    }

    // 2) Filtro por checkboxes de categoría
    let coincideCategorias = true;
    if (categoriasSeleccionadas.length) {
      coincideCategorias = categoriasSeleccionadas.some((cat) =>
        categoriaProd.includes(cat)
      );
    }

    // 3) Filtro por marca
    let coincideMarca = true;
    if (marcasSeleccionadas.length) {
      coincideMarca = marcasSeleccionadas.some((m) =>
        marcaProd.includes(m)
      );
    }

    // 4) Filtro por año (<= slider)
    let coincideAnio = true;
    if (anioMax && anioProd) {
      coincideAnio = anioProd <= anioMax;
    }

    // 5) Filtro por texto
    let coincideTexto = true;
    if (textoBusqueda) {
      coincideTexto =
        titulo.includes(textoBusqueda) || descripcion.includes(textoBusqueda);
    }

    return (
      coincideChip &&
      coincideCategorias &&
      coincideMarca &&
      coincideAnio &&
      coincideTexto
    );
  }

  function actualizarContador(lista) {
    if (!resultsCount) return;
    resultsCount.textContent = lista.length;
  }

  function renderProductos(lista) {
    if (!lista || !lista.length) {
      grid.innerHTML = `
        <p class="catalog-empty">
          No se encontraron productos con esos filtros. 🎮
        </p>
      `;
      actualizarContador([]);
      return;
    }

    grid.innerHTML = "";

    lista.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card product-card--catalog";

      card.innerHTML = `
        <a href="producto.html?id=${p.id_producto}" class="product-card__image-link">
          <img
            src="assets/img/${p.imagen_principal}"
            alt="${p.titulo}"
            class="product-card__image"
          />
        </a>

        <div class="product-card__body">
          <span class="product-card__category">
            ${p.plataforma || p.categoria || ""}
          </span>

          <h3 class="product-card__title">${p.titulo}</h3>

          <p class="product-card__price">
            $${Number(p.precio).toFixed(2)}
          </p>

          <div class="product-card__actions">
            <button
              class="button button--secondary product-card__button"
              type="button"
              data-product-id="${p.id_producto}">
              Add to Cart
            </button>
          </div>
        </div>
      `;

      grid.appendChild(card);
    });

    actualizarContador(lista);

    // Re-enlazar botones al carrito (usa app.js)
    if (typeof enlazarBotonesCarrito === "function") {
      enlazarBotonesCarrito();
    }
  }

  function aplicarFiltrosYRender() {
    productosFiltrados = productosOriginales.filter((p) =>
      pasaFiltros(p, leerFiltros())
    );
    renderProductos(productosFiltrados);
  }

  // ====== TOGGLE PANEL FILTROS (MOBILE) ======
  if (filtersToggle && filtersPanel) {
    filtersToggle.addEventListener("click", () => {
      const abierto = filtersPanel.classList.toggle(
        "catalog-filters__panel--open"
      );
      filtersToggle.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
  }

  // ====== EVENTOS DE FORMULARIO ======
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    aplicarFiltrosYRender();
  });

  form.addEventListener("reset", () => {
    // Esperamos a que el reset del navegador limpie los inputs
    setTimeout(() => {
      if (searchInput) searchInput.value = "";

      // Desactivar todos los chips y activar ninguno (o podrías activar "todos")
      chipButtons.forEach((c) => c.classList.remove("chip--active"));

      renderProductos(productosOriginales);
    }, 0);
  });

  // ====== CHIPS (NES, Sega, etc.) ======
  chipButtons.forEach((chip) => {
    chip.addEventListener("click", () => {
      chipButtons.forEach((c) => c.classList.remove("chip--active"));
      chip.classList.add("chip--active");
      aplicarFiltrosYRender();
    });
  });

  // ====== BUSCADOR EN TIEMPO REAL ======
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      aplicarFiltrosYRender();
    });
  }

  // ====== CARGA INICIAL DE PRODUCTOS ======
  fetch("./assets/json/producto.json")
    .then((resp) => {
      if (!resp.ok) throw new Error("Error al cargar producto.json");
      return resp.json();
    })
    .then((productos) => {
      productosOriginales = productos;
      productosFiltrados = productos;
      renderProductos(productosOriginales);
    })
    .catch((error) => {
      console.error("Error cargando productos para el catálogo:", error);
      grid.innerHTML = `
        <p class="catalog-error">
          No se pudo cargar el catálogo. Intenta recargar la página.
        </p>
      `;
      actualizarContador([]);
    });
});


