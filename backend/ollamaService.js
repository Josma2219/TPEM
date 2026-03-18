const OLLAMA_URL = "http://localhost:11434/api/generate";
const OLLAMA_MODEL = "gemma3";

async function generarExplicacionIA({
  destinoPrincipal,
  rutaSugerida,
  justificacionLogica,
  puntaje,
  intereses,
  preferencias,
}) {
  const prompt = `
Eres un experto en paises, viajes y turismo, la idea es que generes una explicación breve, clara y natural en español para un viajero que busca hacer un plan de viaje.
Escribelo como si fuera de un vendedor al cliente , y que el inicio de la respuesta sea directo, algo tipo "Te recomiendo ...." o "La mejor opcion seria..." etc etc
Contexto del plan:
- Destino principal: ${destinoPrincipal}
- Ruta sugerida: ${rutaSugerida || "No disponible"}
- Puntaje lógico: ${puntaje ?? "No disponible"}
- Justificación lógica: ${justificacionLogica}
- Intereses del usuario: ${intereses.map((i) => i.interes).join(", ") || "No definidos"}
- Presupuesto: ${preferencias?.presupuesto || "No definido"}
- Clima preferido: ${preferencias?.clima_preferido || "No definido"}
- Tipo de viaje: ${preferencias?.tipo_viaje || "No definido"}

Instrucciones:
- Explica por qué ese destino es buena opción.
- Menciona la relación con los intereses y preferencias del usuario.
- Usa un tono natural y claro.
- No uses viñetas.
- Máximo 120 palabras.
- usa un tono persuasivo, amable y profesional, como un asesor de viajes
- explica porque la ruta es coherente y optima para el viaje
- No repitas literalmente la justificación lógica; interprétala y exprésala de forma natural.
- Haz evidente que la recomendación se basa en el perfil del usuario.
- Escribe un solo párrafo.
`;

  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al generar explicación con Ollama");
  }

  return (data.response || "").trim();
}

module.exports = {
  generarExplicacionIA,
};