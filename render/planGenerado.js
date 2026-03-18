const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId || !username) {
  window.location.href = "login.html";
}

const API = "http://localhost:3000";

const mensaje = document.getElementById("mensaje");
const planDetalle = document.getElementById("planDetalle");
const verTodosBtn = document.getElementById("verTodosBtn");
const nuevoPlanBtn = document.getElementById("nuevoPlanBtn");
const backBtn = document.getElementById("backBtn");

function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.style.color = esError ? "crimson" : "green";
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

async function cargarPlanGenerado() {
  try {
    const planId = obtenerPlanId();

    if (!planId) {
      throw new Error("No se recibió el id del plan generado");
    }

    const response = await fetch(`${API}/plan/${planId}`);
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudo cargar el plan generado");
    }

    renderizarPlan(data.plan);
    mostrarMensaje("Plan cargado correctamente");
  } catch (error) {
    console.error("Error cargando plan generado:", error);
    mostrarMensaje(error.message || "Error cargando el plan", true);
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