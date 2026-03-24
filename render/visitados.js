const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId || !username) {
  window.location.href = "login.html";
}
mountSidebar("visitados");
const API_URL = "http://localhost:3000";

const lista = document.getElementById("listaPaises");
const mensaje = document.getElementById("mensaje");
const buscador = document.getElementById("buscador");
const contador = document.getElementById("contador");
const backBtn = document.getElementById("backBtn");

let catalogoPaises = [];
let paisesVisitadosIds = new Set();

function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.style.color = esError ? "var(--color-error)" : "var(--color-exito)";

  setTimeout(() => {
    mensaje.textContent = "";
  }, 2500);
}

function obtenerRutaBandera(slug) {
  return `../assets/banderas/${slug}.jpg`;
}

async function cargarCatalogoPaises() {
  const response = await fetch(`${API_URL}/paises-catalogo`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo cargar el catálogo de países");
  }

  return data.paises;
}

async function cargarPaisesVisitados() {
  const response = await fetch(`${API_URL}/paises/${userId}`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudieron cargar los países visitados");
  }

  return data.visitados;
}

function crearCardPais(pais) {
  const card = document.createElement("div");
  card.className = "card-pais";
  card.dataset.nombre = pais.nombre.toLowerCase();

  const checked = paisesVisitadosIds.has(pais.id);

  card.innerHTML = `
    <div class="card-header">
      <img 
        src="${obtenerRutaBandera(pais.slug)}" 
        alt="Bandera de ${pais.nombre}"
        onerror="this.src='../assets/banderas/default.jpg'"
      />
      <div>
        <div class="nombre-pais">${pais.nombre}</div>
        <div class="meta"><strong>Continente:</strong> ${pais.continente}</div>
      </div>
    </div>

    <div class="meta"><strong>Idioma principal:</strong> ${pais.idioma_principal}</div>
    <div class="meta"><strong>Tipo de destino:</strong> ${pais.tipo_destino}</div>
    <div class="meta"><strong>Costo estimado:</strong> ${pais.costo_estimado}</div>
    <div class="meta"><strong>Clima:</strong> ${pais.clima_predominante}</div>
    <div class="meta"><strong>Experiencias:</strong> ${pais.experiencias}</div>

    <div class="checkbox-row">
      <label>
        <input
          type="checkbox"
          class="checkbox-pais"
          data-pais-id="${pais.id}"
          ${checked ? "checked" : ""}
        />
        Ya lo visité
      </label>
    </div>
  `;

  return card;
}

function renderizarPaises(paises) {
  lista.innerHTML = "";

  if (paises.length === 0) {
    lista.innerHTML = "<p>No se encontraron países.</p>";
    contador.textContent = "0 países mostrados";
    return;
  }

  paises.forEach((pais) => {
    const card = crearCardPais(pais);
    lista.appendChild(card);
  });

  contador.textContent = `${paises.length} países mostrados`;
}

function filtrarPaises() {
  const texto = buscador.value.trim().toLowerCase();

  const filtrados = catalogoPaises.filter((pais) => {
    return (
      pais.nombre.toLowerCase().includes(texto) ||
      pais.continente.toLowerCase().includes(texto) ||
      pais.idioma_principal.toLowerCase().includes(texto) ||
      pais.tipo_destino.toLowerCase().includes(texto) ||
      pais.clima_predominante.toLowerCase().includes(texto) ||
      pais.experiencias.toLowerCase().includes(texto)
    );
  });

  renderizarPaises(filtrados);
}

async function guardarPaisVisitado(paisId, checkbox) {
  try {
    checkbox.disabled = true;

    const response = await fetch(`${API_URL}/paises`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        paisId,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudo guardar el país");
    }

    paisesVisitadosIds.add(Number(paisId));
    mostrarMensaje("País guardado correctamente");
  } catch (error) {
    checkbox.checked = false;
    mostrarMensaje(error.message, true);
  } finally {
    checkbox.disabled = false;
  }
}

async function eliminarPaisVisitado(paisId, checkbox) {
  try {
    checkbox.disabled = true;

    const response = await fetch(`${API_URL}/paises`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        paisId,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudo eliminar el país");
    }

    paisesVisitadosIds.delete(Number(paisId));
    mostrarMensaje("País eliminado correctamente");
  } catch (error) {
    checkbox.checked = true;
    mostrarMensaje(error.message, true);
  } finally {
    checkbox.disabled = false;
  }
}

async function inicializarVista() {
  try {
    if (username) {
      mostrarMensaje(`Bienvenido, ${username}. Cargando países...`);
    }

    const [catalogo, visitados] = await Promise.all([
      cargarCatalogoPaises(),
      cargarPaisesVisitados(),
    ]);

    catalogoPaises = catalogo;
    paisesVisitadosIds = new Set(visitados.map((item) => item.pais_id));

    renderizarPaises(catalogoPaises);
    mostrarMensaje("Países cargados correctamente");
  } catch (error) {
    console.error(error);
    mostrarMensaje(error.message || "Error cargando datos", true);
  }
}

lista.addEventListener("change", async (e) => {
  if (!e.target.classList.contains("checkbox-pais")) {
    return;
  }

  const checkbox = e.target;
  const paisId = Number(checkbox.dataset.paisId);

  if (checkbox.checked) {
    await guardarPaisVisitado(paisId, checkbox);
  } else {
    await eliminarPaisVisitado(paisId, checkbox);
  }
});

buscador.addEventListener("input", filtrarPaises);

backBtn.addEventListener("click", () => {
  window.location.href = "app.html";
});

inicializarVista();