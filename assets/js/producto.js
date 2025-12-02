// assets/js/producto.js
// Lógica de la página de detalle de producto

document.addEventListener("DOMContentLoaded", () => {
    // 1. Referencias al DOM (igual que hacías con contenedor, btn_event, etc.)
    const breadcrumbCurrent = document.querySelector("#breadcrumb-current");
    const thumbsContainer = document.querySelector("#product-thumbs");
    const productImage = document.querySelector("#product-main-image");
    const productCategory = document.querySelector("#product-category");
    const productTitle = document.querySelector("#product-title");
    const productPrice = document.querySelector("#product-price");
    const productDescription = document.querySelector("#product-description");
    const productCondition = document.querySelector("#product-condition");
    const productIncludes = document.querySelector("#product-includes");
    const addToCartBtn = document.querySelector("#product-add-to-cart");
    const favoriteBtn = document.querySelector("#product-favorite");

    // 2. Obtener el ID desde la URL: producto.html?id=1
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    const productId = idParam ? Number(idParam) : null;

    if (!productId) {
        // Si no hay id en la URL, mostramos un mensaje básico y salimos
        console.warn("No se proporcionó un id de producto en la URL");
        if (productTitle) productTitle.textContent = "Producto no encontrado";
        return;
    }

    // 3. Cargar el JSON de productos (igual que en catálogo)
    fetch("./assets/json/producto.json")
        .then((response) => {
            if (!response.ok) {
                throw new Error("Error al cargar producto.json");
            }
            return response.json();
        })
        .then((data) => {
            console.log("Productos cargados en producto.html:", data);

            // 4. Buscar el producto específico usando find (como tu libros_find)
            const producto = data.find(
                (item) => item.id_producto === productId
            );

            if (!producto) {
                console.warn("No se encontró el producto con id:", productId);
                if (productTitle) productTitle.textContent = "Producto no encontrado";
                return;
            }

            // 5. Rellenar el HTML con la info del producto

            // Migas de pan (último segmento)
            if (breadcrumbCurrent) {
                breadcrumbCurrent.textContent = producto.titulo;
            }

            // Imagen principal
            if (productImage) {
                productImage.src = `assets/img/${producto.imagen_principal}`;
                productImage.alt = producto.titulo;
            }

            // --- Miniaturas / galería ---
            if (thumbsContainer) {
                // Si el JSON trae un array "galeria", lo usamos.
                // Si no, usamos al menos la imagen principal.
                const imagenesGaleria =
                Array.isArray(producto.galeria) && producto.galeria.length > 0
                    ? producto.galeria
                    : [producto.imagen_principal];

                // Limpiamos lo que hubiera en el HTML
                thumbsContainer.innerHTML = "";

                imagenesGaleria.forEach((filename, index) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className =
                    "product-thumb" + (index === 0 ? " product-thumb--active" : "");

                button.innerHTML = `
                    <img
                    src="assets/img/${filename}"
                    alt="${producto.titulo} ${index + 1}"
                    class="product-thumb__img"
                    />
                `;

                // Evento: al hacer clic, cambiamos la imagen principal
                button.addEventListener("click", () => {
                    productImage.src = `assets/img/${filename}`;

                    // Actualizar la miniatura activa
                    document
                    .querySelectorAll(".product-thumb")
                    .forEach((btn) => btn.classList.remove("product-thumb--active"));

                    button.classList.add("product-thumb--active");
                });

                thumbsContainer.appendChild(button);
                });
            }


            // Categoría (usamos plataforma + año)
            if (productCategory) {
                productCategory.textContent = `${producto.plataforma} · ${producto.anio_lanzamiento}`;
            }

            // Título
            if (productTitle) {
                productTitle.textContent = producto.titulo;
            }

            // Precio
            if (productPrice) {
                productPrice.textContent = `$${producto.precio.toFixed(2)}`;
            }

            // Descripción
            if (productDescription) {
                productDescription.textContent = producto.descripcion;
            }

            // Condición / estado del producto
            if (productCondition) {
                productCondition.textContent = producto.estado_producto;
            }


            // Qué incluye (ahora desde JSON)
            if (productIncludes) {
                // Si el producto trae un arreglo "incluye", lo usamos
                if (Array.isArray(producto.incluye) && producto.incluye.length > 0) {
                    // Limpiamos lo que venía quemado en el HTML
                    productIncludes.innerHTML = "";

                    // Por cada item del arreglo, creamos un <li>
                    producto.incluye.forEach((item) => {
                        const li = document.createElement("li");
                        li.textContent = item;
                        productIncludes.appendChild(li);
                    });
                } else {
                    // Si por alguna razón no hay "incluye" en el JSON,
                    // dejamos un mensaje genérico
                    productIncludes.innerHTML = `
                         <li>Consulta la descripción para más detalles del contenido.</li>
                            `;
                    }
            }


            // Botón "Agregar al carrito": guardamos el id en data-attribute
            if (addToCartBtn) {
                addToCartBtn.dataset.productId = String(producto.id_producto);
                if (typeof enlazarBotonesCarrito === "function") {
                    enlazarBotonesCarrito();
                }
            }

            // Botón "Mis Favoritos"
            if (favoriteBtn) {
                favoriteBtn.dataset.favId = String(producto.id_producto);
                if (typeof enlazarBotonesFavoritos === "function") {
                    enlazarBotonesFavoritos();
                }
            }
        })
        .catch((error) => {
            console.error("Error en producto.js:", error);
            if (productTitle) {
                productTitle.textContent = "Error al cargar el producto";
            }
        });
});

