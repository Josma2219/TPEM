const userId = localStorage.getItem("userId");

if (!userId) {
  window.location.href = "login.html";
}

const API = "http://localhost:3000";

const slider = document.getElementById("presupuesto");
const valor = document.getElementById("valor");

const map = {
  1: "bajo",
  2: "medio",
  3: "alto",
};

slider.addEventListener("input", () => {
  valor.innerText = map[slider.value];
});

async function cargarPreferencias() {
  const res = await fetch(`${API}/preferencias/${userId}`);
  const data = await res.json();

  if (data.success && data.pref?.presupuesto) {
    const reverse = {
      bajo: 1,
      medio: 2,
      alto: 3,
    };

    slider.value = reverse[data.pref.presupuesto];
    valor.innerText = data.pref.presupuesto;
  }
}

document.getElementById("guardarBtn").onclick = async () => {
  await fetch(`${API}/guardar_preferencias`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: userId,
      presupuesto: map[slider.value],
    }),
  });

  alert("Guardado");
};

document.getElementById("backBtn").onclick = () => {
  window.location.href = "preferencias.html";
};

cargarPreferencias();