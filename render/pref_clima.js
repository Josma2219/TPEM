const userId = localStorage.getItem("userId");

if (!userId) {
  window.location.href = "login.html";
}

const API = "http://localhost:3000";

const checkboxes = document.querySelectorAll("input[type=checkbox]");

async function cargarPreferencias() {
  const res = await fetch(`${API}/preferencias/${userId}`);
  const data = await res.json();

  if (data.success && data.pref?.clima_preferido) {
    checkboxes.forEach(cb => {
      if (cb.value === data.pref.clima_preferido) {
        cb.checked = true;
      }
    });
  }
}

checkboxes.forEach(cb => {
  cb.addEventListener("change", async () => {

    // SOLO UNO ACTIVO
    checkboxes.forEach(c => {
      if (c !== cb) c.checked = false;
    });

    await fetch(`${API}/guardar_preferencias`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: userId,
        clima_preferido: cb.checked ? cb.value : null,
      }),
    });
  });
});

document.getElementById("backBtn").onclick = () => {
  window.location.href = "preferencias.html";
};

cargarPreferencias();