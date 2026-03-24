const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId || !username) {
  window.location.href = "login.html";
}
mountSidebar("perfil");
const API = "http://localhost:3000";

const mensaje = document.getElementById("mensaje");
const nombreUsuario = document.getElementById("nombreUsuario");
const totalPaises = document.getElementById("totalPaises");
const climaPreferido = document.getElementById("climaPreferido");
const presupuestoPreferido = document.getElementById("presupuestoPreferido");
const tipoViajePreferido = document.getElementById("tipoViajePreferido");
const totalIntereses = document.getElementById("totalIntereses");
const totalPlanes = document.getElementById("totalPlanes");
const backBtn = document.getElementById("backBtn");

function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.style.color = esError ? "var(--color-error)" : "var(--color-exito)";
}

async function obtenerJSON(url) {
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Error obteniendo datos");
  }

  return data;
}

async function cargarPerfil() {
  try {
    nombreUsuario.textContent = username;

    const [paisesData, preferenciasData, interesesData, planesData] =
      await Promise.all([
        obtenerJSON(`${API}/paises/${userId}`),
        obtenerJSON(`${API}/preferencias/${userId}`),
        obtenerJSON(`${API}/intereses/${userId}`),
        obtenerJSON(`${API}/planes/${userId}`),
      ]);

    totalPaises.textContent = paisesData.visitados.length;
    totalIntereses.textContent = interesesData.intereses.length;
    totalPlanes.textContent = planesData.planes.length;

    const pref = preferenciasData.pref || {};

    climaPreferido.textContent = pref.clima_preferido || "No definido";
    presupuestoPreferido.textContent = pref.presupuesto || "No definido";
    tipoViajePreferido.textContent = pref.tipo_viaje || "No definido";

    mostrarMensaje("Perfil cargado correctamente");
  } catch (error) {
    console.error("Error cargando perfil:", error);
    mostrarMensaje(error.message || "No se pudo cargar el perfil", true);
  }
}

backBtn.addEventListener("click", () => {
  window.location.href = "app.html";
});

cargarPerfil();