import type {
  Achievement,
  CulturalRoute,
  InvestmentInquiry,
  LiteraryMention,
  RouteTransportMode,
  Story,
  StoryCategory,
  UserProgress,
  VehicleConditionAssessment,
  VehicleFeasibility,
} from "../types/index.ts";

export function filterStories(
  allStories: Story[],
  search: string,
  category: "all" | StoryCategory,
  sector: string = "all"
): Story[] {
  const q = search.trim().toLowerCase();
  return allStories.filter((story) => {
    const matchesCategory = category === "all" || story.category === category;
    const matchesSector = sector === "all" || story.sector === sector;
    if (!matchesCategory || !matchesSector) return false;
    if (!q) return true;
    return (
      story.title.toLowerCase().includes(q) ||
      story.author.toLowerCase().includes(q) ||
      story.locationName.toLowerCase().includes(q) ||
      story.sector.toLowerCase().includes(q) ||
      story.summary.toLowerCase().includes(q)
    );
  });
}

export function calculateDistanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function orderRouteStops<T extends { latitude: number; longitude: number }>(
  origin: T,
  stops: T[]
): T[] {
  if (stops.length === 0) return [origin];
  const remaining = [...stops];
  const ordered: T[] = [origin];
  while (remaining.length > 0) {
    const current = ordered[ordered.length - 1];
    let nearestIndex = 0;
    let nearestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const dist = calculateDistanceKm(current, remaining[i]);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIndex = i;
      }
    }
    ordered.push(remaining.splice(nearestIndex, 1)[0]);
  }
  return ordered;
}

export function getRouteStories(route: CulturalRoute, allStories: Story[]): Story[] {
  return route.storyIds
    .map((id) => allStories.find((s) => s.id === id))
    .filter((s): s is Story => Boolean(s));
}

export function computeExplorerStats(
  progress: UserProgress[],
  totalStories: number,
  allAchievements: Achievement[]
) {
  const visitedCount = progress.filter((p) => p.visited).length;
  const completedCount = progress.filter((p) => p.completed).length;
  const percent = totalStories > 0 ? Math.min(100, Math.round((visitedCount / totalStories) * 100)) : 0;
  const unlockedAchievements = allAchievements.filter((a) => visitedCount >= a.requirement);
  return {
    visitedCount,
    completedCount,
    percent,
    unlockedAchievements,
  };
}

export interface InvestmentEstimateInput {
  investmentUsd: number;
  projectType: "cafe-libreria" | "eco-lodge" | "hotel-boutique" | "residencia-cultural";
  localEmploymentRatio: number; // 0.3 to 1.0
}

export interface InvestmentEstimateResult {
  estimatedAnnualVisitors: number;
  estimatedDirectJobs: number;
  estimatedCulturalEventsYear: number;
  paybackYearsRange: string;
}

export function estimateTourismImpact(input: InvestmentEstimateInput): InvestmentEstimateResult {
  const clampedUsd = Math.max(50000, Math.min(10000000, input.investmentUsd));
  const employmentFactor = Math.max(0.3, Math.min(1, input.localEmploymentRatio));

  const multipliers: Record<InvestmentEstimateInput["projectType"], { visitorsPer100k: number; jobsPer100k: number; eventsPer100k: number; payback: string }> = {
    "cafe-libreria": { visitorsPer100k: 5200, jobsPer100k: 3.4, eventsPer100k: 14, payback: "2.8 – 3.5 años" },
    "eco-lodge": { visitorsPer100k: 2600, jobsPer100k: 2.2, eventsPer100k: 6, payback: "4.0 – 5.2 años" },
    "hotel-boutique": { visitorsPer100k: 2100, jobsPer100k: 2.8, eventsPer100k: 5, payback: "4.5 – 6.0 años" },
    "residencia-cultural": { visitorsPer100k: 3400, jobsPer100k: 2.5, eventsPer100k: 18, payback: "3.2 – 4.4 años" },
  };

  const m = multipliers[input.projectType];
  const units = clampedUsd / 100000;
  return {
    estimatedAnnualVisitors: Math.round(units * m.visitorsPer100k),
    estimatedDirectJobs: Math.max(2, Math.round(units * m.jobsPer100k * (0.7 + 0.5 * employmentFactor))),
    estimatedCulturalEventsYear: Math.max(4, Math.round(units * m.eventsPer100k)),
    paybackYearsRange: m.payback,
  };
}

export function validateInvestmentInquiry(data: Omit<InvestmentInquiry, "id" | "createdAt">): string | null {
  if (!data.name.trim() || data.name.trim().length < 2) {
    return "Ingresa tu nombre completo.";
  }
  if (!data.organization.trim()) {
    return "Indica tu institución, empresa o colectivo.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email.trim())) {
    return "Ingresa un correo electrónico válido.";
  }
  if (!data.message.trim() || data.message.trim().length < 10) {
    return "Describe brevemente tu interés de inversión o alianza (mínimo 10 caracteres).";
  }
  return null;
}

export function validateCommunityStory(data: {
  title: string;
  author: string;
  locationName: string;
  summary: string;
  baseText: string;
}): string | null {
  if (data.title.trim().length < 3) return "El título debe tener al menos 3 caracteres.";
  if (data.author.trim().length < 2) return "Indica el nombre del autor o cronista.";
  if (data.locationName.trim().length < 3) return "Indica el lugar o hito de Huechuraba.";
  if (data.summary.trim().length < 15) return "La reseña debe tener al menos 15 caracteres.";
  if (data.baseText.trim().length < 30) return "El relato o poema debe tener al menos 30 caracteres.";
  return null;
}

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_AUDIO_MIME = new Set([
  "audio/webm",
  "audio/mp3",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
]);

export function validateMultimodalAttachment(file: {
  mimeType: string;
  sizeBytes: number;
}): { kind: "image" | "audio"; error: null } | { kind: null; error: string } {
  const maxBytes = 4 * 1024 * 1024;
  if (file.sizeBytes <= 0) {
    return { kind: null, error: "El archivo adjunto está vacío." };
  }
  if (file.sizeBytes > maxBytes) {
    return { kind: null, error: "El archivo supera el límite de 4 MB." };
  }
  const normalized = file.mimeType.split(";")[0].trim().toLowerCase();
  if (ALLOWED_IMAGE_MIME.has(normalized)) {
    return { kind: "image", error: null };
  }
  if (ALLOWED_AUDIO_MIME.has(normalized)) {
    return { kind: "audio", error: null };
  }
  return {
    kind: null,
    error: "Formato no compatible. Usa imágenes (JPG, PNG, WebP) o audio (WebM, MP3, WAV).",
  };
}

const MODIFIER_LABELS: Record<string, string> = {
  left: "a la izquierda",
  right: "a la derecha",
  "slight left": "levemente a la izquierda",
  "slight right": "levemente a la derecha",
  "sharp left": "cerrado a la izquierda",
  "sharp right": "cerrado a la derecha",
  straight: "recto",
  uturn: "en U",
};

export function formatOsrmManeuverEs(input: {
  type?: string;
  modifier?: string;
  streetName?: string;
  exit?: number;
}): string {
  const street = (input.streetName || "").trim();
  const mod = input.modifier ? MODIFIER_LABELS[input.modifier] || "" : "";
  const toward = street ? `hacia ${street}` : "por la vía habilitada";

  switch (input.type) {
    case "depart":
      return street ? `Inicia el recorrido por ${street}` : "Inicia el recorrido por la vía local";
    case "arrive":
      return "Llegas a la parada patrimonial";
    case "roundabout":
    case "rotary": {
      const exitStr = input.exit ? `toma la salida ${input.exit}` : "toma la salida";
      return street ? `En la rotonda, ${exitStr} hacia ${street}` : `En la rotonda, ${exitStr}`;
    }
    case "merge":
      return `Incorpórate ${mod ? `${mod} ` : ""}${toward}`.trim();
    case "fork":
      return `En la bifurcación, mantente ${mod || "en ruta"} ${toward}`.trim();
    case "end of road":
      return `Al final de la calle, gira ${mod || ""} ${toward}`.replace(/\s+/g, " ").trim();
    case "new name":
    case "continue":
      return street ? `Continúa por ${street}` : "Continúa por la vía actual";
    case "turn":
    default:
      if (mod === "en U") {
        return street ? `Retorna en U hacia ${street}` : "Retorna en U donde esté permitido";
      }
      return `Gira ${mod || ""} ${toward}`.replace(/\s+/g, " ").trim();
  }
}

export function estimateModeDurationMin(
  osrmDurationSec: number,
  distanceKm: number,
  mode: RouteTransportMode
): number {
  if (mode === "walking") {
    // 4.5 km/h realistic cultural walking speed
    return Math.max(2, Math.round((distanceKm / 4.5) * 60));
  }
  return Math.max(1, Math.round(osrmDurationSec / 60));
}

export function assessVehicleRouteConditions(input: {
  maxWaypointSnapMeters: number;
  vehicleFeasibility?: VehicleFeasibility;
}): VehicleConditionAssessment {
  const vf = input.vehicleFeasibility;

  if (vf && !vf.allowed) {
    return {
      status: "solo-peatonal",
      label: vf.statusLabel,
      detail: vf.conditionNote,
    };
  }

  if (vf && vf.partialOnly) {
    return {
      status: "parcial",
      label: vf.statusLabel,
      detail: vf.conditionNote,
    };
  }

  if (input.maxWaypointSnapMeters > 220) {
    return {
      status: "parcial",
      label: "Vehículo hasta vía cercana + acceso final a pie",
      detail: `Uno de los puntos patrimoniales está a ${Math.round(
        input.maxWaypointSnapMeters
      )} m de la calle vehicular más próxima; conduce hasta el punto de detención señalado y completa el último tramo caminando.`,
    };
  }

  return {
    status: "apta",
    label: vf?.statusLabel ?? "Apta para vehículo por calles permitidas",
    detail:
      vf?.conditionNote ??
      "Todas las paradas conectan por avenidas y calles urbanas habilitadas para circulación vehicular.",
  };
}

export interface TextMentionSegment {
  text: string;
  mention?: LiteraryMention;
}

export function splitTextByMentions(
  paragraph: string,
  mentions: LiteraryMention[] = []
): TextMentionSegment[] {
  if (!paragraph || mentions.length === 0) {
    return [{ text: paragraph }];
  }

  let segments: TextMentionSegment[] = [{ text: paragraph }];

  for (const mention of mentions) {
    const excerpt = mention.excerpt.trim();
    if (!excerpt) continue;

    const nextSegments: TextMentionSegment[] = [];
    for (const seg of segments) {
      if (seg.mention) {
        nextSegments.push(seg);
        continue;
      }
      const lowerText = seg.text.toLowerCase();
      const lowerExcerpt = excerpt.toLowerCase();
      const matchIdx = lowerText.indexOf(lowerExcerpt);
      if (matchIdx === -1) {
        nextSegments.push(seg);
        continue;
      }
      if (matchIdx > 0) {
        nextSegments.push({ text: seg.text.slice(0, matchIdx) });
      }
      nextSegments.push({
        text: seg.text.slice(matchIdx, matchIdx + excerpt.length),
        mention,
      });
      const after = seg.text.slice(matchIdx + excerpt.length);
      if (after) {
        nextSegments.push({ text: after });
      }
    }
    segments = nextSegments;
  }

  return segments;
}


