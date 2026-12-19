import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import {
  assessVehicleRouteConditions,
  estimateModeDurationMin,
  formatOsrmManeuverEs,
} from "./src/utils/heritageLogic.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada en los secretos del entorno.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function getAudioGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada en los secretos del entorno.");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "8mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Expand historical and literary context of a Huechuraba story
  app.post("/api/expand-story", async (req, res) => {
    try {
      const { title, author, locationName, sector, timePeriod, baseText, summary } = req.body ?? {};
      if (!title || !baseText) {
        return res.status(400).json({ error: "Faltan datos del relato para contextualizar." });
      }
      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "Eres un curador literario e historiador especializado en la comuna de Huechuraba, Santiago de Chile. Redactas notas curatoriales breves, precisas y evocadoras en español chileno culto (sin markdown excesivo, 2 a 3 párrafos claros) que conectan el texto literario con la historia territorial de Huechuraba, su preservación patrimonial y su atractivo para visitantes culturales.",
        input: `Contextualiza y amplía la lectura patrimonial de esta pieza:\nTítulo: ${title}\nAutor: ${author ?? "Archivo comunal"}\nLugar: ${locationName ?? "Huechuraba"} (${sector ?? "Huechuraba"})\nÉpoca: ${timePeriod ?? "Histórica"}\nResumen: ${summary ?? ""}\nFragmento base: ${baseText}`,
        store: false,
      });

      const expanded = interaction.output_text?.trim();
      if (!expanded) {
        return res.status(502).json({ error: "El servicio editorial no devolvió texto." });
      }
      return res.json({ expanded });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al generar la ampliación patrimonial.";
      console.error("Error /api/expand-story:", message);
      return res.status(500).json({ error: message });
    }
  });

  // 2. Multimodal conversational dialogue (text + image + audio) with a Huechuraba character
  app.post("/api/chat-character", async (req, res) => {
    try {
      const { story, messages, attachment } = req.body ?? {};
      if (!story || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Solicitud de conversación incompleta." });
      }
      const ai = getGeminiClient();

      const historyText = messages
        .slice(-8)
        .map((m: { role: string; content: string }) =>
          `${m.role === "user" ? "Visitante" : story.characterName}: ${m.content}`
        )
        .join("\n");

      const promptText = `Contexto de la obra: ${story.summary}\n\nConversación hasta ahora:\n${historyText}\n\n${
        attachment?.kind === "image"
          ? "El visitante además te muestra una fotografía adjunta. Obsérvala con atención e intégrala en tu respuesta relacionándola con Huechuraba y tu historia."
          : attachment?.kind === "audio"
          ? "El visitante te envió un mensaje de voz adjunto. Escúchalo y respóndele directamente."
          : "Responde al último mensaje del visitante:"
      }`;

      const inputBlocks: Array<
        | { type: "text"; text: string }
        | { type: "image"; mime_type: string; data: string }
        | { type: "audio"; mime_type: string; data: string }
      > = [];

      if (attachment && attachment.data && attachment.mimeType) {
        const cleanMime = String(attachment.mimeType).split(";")[0].trim();
        if (attachment.kind === "image") {
          inputBlocks.push({
            type: "image",
            mime_type: cleanMime,
            data: attachment.data,
          });
        } else if (attachment.kind === "audio") {
          inputBlocks.push({
            type: "audio",
            mime_type: cleanMime,
            data: attachment.data,
          });
        }
      }
      inputBlocks.push({ type: "text", text: promptText });

      const mentionsContext = Array.isArray(story.literaryMentions) && story.literaryMentions.length > 0
        ? `\nLugares reales de Huechuraba aludidos en la obra:\n${story.literaryMentions
            .map((m: { excerpt: string; placeName: string; curatorialNote: string }) => `- "${m.excerpt}" → ${m.placeName}: ${m.curatorialNote}`)
            .join("\n")}`
        : "";

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: `Eres ${story.characterName}, personaje o cronista vinculado a "${story.title}" (${story.author}) en ${story.locationName}, sector ${story.sector}, comuna de Huechuraba, Santiago de Chile (época: ${story.timePeriod}). Responde siempre en primera persona, con calidez, rigor histórico sobre Huechuraba y tono literario cercano (máximo 135 palabras por respuesta). Sitúa tus respuestas en calles, plazas, cerros y memoria viva de Huechuraba; si el visitante pregunta por una cita o rincón del mapa, conecta esa escena con cómo se vive ese lugar hoy. Si el usuario envía una foto o audio, coméntalo de forma natural.${mentionsContext}`,
        input: inputBlocks.length === 1 ? promptText : inputBlocks,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({ error: "No se pudo obtener respuesta del cronista." });
      }
      return res.json({ reply });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error en el diálogo literario.";
      console.error("Error /api/chat-character:", message);
      return res.status(500).json({ error: message });
    }
  });

  // 2b. Free-tier Gemini TTS for character voice replies
  app.post("/api/tts-character", async (req, res) => {
    try {
      const { text, characterName } = req.body ?? {};
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Falta el texto para narrar." });
      }
      const audioAi = getAudioGeminiClient();
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text: text.slice(0, 900),
            annotations: [
              {
                type: "speech_metadata",
                style: `Warm, expressive Chilean literary storyteller voice for ${characterName || "cronista"}`,
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language: "es-419",
              voice: "Kore",
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({ error: "No se pudo sintetizar el audio del personaje." });
      }
      return res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al generar voz con IA.";
      console.error("Error /api/tts-character:", message);
      return res.status(500).json({ error: message });
    }
  });

  // 3. Curatorial route narrative & tourism pitch for a Huechuraba route
  app.post("/api/generate-route", async (req, res) => {
    try {
      const { title, subtitle, description, sectorFocus, stops } = req.body ?? {};
      if (!title || !Array.isArray(stops)) {
        return res.status(400).json({ error: "Faltan datos de la ruta patrimonial." });
      }
      const ai = getGeminiClient();
      const stopsList = stops
        .map((s: { title: string; locationName: string; author: string }, idx: number) => `${idx + 1}. ${s.title} (${s.author}) — ${s.locationName}`)
        .join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "Eres el director de turismo cultural de Huechuraba. Redacta un guión breve de recorrido (2 párrafos en español) que enlace las paradas literarias con recomendaciones prácticas de visita, patrimonio vivo y oportunidades para emprendimientos culturales o cafés en el circuito.",
        input: `Ruta: ${title} (${subtitle ?? ""})\nSector: ${sectorFocus ?? "Huechuraba"}\nDescripción: ${description ?? ""}\nParadas:\n${stopsList}`,
        store: false,
      });

      const narrative = interaction.output_text?.trim();
      if (!narrative) {
        return res.status(502).json({ error: "No se pudo generar el guión de ruta." });
      }
      return res.json({ narrative });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al generar la narrativa de ruta.";
      console.error("Error /api/generate-route:", message);
      return res.status(500).json({ error: message });
    }
  });

  // 4. Tailored cultural tourism investment brief generator
  app.post("/api/investment-brief", async (req, res) => {
    try {
      const { poleTitle, sector, projectType, investmentUsd } = req.body ?? {};
      if (!poleTitle || !projectType) {
        return res.status(400).json({ error: "Parámetros insuficientes para el dossier." });
      }
      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "Eres un asesor estratégico de inversión turística y patrimonio cultural para la comuna de Huechuraba, Santiago. Entrega un memo ejecutivo conciso (3 puntos breves en texto limpio sin asteriscos excesivos) sobre cómo articular este proyecto con la identidad literaria, la conectividad de Huechuraba y el turismo sostenible.",
        input: `Polo territorial: ${poleTitle} (Sector: ${sector})\nTipo de iniciativa: ${projectType}\nInversión referencial: USD ${Number(investmentUsd || 300000).toLocaleString("es-CL")}`,
        store: false,
      });

      const brief = interaction.output_text?.trim();
      if (!brief) {
        return res.status(502).json({ error: "No se pudo redactar el memo de inversión." });
      }
      return res.json({ brief });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al generar el dossier de inversión.";
      console.error("Error /api/investment-brief:", message);
      return res.status(500).json({ error: message });
    }
  });

  // 4b. Analyze a local Huechuraba writer's work: extract summary, main character & mapped literary quotes
  app.post("/api/analyze-writer-work", async (req, res) => {
    try {
      const { title, author, sector, text } = req.body ?? {};
      if (!text || typeof text !== "string" || text.trim().length < 25) {
        return res.status(400).json({ error: "Escribe al menos un fragmento de 25 caracteres para analizar la obra." });
      }

      const ai = getGeminiClient();
      const huechurabaAnchors = [
        "Plaza Cívica de Huechuraba (Casco Histórico): lat -33.3738, lng -70.6462",
        "Biblioteca Pública Municipal de Huechuraba (Casco Histórico, Av. Recoleta 5640): lat -33.3746, lng -70.6428",
        "Casona Ex Viña Conchalí y Casa Keymer (Casco Histórico): lat -33.3728, lng -70.6476",
        "Centro Cultural La Pincoya Rosa Trauka (La Pincoya): lat -33.3638, lng -70.6412",
        "Casa de Nicanor Parra (Rinconada El Salto): lat -33.3852, lng -70.6194",
        "Bosque Santiago y Museo Vivienda Tradicional (Bosque Santiago): lat -33.3886, lng -70.6145",
        "Sendero Mirador Cerro El Carbón (Bosque Santiago): lat -33.3821, lng -70.6022",
        "Café Literario de Huechuraba (Pedro Fontova): lat -33.3612, lng -70.6685",
        "Camino El Barrancón, Faldeos Norte (El Barrancón): lat -33.3472, lng -70.6489",
        "Ciudad Empresarial, Paseo del Parque (Ciudad Empresarial): lat -33.3894, lng -70.6258",
      ].join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "Eres curador literario de Huechuraba, Santiago de Chile. Analiza el texto de un escritor comunal y extrae: (1) una reseña breve de 1-2 oraciones en español, (2) el nombre de un personaje principal o narrador del texto con quien los lectores puedan conversar, y (3) hasta 3 citas literarias textuales (cada 'excerpt' debe aparecer EXACTAMENTE igual dentro del texto entregado) asociadas a lugares reales de Huechuraba usando las coordenadas de referencia.",
        input: `Título: ${title || "Obra sin título"}\nAutor: ${author || "Escritor comunal"}\nSector principal: ${sector || "Huechuraba"}\n\nLugares de referencia en Huechuraba:\n${huechurabaAnchors}\n\nTexto de la obra:\n${text.slice(0, 3500)}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              summary: { type: "string" },
              characterName: { type: "string" },
              mentions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    excerpt: { type: "string" },
                    literaryFigure: { type: "string" },
                    placeName: { type: "string" },
                    sector: { type: "string" },
                    latitude: { type: "number" },
                    longitude: { type: "number" },
                    curatorialNote: { type: "string" },
                  },
                  required: [
                    "excerpt",
                    "literaryFigure",
                    "placeName",
                    "sector",
                    "latitude",
                    "longitude",
                    "curatorialNote",
                  ],
                },
              },
            },
            required: ["summary", "characterName", "mentions"],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        return res.status(502).json({ error: "La IA no devolvió resultados para esta obra." });
      }
      const parsed = JSON.parse(raw);
      return res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al analizar la obra literaria.";
      console.error("Error /api/analyze-writer-work:", message);
      return res.status(500).json({ error: message });
    }
  });

  // 5. Real OpenStreetMap street-snapped routing (OSRM) for vehicle & walking tourist routes
  app.post("/api/route-directions", async (req, res) => {
    try {
      const { stops, mode, vehicleFeasibility } = req.body ?? {};
      if (!Array.isArray(stops) || stops.length < 2 || stops.length > 12) {
        return res.status(400).json({ error: "Se requieren entre 2 y 12 paradas válidas para trazar la ruta." });
      }

      const validStops = stops.every(
        (s: { latitude?: unknown; longitude?: unknown }) =>
          typeof s?.latitude === "number" &&
          Number.isFinite(s.latitude) &&
          typeof s?.longitude === "number" &&
          Number.isFinite(s.longitude)
      );
      if (!validStops) {
        return res.status(400).json({ error: "Coordenadas inválidas para el trazado vial." });
      }

      const routeMode = mode === "walking" ? "walking" : "driving";
      const osrmProfile = routeMode === "walking" ? "foot" : "driving";
      const coordString = stops
        .map((s: { latitude: number; longitude: number }) => `${s.longitude},${s.latitude}`)
        .join(";");

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);

      try {
        const osrmUrl = `https://router.project-osrm.org/route/v1/${osrmProfile}/${coordString}?overview=full&geometries=geojson&steps=true`;
        const osrmRes = await fetch(osrmUrl, {
          signal: controller.signal,
          headers: { "User-Agent": "HuellaAndante-Huechuraba/1.0" },
        });
        if (!osrmRes.ok) {
          throw new Error(`OSRM respondió con estado ${osrmRes.status}`);
        }
        const osrmData = (await osrmRes.json()) as {
          code?: string;
          routes?: Array<{
            distance: number;
            duration: number;
            geometry?: { coordinates?: [number, number][] };
            legs?: Array<{
              steps?: Array<{
                name?: string;
                distance: number;
                duration: number;
                maneuver?: {
                  type?: string;
                  modifier?: string;
                  exit?: number;
                };
              }>;
            }>;
          }>;
          waypoints?: Array<{ name?: string; distance?: number }>;
        };

        const route = osrmData.routes?.[0];
        const rawCoords = route?.geometry?.coordinates;
        if (osrmData.code !== "Ok" || !route || !Array.isArray(rawCoords) || rawCoords.length < 2) {
          return res.status(502).json({ error: "No fue posible encontrar una ruta por vías permitidas entre estas paradas." });
        }

        const coordinates: [number, number][] = rawCoords.map(([lon, lat]) => [lat, lon]);
        const distanceKm = Number((route.distance / 1000).toFixed(2));
        const durationMin = estimateModeDurationMin(route.duration, distanceKm, routeMode);

        const steps: Array<{
          instruction: string;
          streetName: string;
          distanceMeters: number;
          durationSeconds: number;
        }> = [];
        const streetSet = new Set<string>();

        for (const leg of route.legs ?? []) {
          for (const step of leg.steps ?? []) {
            const streetName = (step.name || "").trim();
            if (streetName) streetSet.add(streetName);
            const mType = step.maneuver?.type;
            if (!streetName && step.distance < 20 && mType !== "depart" && mType !== "arrive") {
              continue;
            }
            const instruction = formatOsrmManeuverEs({
              type: mType,
              modifier: step.maneuver?.modifier,
              streetName,
              exit: step.maneuver?.exit,
            });
            steps.push({
              instruction,
              streetName,
              distanceMeters: Math.round(step.distance),
              durationSeconds: Math.round(step.duration),
            });
          }
        }

        const waypointSnaps = (osrmData.waypoints ?? []).map((w) => ({
          name: (w.name || "").trim(),
          distanceMeters: Math.round(w.distance ?? 0),
        }));
        const maxWaypointSnapMeters = waypointSnaps.reduce(
          (max, w) => Math.max(max, w.distanceMeters),
          0
        );

        const conditionAssessment = assessVehicleRouteConditions({
          maxWaypointSnapMeters,
          vehicleFeasibility,
        });

        return res.json({
          mode: routeMode,
          coordinates,
          distanceKm,
          durationMin,
          steps: steps.slice(0, 45),
          streetNames: Array.from(streetSet).slice(0, 12),
          maxWaypointSnapMeters,
          waypointSnaps,
          roadSnapped: true,
          conditionAssessment,
        });
      } finally {
        clearTimeout(timeout);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al consultar la red vial de Huechuraba.";
      console.error("Error /api/route-directions:", message);
      return res.status(502).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Huella Andante server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
