function getSidebarHTML(activePage) {
  return `
    <aside id="sidebar" class="sidebar collapsed">
      <div class="sidebar-top">
        <div class="sidebar-brand">
          
          <!-- LOGO -->
          <img 
            src="../assets/icon.png" 
            alt="Logo TPEM" 
            class="sidebar-logo-img"
          />

          <div class="sidebar-brand-text">
            <span class="sidebar-brand-title">TPEM</span>
            <span class="sidebar-brand-subtitle">Dashboard</span>
          </div>
        </div>

        <button id="sidebarToggle" class="sidebar-toggle" type="button">☰</button>
      </div>

      <nav class="sidebar-nav">
        <a class="sidebar-link ${activePage === "inicio" ? "active" : ""}" data-tooltip="Inicio" href="app.html">
          <span class="sidebar-icon">🏠</span>
          <span class="sidebar-text">Inicio</span>
        </a>

        <a class="sidebar-link ${activePage === "visitados" ? "active" : ""}" data-tooltip="Países visitados" href="visitados.html">
          <span class="sidebar-icon">🌍</span>
          <span class="sidebar-text">Países visitados</span>
        </a>

        <a class="sidebar-link ${activePage === "intereses" ? "active" : ""}" data-tooltip="Intereses" href="intereses.html">
          <span class="sidebar-icon">❤️</span>
          <span class="sidebar-text">Intereses</span>
        </a>

        <a class="sidebar-link ${activePage === "preferencias" ? "active" : ""}" data-tooltip="Preferencias" href="preferencias.html">
          <span class="sidebar-icon">⚙️</span>
          <span class="sidebar-text">Preferencias</span>
        </a>

        <a class="sidebar-link ${activePage === "nuevoPlan" ? "active" : ""}" data-tooltip="Generar plan" href="nuevoViaje.html">
          <span class="sidebar-icon">✈️</span>
          <span class="sidebar-text">Generar plan</span>
        </a>

        <a class="sidebar-link ${activePage === "planes" ? "active" : ""}" data-tooltip="Planes guardados" href="planes.html">
          <span class="sidebar-icon">🧳</span>
          <span class="sidebar-text">Planes guardados</span>
        </a>

        <a class="sidebar-link ${activePage === "perfil" ? "active" : ""}" data-tooltip="Perfil" href="perfil.html">
          <span class="sidebar-icon">👤</span>
          <span class="sidebar-text">Perfil</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <a id="sidebarLogout" class="sidebar-link" data-tooltip="Cerrar sesión" href="#">
          <span class="sidebar-icon">🚪</span>
          <span class="sidebar-text">Cerrar sesión</span>
        </a>
      </div>
    </aside>
  `;
}

function mountSidebar(activePage) {
  const mount = document.getElementById("sidebarMount");
  if (!mount) return;

  mount.innerHTML = getSidebarHTML(activePage);

  const sidebar = document.getElementById("sidebar");
  const toggle = document.getElementById("sidebarToggle");
  const logout = document.getElementById("sidebarLogout");

  toggle?.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
  });

  logout?.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
    window.location.href = "login.html";
  });
}