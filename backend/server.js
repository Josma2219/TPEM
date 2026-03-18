const express = require("express");
const cors = require("cors");
const db = require("./db");
const { generarRecomendacionDesdeProlog } = require("./prologService");
const { generarExplicacionIA } = require("./ollamaService");

const app = express();

app.use(cors());
app.use(express.json());

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(row);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(rows);
    });
  });
}

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
        return;
      }
      resolve(this);
    });
  });
}

function construirJustificacionLogica({
  paisesVisitados,
  intereses,
  preferencias,
  mejorDestino,
  rutaTexto,
  puntaje,
}) {
  const partes = [];

  partes.push(`Se recomienda ${mejorDestino} porque no ha sido visitado por el usuario.`);

  if (preferencias?.presupuesto) {
    partes.push(`Además, coincide con el presupuesto preferido (${preferencias.presupuesto}).`);
  }

  if (preferencias?.clima_preferido) {
    partes.push(`También es compatible con el clima preferido (${preferencias.clima_preferido}).`);
  }

  if (preferencias?.tipo_viaje) {
    partes.push(`Su tipo de viaje es coherente con la preferencia del usuario (${preferencias.tipo_viaje}).`);
  }

  if (intereses.length > 0) {
    const listaIntereses = intereses.map((i) => i.interes).join(", ");
    partes.push(`Se tomaron en cuenta los intereses registrados: ${listaIntereses}.`);
  }

  if (paisesVisitados.length > 0) {
    const listaVisitados = paisesVisitados.map((p) => p.nombre).join(", ");
    partes.push(`La recomendación evita países ya visitados como: ${listaVisitados}.`);
  }

  if (rutaTexto) {
    partes.push(`La ruta sugerida prioriza los destinos con mejor coincidencia lógica: ${rutaTexto}.`);
  }

  if (puntaje !== null && puntaje !== undefined) {
    partes.push(`El destino principal obtuvo un puntaje lógico de ${puntaje}.`);
  }

  return partes.join(" ");
}

/*
LOGIN
*/
app.post("/login", (req, res) => {
  const { username } = req.body;

  if (!username || !username.trim()) {
    return res.status(400).json({
      success: false,
      message: "El nombre de usuario es obligatorio",
    });
  }

  const usernameLimpio = username.trim();

  db.get(
    "SELECT * FROM usuarios WHERE nombre_usuario = ?",
    [usernameLimpio],
    (err, row) => {
      if (err) {
        console.error("Error en login:", err);
        return res.status(500).json({
          success: false,
          message: "Error interno del servidor",
        });
      }

      if (row) {
        return res.json({
          success: true,
          user: row,
        });
      }

      db.run(
        "INSERT INTO usuarios(nombre_usuario) VALUES(?)",
        [usernameLimpio],
        function (insertErr) {
          if (insertErr) {
            console.error("Error creando usuario:", insertErr);
            return res.status(500).json({
              success: false,
              message: "No se pudo crear el usuario",
            });
          }

          res.json({
            success: true,
            user: {
              id: this.lastID,
              nombre_usuario: usernameLimpio,
            },
          });
        }
      );
    }
  );
});

/*
PAISES
*/
app.get("/paises-catalogo", (req, res) => {
  db.all(
    `
    SELECT 
      id, nombre, slug, continente, idioma_principal,
      tipo_destino, costo_estimado, clima_predominante, experiencias
    FROM paises
    ORDER BY nombre ASC
    `,
    [],
    (err, rows) => {
      if (err) {
        console.error("Error obteniendo catálogo de países:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudo obtener el catálogo de países",
        });
      }

      res.json({ success: true, paises: rows });
    }
  );
});

app.get("/paises/:userId", (req, res) => {
  const { userId } = req.params;

  db.all(
    `
    SELECT 
      pv.id,
      pv.usuario_id,
      pv.pais_id,
      pv.anio,
      p.nombre,
      p.slug,
      p.continente,
      p.idioma_principal,
      p.tipo_destino,
      p.costo_estimado,
      p.clima_predominante,
      p.experiencias
    FROM paises_visitados pv
    INNER JOIN paises p ON pv.pais_id = p.id
    WHERE pv.usuario_id = ?
    ORDER BY p.nombre ASC
    `,
    [userId],
    (err, rows) => {
      if (err) {
        console.error("Error obteniendo países visitados:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudieron obtener los países visitados",
        });
      }

      res.json({ success: true, visitados: rows });
    }
  );
});

app.post("/paises", (req, res) => {
  const { userId, paisId, anio } = req.body;

  if (!userId || !paisId) {
    return res.status(400).json({
      success: false,
      message: "userId y paisId son obligatorios",
    });
  }

  db.run(
    `INSERT OR IGNORE INTO paises_visitados(usuario_id, pais_id, anio) VALUES (?, ?, ?)`,
    [userId, paisId, anio || null],
    function (err) {
      if (err) {
        console.error("Error guardando país visitado:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudo guardar el país visitado",
        });
      }

      res.json({ success: true, message: "País guardado correctamente" });
    }
  );
});

app.delete("/paises", (req, res) => {
  const { userId, paisId } = req.body;

  if (!userId || !paisId) {
    return res.status(400).json({
      success: false,
      message: "userId y paisId son obligatorios",
    });
  }

  db.run(
    `DELETE FROM paises_visitados WHERE usuario_id = ? AND pais_id = ?`,
    [userId, paisId],
    function (err) {
      if (err) {
        console.error("Error eliminando país visitado:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudo eliminar el país visitado",
        });
      }

      res.json({ success: true, message: "País eliminado correctamente" });
    }
  );
});

/*
PREFERENCIAS
*/
app.get("/preferencias/:userId", (req, res) => {
  const { userId } = req.params;

  db.get(
    `
    SELECT id, usuario_id, presupuesto, clima_preferido, tipo_viaje
    FROM preferencias_usuario
    WHERE usuario_id = ?
    `,
    [userId],
    (err, row) => {
      if (err) {
        console.error("Error obteniendo preferencias:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudieron obtener las preferencias",
        });
      }

      res.json({ success: true, pref: row || {} });
    }
  );
});

app.post("/guardar_preferencias", (req, res) => {
  const { user_id, presupuesto, clima_preferido, tipo_viaje } = req.body;

  if (!user_id) {
    return res.status(400).json({
      success: false,
      message: "user_id es obligatorio",
    });
  }

  db.get(
    "SELECT * FROM preferencias_usuario WHERE usuario_id = ?",
    [user_id],
    (err, row) => {
      if (err) {
        console.error("Error buscando preferencias:", err);
        return res.status(500).json({
          success: false,
          message: "Error consultando preferencias",
        });
      }

      if (row) {
        db.run(
          `
          UPDATE preferencias_usuario
          SET presupuesto = COALESCE(?, presupuesto),
              clima_preferido = COALESCE(?, clima_preferido),
              tipo_viaje = COALESCE(?, tipo_viaje)
          WHERE usuario_id = ?
          `,
          [presupuesto, clima_preferido, tipo_viaje, user_id],
          (updateErr) => {
            if (updateErr) {
              console.error("Error actualizando preferencias:", updateErr);
              return res.status(500).json({
                success: false,
                message: "No se pudieron actualizar las preferencias",
              });
            }

            res.json({ success: true });
          }
        );
      } else {
        db.run(
          `
          INSERT INTO preferencias_usuario
          (usuario_id, presupuesto, clima_preferido, tipo_viaje)
          VALUES (?, ?, ?, ?)
          `,
          [
            user_id,
            presupuesto || null,
            clima_preferido || null,
            tipo_viaje || null,
          ],
          (insertErr) => {
            if (insertErr) {
              console.error("Error guardando preferencias:", insertErr);
              return res.status(500).json({
                success: false,
                message: "No se pudieron guardar las preferencias",
              });
            }

            res.json({ success: true });
          }
        );
      }
    }
  );
});

/*
INTERESES
*/
app.get("/intereses/:userId", (req, res) => {
  const { userId } = req.params;

  db.all(
    `
    SELECT id, usuario_id, interes
    FROM intereses_usuario
    WHERE usuario_id = ?
    ORDER BY interes ASC
    `,
    [userId],
    (err, rows) => {
      if (err) {
        console.error("Error obteniendo intereses:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudieron obtener los intereses",
        });
      }

      res.json({ success: true, intereses: rows });
    }
  );
});

app.post("/guardar_interes", (req, res) => {
  const { user_id, interes } = req.body;

  if (!user_id || !interes) {
    return res.status(400).json({
      success: false,
      message: "user_id e interes son obligatorios",
    });
  }

  db.run(
    "INSERT OR IGNORE INTO intereses_usuario(usuario_id, interes) VALUES(?, ?)",
    [user_id, interes],
    (err) => {
      if (err) {
        console.error("Error guardando interés:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudo guardar el interés",
        });
      }

      res.json({ success: true });
    }
  );
});

app.delete("/intereses", (req, res) => {
  const { user_id, interes } = req.body;

  if (!user_id || !interes) {
    return res.status(400).json({
      success: false,
      message: "user_id e interes son obligatorios",
    });
  }

  db.run(
    `DELETE FROM intereses_usuario WHERE usuario_id = ? AND interes = ?`,
    [user_id, interes],
    function (err) {
      if (err) {
        console.error("Error eliminando interés:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudo eliminar el interés",
        });
      }

      res.json({ success: true, message: "Interés eliminado correctamente" });
    }
  );
});

/*
PLANES
*/
app.get("/planes/:userId", (req, res) => {
  const { userId } = req.params;

  db.all(
    `
    SELECT 
      id,
      usuario_id,
      destino_principal,
      ruta_sugerida,
      justificacion_logica,
      explicacion_ia,
      puntaje,
      fecha_creacion
    FROM planes_viaje
    WHERE usuario_id = ?
    ORDER BY fecha_creacion DESC
    `,
    [userId],
    (err, rows) => {
      if (err) {
        console.error("Error obteniendo planes:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudieron obtener los planes",
        });
      }

      res.json({ success: true, planes: rows });
    }
  );
});

app.get("/plan/:id", (req, res) => {
  const { id } = req.params;

  db.get(
    `
    SELECT 
      id,
      usuario_id,
      destino_principal,
      ruta_sugerida,
      justificacion_logica,
      explicacion_ia,
      puntaje,
      fecha_creacion
    FROM planes_viaje
    WHERE id = ?
    `,
    [id],
    (err, row) => {
      if (err) {
        console.error("Error obteniendo plan:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudo obtener el plan",
        });
      }

      if (!row) {
        return res.status(404).json({
          success: false,
          message: "Plan no encontrado",
        });
      }

      res.json({ success: true, plan: row });
    }
  );
});

app.post("/planes", (req, res) => {
  const {
    userId,
    destino_principal,
    ruta_sugerida,
    justificacion_logica,
    explicacion_ia,
    puntaje,
  } = req.body;

  const fecha = new Date().toISOString();

  if (!userId || !destino_principal) {
    return res.status(400).json({
      success: false,
      message: "userId y destino_principal son obligatorios",
    });
  }

  db.run(
    `
    INSERT INTO planes_viaje
    (usuario_id, destino_principal, ruta_sugerida, justificacion_logica, explicacion_ia, puntaje, fecha_creacion)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [
      userId,
      destino_principal,
      ruta_sugerida || null,
      justificacion_logica || null,
      explicacion_ia || null,
      puntaje || null,
      fecha,
    ],
    (err) => {
      if (err) {
        console.error("Error guardando plan:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudo guardar el plan",
        });
      }

      res.json({ success: true });
    }
  );
});

app.delete("/planes/:id", (req, res) => {
  const { id } = req.params;

  db.run(
    `DELETE FROM planes_viaje WHERE id = ?`,
    [id],
    function (err) {
      if (err) {
        console.error("Error eliminando plan:", err);
        return res.status(500).json({
          success: false,
          message: "No se pudo eliminar el plan",
        });
      }

      res.json({ success: true, message: "Plan eliminado correctamente" });
    }
  );
});

/*
GENERAR PLAN AUTOMATICO CON PROLOG + OLLAMA
*/
app.post("/generar-plan/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const usuario = await dbGet("SELECT * FROM usuarios WHERE id = ?", [userId]);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        message: "Usuario no encontrado",
      });
    }

    const paisesVisitados = await dbAll(
      `
      SELECT p.nombre
      FROM paises_visitados pv
      INNER JOIN paises p ON pv.pais_id = p.id
      WHERE pv.usuario_id = ?
      `,
      [userId]
    );

    const intereses = await dbAll(
      `
      SELECT interes
      FROM intereses_usuario
      WHERE usuario_id = ?
      `,
      [userId]
    );

    const preferencias =
      (await dbGet(
        `
        SELECT presupuesto, clima_preferido, tipo_viaje
        FROM preferencias_usuario
        WHERE usuario_id = ?
        `,
        [userId]
      )) || {};

    if (!preferencias.presupuesto || !preferencias.clima_preferido || !preferencias.tipo_viaje) {
      return res.status(400).json({
        success: false,
        message: "Debes completar presupuesto, clima y tipo de viaje antes de generar un plan",
      });
    }

    if (intereses.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Debes registrar al menos un interés antes de generar un plan",
      });
    }

    const resultadoProlog = await generarRecomendacionDesdeProlog({
      userId,
      paisesVisitados,
      intereses,
      preferencias,
    });

    const mejorDestino = resultadoProlog.mejorDestinoNombre;
    const rutaTexto = resultadoProlog.rutaTexto;
    const puntaje = resultadoProlog.mejorDestinoPuntaje;

    if (!mejorDestino) {
      return res.status(404).json({
        success: false,
        message: "No se pudo generar una recomendación con los datos actuales",
      });
    }

    const justificacionLogica = construirJustificacionLogica({
      paisesVisitados,
      intereses,
      preferencias,
      mejorDestino,
      rutaTexto,
      puntaje,
    });

    let explicacionIA = null;

    try {
      explicacionIA = await generarExplicacionIA({
        destinoPrincipal: mejorDestino,
        rutaSugerida: rutaTexto,
        justificacionLogica,
        puntaje,
        intereses,
        preferencias,
      });
    } catch (iaError) {
      console.error("Error generando explicación con Ollama:", iaError.message);
      explicacionIA = "No se pudo generar la explicación IA en este momento.";
    }

    const resultadoInsert = await dbRun(
      `
      INSERT INTO planes_viaje
      (usuario_id, destino_principal, ruta_sugerida, justificacion_logica, explicacion_ia, puntaje, fecha_creacion)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        mejorDestino,
        rutaTexto || null,
        justificacionLogica,
        explicacionIA,
        puntaje,
        new Date().toISOString(),
      ]
    );

    res.json({
      success: true,
      plan: {
        id: resultadoInsert.lastID,
        destino_principal: mejorDestino,
        ruta_sugerida: rutaTexto,
        justificacion_logica: justificacionLogica,
        explicacion_ia: explicacionIA,
        puntaje,
      },
    });
  } catch (error) {
    console.error("Error generando plan con Prolog y Ollama:", error);
    res.status(500).json({
      success: false,
      message: "Error generando el plan automático",
      detail: error.message,
    });
  }
});

app.listen(3000, () => {
  console.log("Backend corriendo en http://localhost:3000");
});