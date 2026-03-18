const btn = document.getElementById("loginBtn");
const usernameInput = document.getElementById("username");

async function iniciarSesion() {
  const username = usernameInput.value.trim();

  if (!username) {
    alert("Debes ingresar un nombre de usuario");
    usernameInput.focus();
    return;
  }

  try {
    btn.disabled = true;
    btn.textContent = "Entrando...";

    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Error al iniciar sesión");
    }

    localStorage.setItem("username", data.user.nombre_usuario);
    localStorage.setItem("userId", data.user.id);

    window.location.href = "app.html";
  } catch (error) {
    console.error("Error en login:", error);
    alert(error.message || "No se pudo iniciar sesión");
  } finally {
    btn.disabled = false;
    btn.textContent = "Entrar";
  }
}

btn.addEventListener("click", iniciarSesion);

usernameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    iniciarSesion();
  }
});