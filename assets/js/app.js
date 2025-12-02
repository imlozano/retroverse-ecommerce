// ===============================
// LÓGICA BÁSICA DE CARRITO
// ===============================

// Leer carrito desde localStorage
function loadCart() {
    try {
        const stored = localStorage.getItem("carrito");
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error("Error leyendo carrito:", error);
        return [];
    }
}

// Guardar carrito en localStorage
function saveCart(cart) {
    try {
        localStorage.setItem("carrito", JSON.stringify(cart));
    } catch (error) {
        console.error("Error guardando carrito:", error);
    }
}

// Actualizar badge del carrito
function updateCartBadge(cartFromParam) {
    const badge = document.querySelector("#cart-counter");
    if (!badge) return;

    const cart = cartFromParam || loadCart();
    //   const total = cart.reduce((acc, item) => acc + item.cantidad, 0);
    const total = cart.reduce((acc, item) => acc + (item.cantidad || 0), 0);

    badge.textContent = total;
}

// Agregar producto al carrito
function addToCart(productId, quantity = 1) {
    const id = Number(productId);
    if (!id) {
        console.warn("ID de producto inválido:", productId);
        return;
    }

    const cart = loadCart();
    //   const existing = cart.find((x) => x.id_producto === id);
    const idx = cart.findIndex((item) => item.id_producto === id);


    //   if (existing) {
    //     existing.cantidad += quantity;
    //   } else {
    //     cart.push({ id_producto: id, cantidad: quantity });
    //   }

    if (idx !== -1) {
        cart[idx].cantidad += 1;
    } else {
        cart.push({
            id_producto: id,
            cantidad: 1,
        });
    }

    saveCart(cart);
    updateCartBadge(cart);
    console.log(`Producto ${id} agregado al carrito.`);
}

// ===============================
// FAVORITOS: HELPERS BÁSICOS
// ===============================

const FAVORITES_KEY = "favoritos_usuario";

function loadFavorites() {
    try {
        const stored = localStorage.getItem(FAVORITES_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Error leyendo favoritos:", e);
        return [];
    }
}

function saveFavorites(favs) {
    try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
    } catch (e) {
        console.error("Error guardando favoritos:", e);
    }
}

function isFavorite(productId) {
    const id = Number(productId);
    return loadFavorites().includes(id);
}

function toggleFavorite(productId) {
    const id = Number(productId);
    if (!id) return;

    let favs = loadFavorites();
    if (favs.includes(id)) {
        favs = favs.filter((f) => f !== id);
    } else {
        favs.push(id);
    }
    saveFavorites(favs);
    return favs;
}


// ===============================
// ENLACE UNIVERSAL DE BOTONES
// ===============================
function enlazarBotonesCarrito(context = document) {
    const addToCartButtons = context.querySelectorAll("[data-product-id]");

    console.log("Botones encontrados:", addToCartButtons.length);

    addToCartButtons.forEach((btn) => {
        const id = btn.dataset.productId;
        btn.onclick = () => addToCart(id, 1);
    });
}

// ===============================
// ENLACE UNIVERSAL DE FAVORITOS
// ===============================
function enlazarBotonesFavoritos(context = document) {
  const favButtons = context.querySelectorAll("[data-fav-id]");

  console.log("Botones de favoritos encontrados:", favButtons.length);

  favButtons.forEach((btn) => {
    const id = Number(btn.dataset.favId);

    // Estado inicial (relleno / vacío)
    if (isFavorite(id)) {
      btn.classList.add("is-favorite");
    } else {
      btn.classList.remove("is-favorite");
    }

    btn.onclick = () => {
      const favs = toggleFavorite(id);
      const activo = favs.includes(id);

      if (activo) {
        btn.classList.add("is-favorite");
      } else {
        btn.classList.remove("is-favorite");
      }
    };
  });
}



// ===============================
// ENLACE UNIVERSAL DE BOTONES
// ===============================

// function enlazarBotonesCarrito() {
//   const addToCartButtons = document.querySelectorAll("[data-product-id]");

//   console.log("Botones encontrados:", addToCartButtons.length);

//   addToCartButtons.forEach((btn) => {
//     btn.onclick = () => addToCart(btn.dataset.productId, 1);
//   });
// //   addToCartButtons.forEach((btn) => {
// //     const productId = btn.dataset.productId;
// //     btn.onclick = () => addToCart(productId);
// //   });
// }

// ===============================
// INICIALIZACIÓN
// ===============================

document.addEventListener("DOMContentLoaded", () => {
    console.log("JS de carrito inicializado ✔");
    // ----------------- NAV: MENÚ HAMBURGUESA -----------------
    const menuBtn = document.querySelector(".site-header__menu-button");
    const nav = document.querySelector(".site-nav");

    if (menuBtn && nav) {
        menuBtn.addEventListener("click", () => {
            nav.classList.toggle("site-nav--open");
        });

        // Opcional: cerrar menú al hacer click en algún enlace
        nav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                nav.classList.remove("site-nav--open");
            });
        });
    }
    // 2. Pinta badge apenas cargue la página
    updateCartBadge();

    // 3. Enlaza botones que YA existan (por ejemplo en catálogo, producto)
    enlazarBotonesCarrito();

    //   // ----------------- NAV: ICONO DE BÚSQUEDA (LUPA) -----------------
    //   const searchButtons = document.querySelectorAll(
    //     ".site-header__icon-button--search"
    //   );

    //   searchButtons.forEach((btn) => {
    //     btn.addEventListener("click", () => {
    //       // Lo más sencillo: llevar al catálogo, donde están los filtros/buscador
    //       window.location.href = "catalogo.html";
    //       // Más adelante podemos pasar ?q=texto o abrir un overlay de búsqueda.
    //     });
    //   });

    // ==============================
    // INDEX: FEATURED PRODUCTS
    // ==============================
    //   const featuredContainer = document.querySelector("#featured-products");

    //   if (featuredContainer) {
    //     fetch("./assets/json/producto.json")
    //       .then((resp) => {
    //         if (!resp.ok) throw new Error("Error al cargar producto.json");
    //         return resp.json();
    //       })
    //       .then((productos) => {
    //         // Elige 4 productos destacados (por ejemplo, los 4 primeros)
    //         const destacados = productos.slice(0, 4);

    //         // Limpiamos cualquier card de ejemplo del HTML
    //         featuredContainer.innerHTML = "";

    //         destacados.forEach((p) => {
    //           const card = document.createElement("article");
    //           card.className = "product-card";

    //           card.innerHTML = `
    //             <a href="producto.html?id=${p.id_producto}" class="product-card__image-link">
    //               <img
    //                 src="assets/img/${p.imagen_principal}"
    //                 alt="${p.titulo}"
    //                 class="product-card__image"
    //               />
    //             </a>

    //             <div class="product-card__body">
    //               <span class="product-card__category">
    //                 ${p.plataforma || p.categoria || ""}
    //               </span>

    //               <h3 class="product-card__title">${p.titulo}</h3>

    //               <p class="product-card__price">
    //                 $${p.precio.toFixed(2)}
    //               </p>

    //               <button
    //                 class="button button--secondary product-card__button"
    //                 type="button"
    //                 data-product-id="${p.id_producto}">
    //                 Add to Cart
    //               </button>
    //             </div>
    //           `;

    //           featuredContainer.appendChild(card);
    //         });

    //         // Eventos "Add to Cart" en las cards destacadas
    //         featuredContainer
    //           .querySelectorAll(".product-card__button")
    //           .forEach((btn) => {
    //             btn.addEventListener("click", () => {
    //               const id = Number(btn.dataset.productId);
    //               agregarProductoDestacadoAlCarrito(id, productos);
    //             });
    //           });
    //       })
    //       .catch((err) => {
    //         console.error("Error en featured products:", err);
    //         featuredContainer.innerHTML = `
    //           <p class="cart-error">
    //             No se pudieron cargar los productos destacados. Intenta recargar la página.
    //           </p>
    //         `;
    //       });
    //   }
    // ==============================
    // INDEX: FEATURED PRODUCTS
    // ==============================
    const featuredContainer = document.querySelector("#featured-products");

    if (featuredContainer) {
        fetch("./assets/json/producto.json")
            .then((resp) => {
                if (!resp.ok) throw new Error("Error al cargar producto.json");
                return resp.json();
            })
            .then((productos) => {
                const destacados = productos.slice(0, 4);

                featuredContainer.innerHTML = "";

                destacados.forEach((p) => {
                    const card = document.createElement("article");
                    card.className = "product-card";

                    card.innerHTML = `
          <a href="producto.html?id=${p.id_producto}" class="product-card__image-link">
            <img
              src="assets/img/${p.imagen_principal}"
              alt="${p.titulo}"
              class="product-card__image"
            />
          </a>

          <div class="product-card__body">
            <div class="product-card__top-row">
             <span class="product-card__category">
              ${p.plataforma || p.categoria || ""}
            </span>

                <!-- Botón de favorito -->
                <button
                    type="button"
                    class="product-card__fav"
                    aria-label="Marcar como favorito"
                    data-fav-id="${p.id_producto}">
                                            
                    ♥
                </button>
            </div>


            <h3 class="product-card__title">${p.titulo}</h3>

            <p class="product-card__price">
              $${p.precio.toFixed(2)}
            </p>

            <button
              class="button button--secondary product-card__button"
              type="button"
              data-product-id="${p.id_producto}">
              Add to Cart
            </button>
          </div>
        `;

                    featuredContainer.appendChild(card);
                });

                // 👉 AHORA sí, cuando ya existen los botones en el DOM:
                // 👉 Botones de carrito
                enlazarBotonesCarrito(featuredContainer);
                // 👉 Botones de favoritos
                enlazarBotonesFavoritos(featuredContainer);

            })
            .catch((err) => {
                console.error("Error en featured products:", err);
                featuredContainer.innerHTML = `
        <p class="cart-error">
          No se pudieron cargar los productos destacados. Intenta recargar la página.
        </p>
      `;
            });
    }
    


    // Helper específico para index (usa los productos ya cargados arriba)
    function agregarProductoDestacadoAlCarrito(idProducto, listaProductos) {
        let cart = loadCart();
        const index = cart.findIndex((item) => item.id_producto === idProducto);

        if (index >= 0) {
            cart[index].cantidad += 1;
        } else {
            // Opcional: comprobar que el producto existe
            const prod = listaProductos.find((p) => p.id_producto === idProducto);
            if (!prod) {
                console.warn("Producto no encontrado para id:", idProducto);
                return;
            }

            cart.push({ id_producto: idProducto, cantidad: 1 });
        }

        saveCart(cart);
        alert("Producto añadido al carrito 🛒");
    }

    // ... y aquí sigue el resto de tu código de app.js

    //updateCartBadge();
    //enlazarBotonesCarrito(); // ← solo tomará los botones que ya existan
});
