const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId || !username) {
  window.location.href = "login.html";
}

mountSidebar("inicio");

const API = "http://localhost:3000";

const welcomeTitle = document.getElementById("welcomeTitle");
const statVisitados = document.getElementById("statVisitados");
const statIntereses = document.getElementById("statIntereses");
const statPlanes = document.getElementById("statPlanes");
const countryInfo = document.getElementById("countryInfo");

welcomeTitle.textContent = `Bienvenido, ${username}`;

const countryCoordinates = {
  mexico: [23.6345, -102.5528],
  espana: [40.4637, -3.7492],
  japon: [36.2048, 138.2529],
  corea_del_sur: [35.9078, 127.7669],
  italia: [41.8719, 12.5674],
  francia: [46.2276, 2.2137],
  alemania: [51.1657, 10.4515],
  brasil: [-14.235, -51.9253],
  canada: [56.1304, -106.3468],
  peru: [-9.19, -75.0152],
  argentina: [-38.4161, -63.6167],
  chile: [-35.6751, -71.543],
  colombia: [4.5709, -74.2973],
  costa_rica: [9.7489, -83.7534],
  panama: [8.538, -80.7821],
  estados_unidos: [37.0902, -95.7129],
  portugal: [39.3999, -8.2245],
  reino_unido: [55.3781, -3.436],
  irlanda: [53.1424, -7.6921],
  paises_bajos: [52.1326, 5.2913],
  belgica: [50.5039, 4.4699],
  suiza: [46.8182, 8.2275],
  austria: [47.5162, 14.5501],
  grecia: [39.0742, 21.8243],
  turquia: [38.9637, 35.2433],
  egipto: [26.8206, 30.8025],
  marruecos: [31.7917, -7.0926],
  sudafrica: [-30.5595, 22.9375],
  kenia: [-0.0236, 37.9062],
  india: [20.5937, 78.9629],
  china: [35.8617, 104.1954],
  tailandia: [15.87, 100.9925],
  vietnam: [14.0583, 108.2772],
  indonesia: [-0.7893, 113.9213],
  singapur: [1.3521, 103.8198],
  malasia: [4.2105, 101.9758],
  australia: [-25.2744, 133.7751],
  nueva_zelanda: [-40.9006, 174.886],
  emiratos_arabes_unidos: [23.4241, 53.8478],
  qatar: [25.3548, 51.1839],
  noruega: [60.472, 8.4689],
  suecia: [60.1282, 18.6435],
  dinamarca: [56.2639, 9.5018],
  finlandia: [61.9241, 25.7482],
  polonia: [51.9194, 19.1451],
  republica_checa: [49.8175, 15.473],
  hungria: [47.1625, 19.5033],
  croacia: [45.1, 15.2],
  islandia: [64.9631, -19.0208],
  filipinas: [12.8797, 121.774],
};

let mapInstance = null;
let catalogoPaises = [];
let paisesVisitadosIds = new Set();
let markersByPaisId = new Map();
let paisSeleccionado = null;
let paisSeleccionadoId = null;

function obtenerRutaBandera(slug) {
  return `../assets/banderas/${slug}.jpg`;
}

function escaparHTML(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function crearIconoMarcador(visitado, seleccionado = false) {
  return L.divIcon({
    className: "custom-country-marker-wrapper",
    html: `
      <div class="custom-country-marker ${visitado ? "visited" : "not-visited"} ${seleccionado ? "selected" : ""}">
        <div class="custom-country-marker-inner"></div>
      </div>
    `,
    iconSize: seleccionado ? [30, 30] : [24, 24],
    iconAnchor: seleccionado ? [15, 15] : [12, 12],
    popupAnchor: [0, -10],
    tooltipAnchor: [10, -8],
  });
}

function crearTooltipRapido(pais, visitado) {
  return `
    <div class="map-tooltip-content">
      <strong>${escaparHTML(pais.nombre)}</strong><br>
      <span>${escaparHTML(pais.continente)}</span><br>
      <small>${visitado ? "Visitado" : "No visitado"}</small>
    </div>
  `;
}

function renderCountryInfo(pais) {
  const visitado = paisesVisitadosIds.has(pais.id);
  const bandera = obtenerRutaBandera(pais.slug);

  countryInfo.innerHTML = `
    <div class="country-flag-wrap">
      <img
        src="${bandera}"
        alt="Bandera de ${escaparHTML(pais.nombre)}"
        class="country-flag-large"
        onerror="this.src='../assets/banderas/default.jpg'"
      />
    </div>

    <h3>${escaparHTML(pais.nombre)}</h3>

    <p><strong>Continente:</strong> ${escaparHTML(pais.continente)}</p>
    <p><strong>Idioma principal:</strong> ${escaparHTML(pais.idioma_principal)}</p>
    <p><strong>Tipo de destino:</strong> ${escaparHTML(pais.tipo_destino)}</p>
    <p><strong>Costo estimado:</strong> ${escaparHTML(pais.costo_estimado)}</p>
    <p><strong>Clima:</strong> ${escaparHTML(pais.clima_predominante)}</p>
    <p><strong>Experiencias:</strong> ${escaparHTML(pais.experiencias)}</p>

    <p class="country-status ${visitado ? "visited" : "not-visited"}">
      ${visitado ? "Ya marcaste este país como visitado" : "Este país aún no está marcado como visitado"}
    </p>

    <div class="dashboard-actions">
      <button id="toggleVisitadoBtn">
        ${visitado ? "Desmarcar como visitado" : "Marcar como visitado"}
      </button>
      <button id="goGenerarPlanBtn">Generar plan</button>
    </div>
  `;

  const toggleVisitadoBtn = document.getElementById("toggleVisitadoBtn");
  const goGenerarPlanBtn = document.getElementById("goGenerarPlanBtn");

  toggleVisitadoBtn?.addEventListener("click", async () => {
    await togglePaisVisitadoDesdePanel(pais);
  });

  goGenerarPlanBtn?.addEventListener("click", () => {
    window.location.href = "nuevoViaje.html";
  });
}

async function getJSON(url) {
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Error cargando datos");
  }

  return data;
}

async function loadVisitados() {
  const visitados = await getJSON(`${API}/paises/${userId}`);
  paisesVisitadosIds = new Set(visitados.visitados.map((item) => item.pais_id));
}

async function loadStats() {
  const [visitados, intereses, planes] = await Promise.all([
    getJSON(`${API}/paises/${userId}`),
    getJSON(`${API}/intereses/${userId}`),
    getJSON(`${API}/planes/${userId}`),
  ]);

  statVisitados.textContent = visitados.visitados.length;
  statIntereses.textContent = intereses.intereses.length;
  statPlanes.textContent = planes.planes.length;

  paisesVisitadosIds = new Set(visitados.visitados.map((item) => item.pais_id));
}

function actualizarMarcador(paisId) {
  const marker = markersByPaisId.get(paisId);
  if (!marker) return;

  const pais = catalogoPaises.find((item) => item.id === paisId);
  if (!pais) return;

  const visitado = paisesVisitadosIds.has(paisId);
  const seleccionado = paisSeleccionadoId === paisId;

  marker.setIcon(crearIconoMarcador(visitado, seleccionado));
  marker.bindTooltip(crearTooltipRapido(pais, visitado), {
    direction: "top",
    offset: [0, -10],
    opacity: 0.95,
  });
}

function actualizarTodosLosMarcadores() {
  catalogoPaises.forEach((pais) => {
    actualizarMarcador(pais.id);
  });
}

function seleccionarPaisEnMapa(pais) {
  paisSeleccionado = pais;
  paisSeleccionadoId = pais.id;

  actualizarTodosLosMarcadores();
  renderCountryInfo(pais);

  const slugNormalizado = pais.slug.replace(/-/g, "_");
  const coords = countryCoordinates[slugNormalizado];

  if (coords && mapInstance) {
    mapInstance.flyTo(coords, 4, {
      duration: 1.2,
    });
  }
}

async function guardarPaisVisitado(pais) {
  const response = await fetch(`${API}/paises`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId,
      paisId: pais.id,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo guardar el país");
  }

  paisesVisitadosIds.add(pais.id);
}

async function eliminarPaisVisitado(pais) {
  const response = await fetch(`${API}/paises`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId,
      paisId: pais.id,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo eliminar el país");
  }

  paisesVisitadosIds.delete(pais.id);
}

async function togglePaisVisitadoDesdePanel(pais) {
  try {
    const visitado = paisesVisitadosIds.has(pais.id);

    if (visitado) {
      await eliminarPaisVisitado(pais);
    } else {
      await guardarPaisVisitado(pais);
    }

    await loadStats();
    actualizarMarcador(pais.id);

    if (paisSeleccionado && paisSeleccionado.id === pais.id) {
      renderCountryInfo(pais);
    }
  } catch (error) {
    console.error("Error actualizando país visitado desde panel:", error);
  }
}

async function initMap() {
  mapInstance = L.map("mainMap", {
    zoomControl: true,
  }).setView([20, 0], 2);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(mapInstance);

  const catalogo = await getJSON(`${API}/paises-catalogo`);
  catalogoPaises = catalogo.paises;

  catalogoPaises.forEach((pais) => {
    const slugNormalizado = pais.slug.replace(/-/g, "_");
    const coords = countryCoordinates[slugNormalizado];

    if (!coords) return;

    const visitado = paisesVisitadosIds.has(pais.id);

    const marker = L.marker(coords, {
      icon: crearIconoMarcador(visitado, false),
    }).addTo(mapInstance);

    marker.bindPopup(`
      <strong>${escaparHTML(pais.nombre)}</strong><br>
      ${escaparHTML(pais.continente)}<br>
      <small>${escaparHTML(pais.tipo_destino)}</small>
    `);

    marker.bindTooltip(crearTooltipRapido(pais, visitado), {
      direction: "top",
      offset: [0, -10],
      opacity: 0.95,
    });

    marker.on("click", () => {
      seleccionarPaisEnMapa(pais);
    });

    markersByPaisId.set(pais.id, marker);
  });
}

async function initDashboard() {
  try {
    await loadVisitados();
    await loadStats();
    await initMap();
  } catch (error) {
    console.error("Error cargando dashboard:", error);
    countryInfo.innerHTML = `
      <p class="country-info-empty">No se pudo cargar el mapa o la información del dashboard.</p>
    `;
  }
}

initDashboard();