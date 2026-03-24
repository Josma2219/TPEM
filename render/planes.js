const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");
mountSidebar("planes");
if (!userId || !username) {
  window.location.href = "login.html";
}

const API = "http://localhost:3000";

const listaPlanes = document.getElementById("listaPlanes");
const mensaje = document.getElementById("mensaje");
const backBtn = document.getElementById("backBtn");
const nuevoPlanBtn = document.getElementById("nuevoPlanBtn");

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

function renderizarPlanes(planes) {
  listaPlanes.innerHTML = "";

  if (!planes.length) {
    listaPlanes.innerHTML = "<p>No hay planes generados todavía.</p>";
    return;
  }

  planes.forEach((plan) => {
    const card = document.createElement("div");
    card.className = "plan-card";

    card.innerHTML = `
      <h3>${plan.destino_principal}</h3>
      <p><strong>Ruta sugerida:</strong> ${plan.ruta_sugerida || "No disponible"}</p>
      <p><strong>Justificación lógica:</strong> ${plan.justificacion_logica || "Pendiente"}</p>
      <p><strong>Explicación IA:</strong> ${plan.explicacion_ia || "Pendiente"}</p>
      <p><strong>Puntaje:</strong> ${plan.puntaje ?? "No disponible"}</p>
      <p><strong>Fecha de creación:</strong> ${formatearFecha(plan.fecha_creacion)}</p>
      <button class="eliminar-btn" data-id="${plan.id}">Eliminar</button>
    `;

    listaPlanes.appendChild(card);
  });
}

async function cargarPlanes() {
  try {
    const response = await fetch(`${API}/planes/${userId}`);
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudieron cargar los planes");
    }

    renderizarPlanes(data.planes);
  } catch (error) {
    console.error("Error cargando planes:", error);
    mostrarMensaje(error.message || "Error cargando planes", true);
  }
}

async function eliminarPlan(planId) {
  try {
    const response = await fetch(`${API}/planes/${planId}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudo eliminar el plan");
    }

    mostrarMensaje("Plan eliminado correctamente");
    await cargarPlanes();
  } catch (error) {
    console.error("Error eliminando plan:", error);
    mostrarMensaje(error.message || "Error eliminando el plan", true);
  }
}

listaPlanes.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("eliminar-btn")) return;
  await eliminarPlan(e.target.dataset.id);
});

nuevoPlanBtn.addEventListener("click", () => {
  window.location.href = "nuevoViaje.html";
});

backBtn.addEventListener("click", () => {
  window.location.href = "app.html";
});

cargarPlanes();