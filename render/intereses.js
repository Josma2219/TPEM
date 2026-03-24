const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId || !username) {
  window.location.href = "login.html";
}
mountSidebar("intereses");
const API = "http://localhost:3000";

const lista = document.getElementById("listaIntereses");
const mensaje = document.getElementById("mensaje");
const backBtn = document.getElementById("backBtn");

const interesesCatalogo = [
  "gastronomia",
  "historia",
  "arte",
  "museos",
  "arquitectura",
  "vida nocturna",
  "naturaleza",
  "ecoturismo",
  "aventura",
  "playa",
  "montana",
  "tecnologia",
  "compras",
  "fotografia",
  "senderismo",
  "cultura local",
  "islas",
  "parques tematicos",
];

let interesesGuardados = new Set();

function formatearTexto(texto) {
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

  return mapa[texto] || texto;
}

function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.style.color = esError ? "var(--color-error)" : "var(--color-exito)";

  setTimeout(() => {
    mensaje.textContent = "";
  }, 2500);
}

function renderizarIntereses() {
  lista.innerHTML = "";

  interesesCatalogo.forEach((interes) => {
    const card = document.createElement("div");
    card.className = "card-pais";

    const checked = interesesGuardados.has(interes);

    card.innerHTML = `
      <div class="nombre-pais">${formatearTexto(interes)}</div>
      <div class="meta">Selecciona este interés para usarlo en recomendaciones futuras.</div>
      <div class="checkbox-row">
        <label>
          <input
            type="checkbox"
            class="checkbox-interes"
            data-interes="${interes}"
            ${checked ? "checked" : ""}
          />
          Me interesa
        </label>
      </div>
    `;

    lista.appendChild(card);
  });
}

async function cargarIntereses() {
  try {
    const response = await fetch(`${API}/intereses/${userId}`);
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudieron cargar los intereses");
    }

    interesesGuardados = new Set(data.intereses.map((item) => item.interes));
    renderizarIntereses();
  } catch (error) {
    console.error(error);
    mostrarMensaje(error.message || "Error cargando intereses", true);
  }
}

async function guardarInteres(interes, checkbox) {
  try {
    checkbox.disabled = true;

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

    interesesGuardados.add(interes);
    mostrarMensaje("Interés guardado correctamente");
  } catch (error) {
    checkbox.checked = false;
    mostrarMensaje(error.message, true);
  } finally {
    checkbox.disabled = false;
  }
}

async function eliminarInteres(interes, checkbox) {
  try {
    checkbox.disabled = true;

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

    interesesGuardados.delete(interes);
    mostrarMensaje("Interés eliminado correctamente");
  } catch (error) {
    checkbox.checked = true;
    mostrarMensaje(error.message, true);
  } finally {
    checkbox.disabled = false;
  }
}

lista.addEventListener("change", async (e) => {
  if (!e.target.classList.contains("checkbox-interes")) {
    return;
  }

  const checkbox = e.target;
  const interes = checkbox.dataset.interes;

  if (checkbox.checked) {
    await guardarInteres(interes, checkbox);
  } else {
    await eliminarInteres(interes, checkbox);
  }
});

backBtn.addEventListener("click", () => {
  window.location.href = "app.html";
});

cargarIntereses();