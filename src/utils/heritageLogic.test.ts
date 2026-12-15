import test from "node:test";
import assert from "node:assert/strict";
import { stories } from "../data/stories";
import { routes } from "../data/routes";
import { achievements } from "../data/achievements";
import {
  assessVehicleRouteConditions,
  calculateDistanceKm,
  computeExplorerStats,
  estimateModeDurationMin,
  estimateTourismImpact,
  filterStories,
  formatOsrmManeuverEs,
  getRouteStories,
  orderRouteStops,
  validateCommunityStory,
  validateInvestmentInquiry,
  validateMultimodalAttachment,
} from "./heritageLogic";

test("filterStories filters by search query across title, author, and sector", () => {
  const parraResults = filterStories(stories, "Parra", "all");
  assert.equal(parraResults.length, 1);
  assert.equal(parraResults[0].id, "1");

  const pincoyaResults = filterStories(stories, "La Pincoya", "cronica");
  assert.equal(pincoyaResults.length, 1);
  assert.equal(pincoyaResults[0].sector, "La Pincoya");
});

test("filterStories filters by category and sector independently", () => {
  const antipoesia = filterStories(stories, "", "antipoesia");
  assert.ok(antipoesia.length >= 2);
  assert.ok(antipoesia.every((s) => s.category === "antipoesia"));

  const bosque = filterStories(stories, "", "all", "Bosque Santiago");
  assert.equal(bosque.length, 2);
});

test("calculateDistanceKm and orderRouteStops compute realistic Huechuraba distances", () => {
  const origin = stories[0]; // Rinconada El Salto
  const bosque = stories[3]; // Bosque Santiago
  const dist = calculateDistanceKm(origin, bosque);
  assert.ok(dist > 0.2 && dist < 2.0, `Expected <2km between Rinconada and Bosque Santiago, got ${dist}`);

  const ordered = orderRouteStops(origin, [stories[2], bosque]);
  assert.equal(ordered[0].id, origin.id);
  assert.equal(ordered[1].id, bosque.id);
});

test("getRouteStories resolves valid stories for every Huechuraba route", () => {
  for (const route of routes) {
    const resolved = getRouteStories(route, stories);
    assert.equal(resolved.length, route.storyIds.length);
  }
});

test("computeExplorerStats computes percentage and unlocked achievements accurately", () => {
  const stats = computeExplorerStats(
    [
      { storyId: "1", visited: true, completed: true },
      { storyId: "2", visited: true, completed: false },
      { storyId: "3", visited: true, completed: true },
    ],
    stories.length,
    achievements
  );
  assert.equal(stats.visitedCount, 3);
  assert.equal(stats.completedCount, 2);
  assert.equal(stats.percent, 30);
  assert.equal(stats.unlockedAchievements.length, 2); // req 1 & req 3
});

test("estimateTourismImpact scales visitors, jobs, and cultural events properly", () => {
  const impact = estimateTourismImpact({
    investmentUsd: 500000,
    projectType: "cafe-libreria",
    localEmploymentRatio: 0.8,
  });
  assert.equal(impact.estimatedAnnualVisitors, 26000);
  assert.ok(impact.estimatedDirectJobs > 10);
  assert.ok(impact.estimatedCulturalEventsYear >= 50);
});

test("validateInvestmentInquiry rejects invalid email and short messages, accepts valid payload", () => {
  const badEmail = validateInvestmentInquiry({
    name: "Ana Soto",
    organization: "Fundación Norte",
    email: "correo-invalido",
    poleId: "inv-ciudad-empresarial",
    investmentTier: "USD 250K - 900K",
    message: "Queremos abrir una librería cultural.",
  });
  assert.ok(badEmail !== null);

  const ok = validateInvestmentInquiry({
    name: "Ana Soto",
    organization: "Fundación Norte",
    email: "ana@fundacionnorte.cl",
    poleId: "inv-ciudad-empresarial",
    investmentTier: "USD 250K - 900K",
    message: "Interesados en abrir una librería y café literario en Ciudad Empresarial.",
  });
  assert.equal(ok, null);
});

test("validateCommunityStory enforces meaningful lengths", () => {
  const invalid = validateCommunityStory({
    title: "Ab",
    author: "X",
    locationName: "Y",
    summary: "Corto",
    baseText: "Muy corto",
  });
  assert.ok(invalid !== null);

  const valid = validateCommunityStory({
    title: "Tardes en la Plaza Cívica",
    author: "Lucía Paredes",
    locationName: "Plaza Cívica de Huechuraba",
    summary: "Crónica vecinal sobre lecturas de verano bajo los pimientos de la plaza.",
    baseText: "Cada viernes de enero, las familias llevaban sillas plegables bajo la sombra de los árboles para escuchar cuentos leídos en voz alta.",
  });
  assert.equal(valid, null);
});

test("validateMultimodalAttachment validates supported image/audio types and 4MB limit", () => {
  const validImg = validateMultimodalAttachment({ mimeType: "image/jpeg", sizeBytes: 250_000 });
  assert.equal(validImg.kind, "image");
  assert.equal(validImg.error, null);

  const validAudio = validateMultimodalAttachment({ mimeType: "audio/webm;codecs=opus", sizeBytes: 120_000 });
  assert.equal(validAudio.kind, "audio");
  assert.equal(validAudio.error, null);

  const tooBig = validateMultimodalAttachment({ mimeType: "image/png", sizeBytes: 5 * 1024 * 1024 });
  assert.equal(tooBig.kind, null);
  assert.ok(tooBig.error !== null);

  const unsupported = validateMultimodalAttachment({ mimeType: "application/zip", sizeBytes: 1024 });
  assert.equal(unsupported.kind, null);
  assert.ok(unsupported.error !== null);
});

test("formatOsrmManeuverEs translates road turns and roundabouts into natural Chilean Spanish", () => {
  assert.equal(
    formatOsrmManeuverEs({ type: "depart", streetName: "Avenida del Parque" }),
    "Inicia el recorrido por Avenida del Parque"
  );
  assert.equal(
    formatOsrmManeuverEs({ type: "turn", modifier: "right", streetName: "Avenida El Salto" }),
    "Gira a la derecha hacia Avenida El Salto"
  );
  assert.equal(
    formatOsrmManeuverEs({ type: "roundabout", exit: 2, streetName: "Avenida Recoleta" }),
    "En la rotonda, toma la salida 2 hacia Avenida Recoleta"
  );
  assert.equal(formatOsrmManeuverEs({ type: "arrive" }), "Llegas a la parada patrimonial");
});

test("estimateModeDurationMin and assessVehicleRouteConditions evaluate road snapping and pedestrian trails", () => {
  assert.equal(estimateModeDurationMin(1380, 12.16, "driving"), 23);
  assert.equal(estimateModeDurationMin(180, 4.5, "walking"), 60);

  const tourRoute = routes.find((r) => r.id === "5");
  assert.ok(tourRoute);
  const okCond = assessVehicleRouteConditions({
    maxWaypointSnapMeters: 74,
    vehicleFeasibility: tourRoute.vehicleFeasibility,
  });
  assert.equal(okCond.status, "apta");

  const hikingRoute = routes.find((r) => r.id === "3");
  assert.ok(hikingRoute);
  const hikeCond = assessVehicleRouteConditions({
    maxWaypointSnapMeters: 214,
    vehicleFeasibility: hikingRoute.vehicleFeasibility,
  });
  assert.equal(hikeCond.status, "solo-peatonal");

  const offroadDynamic = assessVehicleRouteConditions({ maxWaypointSnapMeters: 696 });
  assert.equal(offroadDynamic.status, "parcial");
});
