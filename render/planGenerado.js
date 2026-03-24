const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId || !username) {
  window.location.href = "login.html";
}

const API = "http://localhost:3000";

const mensaje = document.getElementById("mensaje");
const planDetalle = document.getElementById("planDetalle");
const paisesRecomendadosPanel = document.getElementById("paisesRecomendadosPanel");
const verTodosBtn = document.getElementById("verTodosBtn");
const nuevoPlanBtn = document.getElementById("nuevoPlanBtn");
const backBtn = document.getElementById("backBtn");

function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.style.color = esError ? "var(--color-error)" : "var(--color-exito)";
}

function formatearFecha(fechaIso) {
  if (!fechaIso) return "Sin fecha";

  const fecha = new Date(fechaIso);

  return fecha.toLocaleString("es-CR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function obtenerPlanId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function obtenerRutaBandera(slug) {
  return `../assets/banderas/${slug}.jpg`;
}

function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "_");
}

function renderizarPlan(plan) {
  planDetalle.innerHTML = `
    <h2>${plan.destino_principal}</h2>
    <p><strong>Ruta sugerida:</strong> ${plan.ruta_sugerida || "No disponible"}</p>
    <p><strong>Justificación lógica:</strong> ${plan.justificacion_logica || "No disponible"}</p>
    <p><strong>Explicación IA:</strong> ${plan.explicacion_ia || "No disponible"}</p>
    <p><strong>Puntaje:</strong> ${plan.puntaje ?? "No disponible"}</p>
    <p><strong>Fecha de creación:</strong> ${formatearFecha(plan.fecha_creacion)}</p>
  `;
}

function obtenerNombresDePaisesRecomendados(plan) {
  const nombres = [];

  if (plan.destino_principal) {
    nombres.push(plan.destino_principal);
  }

  if (plan.ruta_sugerida) {
    const partes = plan.ruta_sugerida
      .split("→")
      .map((item) => item.trim())
      .filter(Boolean);

    partes.forEach((nombre) => {
      if (!nombres.includes(nombre)) {
        nombres.push(nombre);
      }
    });
  }

  return nombres;
}

function buscarPaisEnCatalogo(nombre, catalogo) {
  const nombreNormalizado = normalizarTexto(nombre);

  return catalogo.find((pais) => {
    const nombrePais = normalizarTexto(pais.nombre);
    const slugPais = normalizarTexto(pais.slug).replace(/-/g, "_");
    return nombrePais === nombreNormalizado || slugPais === nombreNormalizado;
  });
}

function crearCardPais(pais, esPrincipal = false) {
  return `
    <div class="country-spec-card">
      <div class="country-spec-header">
        <img
          src="${obtenerRutaBandera(pais.slug)}"
          alt="Bandera de ${pais.nombre}"
          class="country-spec-flag"
          onerror="this.src='../assets/banderas/default.jpg'"
        />

        <div>
          <div class="country-spec-title">${pais.nombre}</div>
          ${
            esPrincipal
              ? `<span class="country-spec-badge">Destino principal</span>`
              : `<span class="country-spec-badge secondary">Ruta sugerida</span>`
          }
        </div>
      </div>

      <p><strong>Continente:</strong> ${pais.continente}</p>
      <p><strong>Idioma principal:</strong> ${pais.idioma_principal}</p>
      <p><strong>Tipo de destino:</strong> ${pais.tipo_destino}</p>
      <p><strong>Costo estimado:</strong> ${pais.costo_estimado}</p>
      <p><strong>Clima:</strong> ${pais.clima_predominante}</p>
      <p><strong>Experiencias:</strong> ${pais.experiencias}</p>
    </div>
  `;
}

function renderizarPaisesRecomendados(plan, catalogo) {
  const nombres = obtenerNombresDePaisesRecomendados(plan);

  if (!nombres.length) {
    paisesRecomendadosPanel.innerHTML = `
      <p class="country-info-empty">No hay países recomendados para mostrar.</p>
    `;
    return;
  }

  const encontrados = nombres
    .map((nombre) => ({
      nombreOriginal: nombre,
      pais: buscarPaisEnCatalogo(nombre, catalogo),
    }))
    .filter((item) => item.pais);

  if (!encontrados.length) {
    paisesRecomendadosPanel.innerHTML = `
      <p class="country-info-empty">
        No se pudo relacionar la recomendación con el catálogo de países.
      </p>
    `;
    return;
  }

  paisesRecomendadosPanel.innerHTML = encontrados
    .map((item) => {
      const esPrincipal =
        normalizarTexto(item.nombreOriginal) === normalizarTexto(plan.destino_principal);

      return crearCardPais(item.pais, esPrincipal);
    })
    .join("");
}

async function cargarPlanGenerado() {
  try {
    const planId = obtenerPlanId();

    if (!planId) {
      throw new Error("No se recibió el id del plan generado");
    }

    const [planResponse, catalogoResponse] = await Promise.all([
      fetch(`${API}/plan/${planId}`),
      fetch(`${API}/paises-catalogo`),
    ]);

    const planData = await planResponse.json();
    const catalogoData = await catalogoResponse.json();

    if (!planResponse.ok || !planData.success) {
      throw new Error(planData.message || "No se pudo cargar el plan generado");
    }

    if (!catalogoResponse.ok || !catalogoData.success) {
      throw new Error(catalogoData.message || "No se pudo cargar el catálogo de países");
    }

    renderizarPlan(planData.plan);
    renderizarPaisesRecomendados(planData.plan, catalogoData.paises);
    mostrarMensaje("Plan cargado correctamente");
  } catch (error) {
    console.error("Error cargando plan generado:", error);
    mostrarMensaje(error.message || "Error cargando el plan", true);

    paisesRecomendadosPanel.innerHTML = `
      <p class="country-info-empty">No se pudo cargar la información de los países recomendados.</p>
    `;
  }
}

verTodosBtn.addEventListener("click", () => {
  window.location.href = "planes.html";
});

nuevoPlanBtn.addEventListener("click", () => {
  window.location.href = "nuevoViaje.html";
});

backBtn.addEventListener("click", () => {
  window.location.href = "app.html";
});

cargarPlanGenerado();