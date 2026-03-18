const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId || !username) {
  window.location.href = "login.html";
}

const API = "http://localhost:3000";

const mensaje = document.getElementById("mensaje");
const generarBtn = document.getElementById("generarBtn");
const verPlanesBtn = document.getElementById("verPlanesBtn");
const backBtn = document.getElementById("backBtn");
const loaderOverlay = document.getElementById("loaderOverlay");

function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.style.color = esError ? "crimson" : "green";
}

function mostrarLoader() {
  loaderOverlay.classList.remove("hidden");
  document.body.classList.add("no-scroll");
}

function ocultarLoader() {
  loaderOverlay.classList.add("hidden");
  document.body.classList.remove("no-scroll");
}

async function generarPlan() {
  try {
    generarBtn.disabled = true;
    verPlanesBtn.disabled = true;
    backBtn.disabled = true;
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
    verPlanesBtn.disabled = false;
    backBtn.disabled = false;
    generarBtn.textContent = "Generar plan";
  }
}

generarBtn.addEventListener("click", generarPlan);

verPlanesBtn.addEventListener("click", () => {
  window.location.href = "planes.html";
});

backBtn.addEventListener("click", () => {
  window.location.href = "app.html";
});

preferenciasBtn.addEventListener("click", () => {
  window.location.href = "preferencias.html";
});