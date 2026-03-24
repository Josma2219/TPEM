const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId || !username) {
  window.location.href = "login.html";
}

mountSidebar("nuevoPlan");

const API = "http://localhost:3000";

const mensaje = document.getElementById("mensaje");
const generarBtn = document.getElementById("generarBtn");
const preferenciasBtn = document.getElementById("preferenciasBtn");
const verPlanesBtn = document.getElementById("verPlanesBtn");
const backBtn = document.getElementById("backBtn");
const loaderOverlay = document.getElementById("loaderOverlay");

const seleccionarPaisesBtn = document.getElementById("seleccionarPaisesBtn");
const presupuestoSelect = document.getElementById("presupuestoSelect");
const climaSelect = document.getElementById("climaSelect");
const interesSelect = document.getElementById("interesSelect");
const agregarInteresBtn = document.getElementById("agregarInteresBtn");
const interesesActuales = document.getElementById("interesesActuales");
const tipoViajeSelect = document.getElementById("tipoViajeSelect");

let interesesGuardados = [];

function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.style.color = esError ? "var(--color-error)" : "var(--color-exito)";
}

function limpiarMensajeDespues() {
  setTimeout(() => {
    mensaje.textContent = "";
  }, 2500);
}

function mostrarLoader() {
  loaderOverlay.classList.remove("hidden");
  document.body.classList.add("no-scroll");
}

function ocultarLoader() {
  loaderOverlay.classList.add("hidden");
  document.body.classList.remove("no-scroll");
}

function formatearInteres(interes) {
  const mapa = {
    gastronomia: "Gastronomía",
    historia: "Historia",
    arte: "Arte",
    museos: "Museos",
    arquitectura: "Arquitectura",
    "vida nocturna": "Vida nocturna",
    naturaleza: "Naturaleza",
    ecoturismo: "Ecoturismo",
    aventura: "Aventura",
    playa: "Playa",
    montana: "Montaña",
    tecnologia: "Tecnología",
    compras: "Compras",
    fotografia: "Fotografía",
    senderismo: "Senderismo",
    "cultura local": "Cultura local",
    islas: "Islas",
    "parques tematicos": "Parques temáticos",
  };

  return mapa[interes] || interes;
}

function renderizarInteresesActuales() {
  interesesActuales.innerHTML = "";

  if (!interesesGuardados.length) {
    interesesActuales.innerHTML = `
      <p style="margin: 0; color: var(--color-texto-suave);">
        No hay intereses seleccionados.
      </p>
    `;
    return;
  }

  interesesGuardados.forEach((interes) => {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.justifyContent = "space-between";
    row.style.alignItems = "center";
    row.style.gap = "10px";
    row.style.padding = "10px 12px";
    row.style.border = "1px solid var(--color-borde)";
    row.style.borderRadius = "12px";
    row.style.background = "var(--color-superficie)";

    row.innerHTML = `
      <span style="font-weight: 700;">${formatearInteres(interes)}</span>
      <button type="button" data-interes="${interes}" class="remove-interes-btn" style="min-width: 120px;">
        Quitar
      </button>
    `;

    interesesActuales.appendChild(row);
  });
}

async function cargarPreferencias() {
  const response = await fetch(`${API}/preferencias/${userId}`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudieron cargar las preferencias");
  }

  const pref = data.pref || {};

  presupuestoSelect.value = pref.presupuesto || "";
  climaSelect.value = pref.clima_preferido || "";
  tipoViajeSelect.value = pref.tipo_viaje || "";
}

async function cargarIntereses() {
  const response = await fetch(`${API}/intereses/${userId}`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudieron cargar los intereses");
  }

  interesesGuardados = data.intereses.map((item) => item.interes);
  renderizarInteresesActuales();
}

async function guardarPreferencia(payload, mensajeExito) {
  const response = await fetch(`${API}/guardar_preferencias`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: userId,
      ...payload,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo guardar la preferencia");
  }

  mostrarMensaje(mensajeExito);
  limpiarMensajeDespues();
}

async function guardarInteres(interes) {
  const response = await fetch(`${API}/guardar_interes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: userId,
      interes,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo guardar el interés");
  }
}

async function eliminarInteres(interes) {
  const response = await fetch(`${API}/intereses`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: userId,
      interes,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo eliminar el interés");
  }
}

async function agregarInteresDesdeVista() {
  const interes = interesSelect.value;

  if (!interes) {
    mostrarMensaje("Selecciona un interés primero", true);
    limpiarMensajeDespues();
    return;
  }

  if (interesesGuardados.includes(interes)) {
    mostrarMensaje("Ese interés ya está agregado", true);
    limpiarMensajeDespues();
    return;
  }

  try {
    agregarInteresBtn.disabled = true;

    await guardarInteres(interes);
    interesesGuardados.push(interes);
    renderizarInteresesActuales();

    interesSelect.value = "";
    mostrarMensaje("Interés agregado correctamente");
    limpiarMensajeDespues();
  } catch (error) {
    console.error("Error agregando interés:", error);
    mostrarMensaje(error.message || "No se pudo agregar el interés", true);
    limpiarMensajeDespues();
  } finally {
    agregarInteresBtn.disabled = false;
  }
}

async function quitarInteresDesdeVista(interes) {
  try {
    await eliminarInteres(interes);
    interesesGuardados = interesesGuardados.filter((item) => item !== interes);
    renderizarInteresesActuales();

    mostrarMensaje("Interés eliminado correctamente");
    limpiarMensajeDespues();
  } catch (error) {
    console.error("Error eliminando interés:", error);
    mostrarMensaje(error.message || "No se pudo eliminar el interés", true);
    limpiarMensajeDespues();
  }
}

async function generarPlan() {
  try {
    generarBtn.disabled = true;
    preferenciasBtn.disabled = true;
    verPlanesBtn.disabled = true;
    backBtn.disabled = true;
    seleccionarPaisesBtn.disabled = true;
    agregarInteresBtn.disabled = true;
    generarBtn.textContent = "Generando...";

    mostrarLoader();

    const response = await fetch(`${API}/generar-plan/${userId}`, {
      method: "POST",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudo generar el plan");
    }

    ocultarLoader();

    const planId = data.plan?.id;

    if (!planId) {
      throw new Error("No se recibió el id del plan generado");
    }

    window.location.href = `planGenerado.html?id=${planId}`;
  } catch (error) {
    console.error("Error generando plan:", error);
    ocultarLoader();
    mostrarMensaje(error.message || "Error al generar el plan", true);

    generarBtn.disabled = false;
    preferenciasBtn.disabled = false;
    verPlanesBtn.disabled = false;
    backBtn.disabled = false;
    seleccionarPaisesBtn.disabled = false;
    agregarInteresBtn.disabled = false;
    generarBtn.textContent = "Generar plan";
  }
}

async function inicializarVista() {
  try {
    await Promise.all([cargarPreferencias(), cargarIntereses()]);
  } catch (error) {
    console.error("Error inicializando nuevo viaje:", error);
    mostrarMensaje(error.message || "No se pudo cargar la información actual", true);
  }
}

presupuestoSelect.addEventListener("change", async () => {
  try {
    if (!presupuestoSelect.value) return;

    await guardarPreferencia(
      { presupuesto: presupuestoSelect.value },
      "Presupuesto actualizado"
    );
  } catch (error) {
    console.error(error);
    mostrarMensaje(error.message || "No se pudo actualizar el presupuesto", true);
    limpiarMensajeDespues();
  }
});

climaSelect.addEventListener("change", async () => {
  try {
    if (!climaSelect.value) return;

    await guardarPreferencia(
      { clima_preferido: climaSelect.value },
      "Clima actualizado"
    );
  } catch (error) {
    console.error(error);
    mostrarMensaje(error.message || "No se pudo actualizar el clima", true);
    limpiarMensajeDespues();
  }
});

tipoViajeSelect.addEventListener("change", async () => {
  try {
    if (!tipoViajeSelect.value) return;

    await guardarPreferencia(
      { tipo_viaje: tipoViajeSelect.value },
      "Tipo de viaje actualizado"
    );
  } catch (error) {
    console.error(error);
    mostrarMensaje(error.message || "No se pudo actualizar el tipo de viaje", true);
    limpiarMensajeDespues();
  }
});

agregarInteresBtn.addEventListener("click", agregarInteresDesdeVista);

interesesActuales.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("remove-interes-btn")) return;

  const interes = e.target.dataset.interes;
  await quitarInteresDesdeVista(interes);
});

seleccionarPaisesBtn.addEventListener("click", () => {
  window.location.href = "visitados.html";
});

generarBtn.addEventListener("click", generarPlan);

preferenciasBtn.addEventListener("click", () => {
  window.location.href = "preferencias.html";
});

verPlanesBtn.addEventListener("click", () => {
  window.location.href = "planes.html";
});

backBtn.addEventListener("click", () => {
  window.location.href = "app.html";
});

inicializarVista();