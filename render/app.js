const nombreUsuario = localStorage.getItem("username");
const userId = localStorage.getItem("userId");

if (!nombreUsuario || !userId) {
  window.location.href = "login.html";
}

const title = document.getElementById("welcomeTitle");
title.innerText = "Bienvenido a Travel AI Planner " + nombreUsuario;

document.getElementById("visitadosBtn")?.addEventListener("click", () => {
  window.location.href = "visitados.html";
});

document.getElementById("interesesBtn")?.addEventListener("click", () => {
  window.location.href = "intereses.html";
});

document.getElementById("preferenciasBtn")?.addEventListener("click", () => {
  window.location.href = "preferencias.html";
});

document.getElementById("nuevoViajeBtn")?.addEventListener("click", () => {
  window.location.href = "nuevoViaje.html";
});

document.getElementById("planesBtn")?.addEventListener("click", () => {
  window.location.href = "planes.html";
});

document.getElementById("perfilBtn")?.addEventListener("click", () => {
  window.location.href = "perfil.html";
});

document.getElementById("logoutBtn")?.addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "login.html";
});