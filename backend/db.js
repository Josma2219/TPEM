const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./backend/travel.db");

db.serialize(() => {
  db.run("PRAGMA foreign_keys = ON");

  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_usuario TEXT UNIQUE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS paises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      continente TEXT NOT NULL,
      idioma_principal TEXT NOT NULL,
      tipo_destino TEXT NOT NULL,
      costo_estimado TEXT NOT NULL,
      clima_predominante TEXT NOT NULL,
      experiencias TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS paises_visitados (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      pais_id INTEGER NOT NULL,
      anio INTEGER,
      UNIQUE(usuario_id, pais_id),
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
      FOREIGN KEY(pais_id) REFERENCES paises(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS preferencias_usuario (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER UNIQUE,
      presupuesto TEXT,
      clima_preferido TEXT,
      tipo_viaje TEXT,
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS intereses_usuario (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER,
      interes TEXT,
      UNIQUE(usuario_id, interes),
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS planes_viaje (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      destino_principal TEXT NOT NULL,
      ruta_sugerida TEXT,
      justificacion_logica TEXT,
      explicacion_ia TEXT,
      puntaje INTEGER,
      fecha_creacion TEXT NOT NULL,
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    )
  `);

  const paises = [
    ["México", "mexico", "América del Norte", "Español", "cultural", "medio", "templado", "gastronomía,historia,playa"],
    ["España", "espana", "Europa", "Español", "cultural", "medio", "templado", "gastronomía,historia,vida nocturna"],
    ["Japón", "japon", "Asia", "Japonés", "cultural", "alto", "templado", "tecnología,gastronomía,historia"],
    ["Corea del Sur", "corea-del-sur", "Asia", "Coreano", "ciudad", "alto", "templado", "tecnología,vida nocturna,gastronomía"],
    ["Italia", "italia", "Europa", "Italiano", "cultural", "medio", "templado", "gastronomía,arte,historia"],
    ["Francia", "francia", "Europa", "Francés", "cultural", "alto", "templado", "arte,gastronomía,historia"],
    ["Alemania", "alemania", "Europa", "Alemán", "ciudad", "alto", "frío", "historia,tecnología,arquitectura"],
    ["Brasil", "brasil", "América del Sur", "Portugués", "playa", "medio", "tropical", "playa,vida nocturna,naturaleza"],
    ["Canadá", "canada", "América del Norte", "Inglés/Francés", "naturaleza", "alto", "frío", "naturaleza,aventura,ecoturismo"],
    ["Perú", "peru", "América del Sur", "Español", "cultural", "bajo", "templado", "historia,gastronomía,montaña"],
    ["Argentina", "argentina", "América del Sur", "Español", "cultural", "medio", "templado", "gastronomía,naturaleza,vida nocturna"],
    ["Chile", "chile", "América del Sur", "Español", "naturaleza", "medio", "templado", "montaña,naturaleza,aventura"],
    ["Colombia", "colombia", "América del Sur", "Español", "cultural", "bajo", "tropical", "gastronomía,playa,vida nocturna"],
    ["Costa Rica", "costa-rica", "América Central", "Español", "naturaleza", "medio", "tropical", "ecoturismo,aventura,playa"],
    ["Panamá", "panama", "América Central", "Español", "ciudad", "medio", "tropical", "compras,playa,canal"],
    ["Estados Unidos", "estados-unidos", "América del Norte", "Inglés", "ciudad", "alto", "variado", "ciudad,parques,vida nocturna"],
    ["Portugal", "portugal", "Europa", "Portugués", "playa", "medio", "templado", "playa,gastronomía,historia"],
    ["Reino Unido", "reino-unido", "Europa", "Inglés", "cultural", "alto", "templado", "historia,museos,ciudad"],
    ["Irlanda", "irlanda", "Europa", "Inglés", "naturaleza", "alto", "frío", "naturaleza,historia,paisajes"],
    ["Países Bajos", "paises-bajos", "Europa", "Neerlandés", "ciudad", "alto", "templado", "bicicleta,arte,canales"],
    ["Bélgica", "belgica", "Europa", "Francés/Neerlandés", "cultural", "alto", "templado", "gastronomía,arquitectura,historia"],
    ["Suiza", "suiza", "Europa", "Alemán/Francés/Italiano", "montaña", "alto", "frío", "montaña,naturaleza,aventura"],
    ["Austria", "austria", "Europa", "Alemán", "cultural", "alto", "frío", "música,arquitectura,montaña"],
    ["Grecia", "grecia", "Europa", "Griego", "playa", "medio", "templado", "playa,historia,islas"],
    ["Turquía", "turquia", "Europa/Asia", "Turco", "cultural", "medio", "templado", "historia,gastronomía,bazares"],
    ["Egipto", "egipto", "África", "Árabe", "cultural", "medio", "seco", "historia,desierto,cultura"],
    ["Marruecos", "marruecos", "África", "Árabe/Francés", "cultural", "bajo", "seco", "mercados,desierto,gastronomía"],
    ["Sudáfrica", "sudafrica", "África", "aventura", "aventura", "medio", "templado", "safari,naturaleza,aventura"],
    ["Kenia", "kenia", "África", "Inglés/Suajili", "naturaleza", "medio", "tropical", "safari,naturaleza,ecoturismo"],
    ["India", "india", "Asia", "Hindi/Inglés", "cultural", "bajo", "tropical", "historia,espiritualidad,gastronomía"],
    ["China", "china", "Asia", "Mandarín", "cultural", "medio", "variado", "historia,ciudad,gastronomía"],
    ["Tailandia", "tailandia", "Asia", "Tailandés", "playa", "bajo", "tropical", "playa,gastronomía,vida nocturna"],
    ["Vietnam", "vietnam", "Asia", "Vietnamita", "cultural", "bajo", "tropical", "gastronomía,historia,naturaleza"],
    ["Indonesia", "indonesia", "Asia", "Indonesio", "playa", "medio", "tropical", "playa,islas,aventura"],
    ["Singapur", "singapur", "Asia", "Inglés", "ciudad", "alto", "tropical", "ciudad,gastronomía,tecnología"],
    ["Malasia", "malasia", "Asia", "Malayo", "cultural", "medio", "tropical", "gastronomía,ciudad,naturaleza"],
    ["Australia", "australia", "Oceanía", "Inglés", "aventura", "alto", "templado", "playa,naturaleza,aventura"],
    ["Nueva Zelanda", "nueva-zelanda", "Oceanía", "Inglés", "aventura", "alto", "templado", "naturaleza,montaña,aventura"],
    ["Emiratos Árabes Unidos", "emiratos-arabes-unidos", "Asia", "Árabe", "ciudad", "alto", "seco", "lujo,ciudad,desierto"],
    ["Qatar", "qatar", "Asia", "Árabe", "ciudad", "alto", "seco", "lujo,arquitectura,compras"],
    ["Noruega", "noruega", "Europa", "Noruego", "naturaleza", "alto", "frío", "fiordos,naturaleza,aventura"],
    ["Suecia", "suecia", "Europa", "Sueco", "naturaleza", "alto", "frío", "diseño,naturaleza,ciudad"],
    ["Dinamarca", "dinamarca", "Europa", "Danés", "ciudad", "alto", "frío", "diseño,historia,ciudad"],
    ["Finlandia", "finlandia", "Europa", "Finés", "naturaleza", "alto", "frío", "auroras,naturaleza,sauna"],
    ["Polonia", "polonia", "Europa", "Polaco", "cultural", "medio", "frío", "historia,arquitectura,ciudad"],
    ["República Checa", "republica-checa", "Europa", "Checo", "cultural", "medio", "frío", "arquitectura,historia,vida nocturna"],
    ["Hungría", "hungria", "Europa", "Húngaro", "cultural", "medio", "templado", "baños termales,arquitectura,historia"],
    ["Croacia", "croacia", "Europa", "playa", "medio", "templado", "playa,historia,islas"],
    ["Islandia", "islandia", "Europa", "Islandés", "naturaleza", "alto", "frío", "auroras,volcanes,naturaleza"],
    ["Filipinas", "filipinas", "Asia", "Filipino/Inglés", "playa", "medio", "tropical", "islas,playa,buceo"]
  ];

  const insertPais = db.prepare(`
    INSERT OR IGNORE INTO paises
    (nombre, slug, continente, idioma_principal, tipo_destino, costo_estimado, clima_predominante, experiencias)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  paises.forEach((pais) => insertPais.run(pais));
  insertPais.finalize();
});

module.exports = db;