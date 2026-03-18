const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const PROLOG_EXECUTABLE = "C:\\Program Files\\swipl\\bin\\swipl.exe";
const BASE_FILE = path.join(__dirname, "../prolog/base.pl");
const TEMP_USER_FILE = path.join(__dirname, "../prolog/usuario_temp.pl");

function normalizarATerminoProlog(texto) {
  if (texto === null || texto === undefined) {
    return "";
  }

  return String(texto)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\//g, "_")
    .replace(/-/g, "_")
    .replace(/\s+/g, "_")
    .replace(/[^\w]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function capitalizarTerminoProlog(texto) {
  if (!texto) return texto;

  return String(texto)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letra) => letra.toUpperCase());
}

function construirHechosUsuario({ userId, paisesVisitados, intereses, preferencias }) {
  const usuarioTerm = `usuario_${userId}`;

  let contenido = `
usuario(${usuarioTerm}).
`;

  paisesVisitados.forEach((pais) => {
    const paisNormalizado = normalizarATerminoProlog(pais.nombre);
    contenido += `pais_visitado(${usuarioTerm}, ${paisNormalizado}).\n`;
  });

  intereses.forEach((item) => {
    const interesNormalizado = normalizarATerminoProlog(item.interes);
    contenido += `interes_usuario(${usuarioTerm}, ${interesNormalizado}).\n`;
  });

  if (preferencias?.presupuesto) {
    contenido += `presupuesto_usuario(${usuarioTerm}, ${normalizarATerminoProlog(preferencias.presupuesto)}).\n`;
  }

  if (preferencias?.clima_preferido) {
    contenido += `clima_usuario(${usuarioTerm}, ${normalizarATerminoProlog(preferencias.clima_preferido)}).\n`;
  }

  if (preferencias?.tipo_viaje) {
    contenido += `tipo_viaje_usuario(${usuarioTerm}, ${normalizarATerminoProlog(preferencias.tipo_viaje)}).\n`;
  }

  return { usuarioTerm, contenido };
}

function ejecutarConsultaProlog(consulta) {
  return new Promise((resolve, reject) => {
    const args = [
      "-q",
      "-s",
      BASE_FILE,
      "-s",
      TEMP_USER_FILE,
      "-g",
      consulta,
      "-t",
      "halt",
    ];

    execFile(PROLOG_EXECUTABLE, args, { windowsHide: true }, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(stderr || error.message));
        return;
      }

      resolve(stdout.trim());
    });
  });
}

function limpiarResultadoProlog(texto) {
  return String(texto || "").trim();
}

function parsearListaPuntajePais(listaRaw) {
  const texto = limpiarResultadoProlog(listaRaw);

  if (!texto || texto === "[]") {
    return [];
  }

  const sinCorchetes = texto.replace(/^\[/, "").replace(/\]$/, "");
  const partes = sinCorchetes.split(",");

  return partes
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const match = item.match(/^(\d+)-(.+)$/);

      if (!match) {
        return {
          puntaje: null,
          paisTerm: item,
          paisNombre: capitalizarTerminoProlog(item),
        };
      }

      const puntaje = Number(match[1]);
      const paisTerm = match[2];

      return {
        puntaje,
        paisTerm,
        paisNombre: capitalizarTerminoProlog(paisTerm),
      };
    });
}

async function generarRecomendacionDesdeProlog(datosUsuario) {
  const { usuarioTerm, contenido } = construirHechosUsuario(datosUsuario);

  fs.writeFileSync(TEMP_USER_FILE, contenido, "utf8");

  const mejorDestinoRaw = await ejecutarConsultaProlog(
    `mejor_destino(${usuarioTerm}, Pais), write(Pais)`
  );

  const rutaRaw = await ejecutarConsultaProlog(
    `ruta_sugerida(${usuarioTerm}, Ruta), write(Ruta)`
  );

  const mejorDestino = limpiarResultadoProlog(mejorDestinoRaw);
  const rutaParseada = parsearListaPuntajePais(rutaRaw);

  const mejorDestinoInfo =
    rutaParseada.find((item) => item.paisTerm === mejorDestino) || null;

  return {
    usuarioTerm,
    mejorDestinoTerm: mejorDestino,
    mejorDestinoNombre: capitalizarTerminoProlog(mejorDestino),
    mejorDestinoPuntaje: mejorDestinoInfo?.puntaje ?? null,
    top3: rutaParseada,
    rutaTexto: rutaParseada.map((item) => item.paisNombre).join(" → "),
  };
}

module.exports = {
  normalizarATerminoProlog,
  capitalizarTerminoProlog,
  generarRecomendacionDesdeProlog,
};