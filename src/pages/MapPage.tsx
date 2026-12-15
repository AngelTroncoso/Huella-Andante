import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  BookOpen,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Footprints,
  Loader2,
  MapPin,
  MessageCircle,
  Moon,
  Navigation,
  Route as RouteIcon,
  Sun,
  X,
} from "lucide-react";
import { landmarks } from "../data/landmarks";
import { routes } from "../data/routes";
import { useHeritage } from "../contexts/HeritageContext";
import {
  CulturalLandmark,
  CulturalRoute,
  RouteTransportMode,
  Story,
  StreetRoutingResult,
} from "../types";
import { orderRouteStops } from "../utils/heritageLogic";
import HuechurabaLeafletMap from "../components/HuechurabaLeafletMap";

type LayerFilter = "all" | "stories" | "cultural" | "inversion";

export default function MapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { allStories, progress } = useHeritage();

  const [layerFilter, setLayerFilter] = useState<LayerFilter>("all");
  const [darkTiles, setDarkTiles] = useState(false);
  const [transportMode, setTransportMode] = useState<RouteTransportMode>("driving");
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [selectedLandmark, setSelectedLandmark] = useState<CulturalLandmark | null>(null);
  const [activeRoute, setActiveRoute] = useState<CulturalRoute | null>(null);
  const [activeRouteStops, setActiveRouteStops] = useState<
    Array<{ latitude: number; longitude: number; label: string; kind: string }>
  >([]);
  const [activeRouteName, setActiveRouteName] = useState<string | null>(null);

  const [streetRoute, setStreetRoute] = useState<StreetRoutingResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [stepsExpanded, setStepsExpanded] = useState(true);

  const visitedIds = useMemo(
    () => new Set(progress.filter((p) => p.visited).map((p) => p.storyId)),
    [progress]
  );

  // Fetch street-snapped OSRM route whenever stops or transport mode change
  useEffect(() => {
    if (activeRouteStops.length < 2) {
      setStreetRoute(null);
      setRouteError(null);
      setRouteLoading(false);
      return;
    }

    let cancelled = false;
    setRouteLoading(true);
    setRouteError(null);

    fetch("/api/route-directions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stops: activeRouteStops.map((s) => ({
          latitude: s.latitude,
          longitude: s.longitude,
          label: s.label,
        })),
        mode: transportMode,
        vehicleFeasibility: activeRoute?.vehicleFeasibility,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "No se pudo trazar la ruta por calles permitidas.");
        }
        return data as StreetRoutingResult;
      })
      .then((data) => {
        if (!cancelled) {
          setStreetRoute(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setStreetRoute(null);
          setRouteError(
            err instanceof Error
              ? err.message
              : "No se pudo conectar con el servicio vial; mostrando trazado referencial."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setRouteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeRouteStops, transportMode, activeRoute]);

  const activatePresetRoute = useCallback(
    (foundRoute: CulturalRoute, modeOverride?: RouteTransportMode) => {
      const stops = foundRoute.storyIds
        .map((sid) => allStories.find((s) => s.id === sid))
        .filter((s): s is Story => Boolean(s));
      if (stops.length === 0) return;

      const resolvedMode: RouteTransportMode =
        modeOverride ??
        (foundRoute.difficulty === "Senderismo" ? "walking" : "driving");

      setTransportMode(resolvedMode);
      setActiveRoute(foundRoute);
      setSelectedStory(stops[0]);
      setSelectedLandmark(null);
      setActiveRouteName(foundRoute.title);
      setActiveRouteStops(
        stops.map((s) => ({
          latitude: s.latitude,
          longitude: s.longitude,
          label: `${s.title} (${s.sector})`,
          kind: "Relato patrimonial",
        }))
      );
      setStepsExpanded(true);
    },
    [allStories]
  );

  // Handle ?story=id, ?route=id, and ?mode=driving|walking on arrival
  useEffect(() => {
    const storyId = searchParams.get("story");
    const routeId = searchParams.get("route");
    const modeParam = searchParams.get("mode");
    const parsedMode: RouteTransportMode | undefined =
      modeParam === "walking" || modeParam === "driving" ? modeParam : undefined;

    if (storyId) {
      const found = allStories.find((s) => s.id === storyId);
      if (found) {
        setSelectedStory(found);
        setSelectedLandmark(null);
      }
    }

    if (routeId) {
      const foundRoute = routes.find((r) => r.id === routeId);
      if (foundRoute) {
        activatePresetRoute(foundRoute, parsedMode);
      }
    }
  }, [searchParams, allStories, activatePresetRoute]);

  const visibleStories = useMemo(() => {
    if (layerFilter === "cultural" || layerFilter === "inversion") return [];
    return allStories;
  }, [allStories, layerFilter]);

  const visibleLandmarks = useMemo(() => {
    if (layerFilter === "stories") return [];
    if (layerFilter === "inversion") {
      return landmarks.filter((l) => l.type === "inversion");
    }
    if (layerFilter === "cultural") {
      return landmarks.filter((l) => l.type !== "inversion");
    }
    return landmarks;
  }, [layerFilter]);

  const handleTraceNearbyRoute = (originStory: Story) => {
    const nearbyLandmarks = landmarks.slice(0, 3);
    const ordered = orderRouteStops(
      {
        latitude: originStory.latitude,
        longitude: originStory.longitude,
        label: originStory.title,
        kind: "Punto de inicio",
      },
      nearbyLandmarks.map((l) => ({
        latitude: l.latitude,
        longitude: l.longitude,
        label: l.name,
        kind: l.sector,
      }))
    );
    setActiveRoute(null);
    setActiveRouteName(`Circuito vial desde ${originStory.sector}`);
    setActiveRouteStops(ordered);
    setStepsExpanded(true);
  };

  const handleClearRoute = () => {
    setActiveRoute(null);
    setActiveRouteName(null);
    setActiveRouteStops([]);
    setStreetRoute(null);
    setRouteError(null);
    if (searchParams.has("route") || searchParams.has("mode")) {
      const next = new URLSearchParams(searchParams);
      next.delete("route");
      next.delete("mode");
      setSearchParams(next, { replace: true });
    }
  };

  const openRouteInGoogleMaps = () => {
    if (activeRouteStops.length < 2) return;
    const origin = `${activeRouteStops[0].latitude},${activeRouteStops[0].longitude}`;
    const destination = `${activeRouteStops[activeRouteStops.length - 1].latitude},${
      activeRouteStops[activeRouteStops.length - 1].longitude
    }`;
    const waypoints = activeRouteStops
      .slice(1, -1)
      .map((s) => `${s.latitude},${s.longitude}`)
      .join("|");
    const travelmode = transportMode === "driving" ? "driving" : "walking";
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
      waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : ""
    }&travelmode=${travelmode}`;
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.click();
  };

  const touristVehicleRoute = useMemo(
    () => routes.find((r) => r.id === "5") ?? routes[0],
    []
  );

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E2EB] pb-4">
        <div>
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            Cartografía Cultural · Huechuraba
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#101D35] sm:text-3xl">
            Mapa literario y guía turística por calles
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick launch for official tourist driving route */}
          <button
            type="button"
            onClick={() => activatePresetRoute(touristVehicleRoute, "driving")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeRoute?.id === touristVehicleRoute.id && transportMode === "driving"
                ? "bg-[#1E3C86] text-white"
                : "bg-[#0050EE] text-white hover:bg-[#1E3C86]"
            }`}
          >
            <Car className="h-3.5 w-3.5" />
            Ruta turística en vehículo
          </button>

          {/* Transport Mode Toggle */}
          <div
            role="group"
            aria-label="Modo de desplazamiento"
            className="flex items-center gap-1 rounded-md border border-[#D8E2EB] bg-[#EDF2F8] p-1"
          >
            <button
              type="button"
              onClick={() => setTransportMode("driving")}
              aria-pressed={transportMode === "driving"}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                transportMode === "driving"
                  ? "bg-white text-[#0050EE] shadow-xs"
                  : "text-[#4A5872] hover:text-[#101D35]"
              }`}
            >
              <Car className="h-3.5 w-3.5" />
              Vehículo
            </button>
            <button
              type="button"
              onClick={() => setTransportMode("walking")}
              aria-pressed={transportMode === "walking"}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                transportMode === "walking"
                  ? "bg-white text-[#0050EE] shadow-xs"
                  : "text-[#4A5872] hover:text-[#101D35]"
              }`}
            >
              <Footprints className="h-3.5 w-3.5" />
              A pie
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-md border border-[#D8E2EB] bg-[#EDF2F8] p-1">
            {(
              [
                { id: "all", label: "Todo" },
                { id: "stories", label: "Relatos" },
                { id: "cultural", label: "Centros" },
                { id: "inversion", label: "Inversión" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLayerFilter(tab.id)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  layerFilter === tab.id
                    ? "bg-white text-[#101D35] shadow-xs"
                    : "text-[#4A5872] hover:text-[#101D35]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDarkTiles((prev) => !prev)}
            aria-label={darkTiles ? "Cambiar a mapa claro" : "Cambiar a mapa nocturno"}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs font-medium text-[#101D35] hover:bg-[#EDF2F8] whitespace-nowrap shrink-0"
          >
            {darkTiles ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {darkTiles ? "Claro" : "Oscuro"}
          </button>
        </div>
      </div>

      {/* Main Split: Interactive Map + Side Directory / Inspector */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="relative h-[460px] lg:h-[580px] overflow-hidden rounded-lg border border-[#D8E2EB]">
            <HuechurabaLeafletMap
              stories={visibleStories}
              landmarks={visibleLandmarks}
              selectedStoryId={selectedStory?.id ?? null}
              selectedLandmarkId={selectedLandmark?.id ?? null}
              visitedIds={visitedIds}
              routePoints={activeRouteStops}
              routeGeometry={streetRoute?.coordinates ?? null}
              allowStraightFallback={Boolean(routeError)}
              transportMode={transportMode}
              darkTiles={darkTiles}
              onSelectStory={(s) => {
                setSelectedStory(s);
                setSelectedLandmark(null);
              }}
              onSelectLandmark={(lm) => {
                setSelectedLandmark(lm);
                setSelectedStory(null);
              }}
            />

            {routeLoading && (
              <div className="absolute top-3 right-3 z-[400] inline-flex items-center gap-2 rounded-md border border-[#D8E2EB] bg-[#F7F9FC]/95 px-3 py-2 text-xs font-medium text-[#101D35] shadow-sm backdrop-blur-md">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0050EE]" />
                Calculando calles permitidas...
              </div>
            )}

            {activeRouteName && activeRouteStops.length >= 2 && (
              <div className="absolute bottom-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D8E2EB] bg-[#F7F9FC]/95 px-3.5 py-2.5 backdrop-blur-md">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#101D35]">
                  {transportMode === "driving" ? (
                    <Car className="h-4 w-4 text-[#0050EE]" />
                  ) : (
                    <RouteIcon className="h-4 w-4 text-[#0050EE]" />
                  )}
                  <span>{activeRouteName}</span>
                  {streetRoute && (
                    <span className="font-mono-tabular text-[#0050EE]">
                      · {streetRoute.distanceKm} km · {streetRoute.durationMin} min
                    </span>
                  )}
                  <span className="text-[#4A5872] font-normal">
                    · {activeRouteStops.length} paradas
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openRouteInGoogleMaps}
                    className="inline-flex items-center gap-1 rounded border border-[#D8E2EB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                  >
                    <Navigation className="h-3 w-3 text-[#0050EE]" />
                    GPS
                  </button>
                  <button
                    type="button"
                    onClick={handleClearRoute}
                    aria-label="Limpiar ruta trazada"
                    className="rounded p-1 text-[#4A5872] hover:bg-[#EDF2F8] hover:text-[#101D35]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#4A5872]">
            <span><strong className="font-mono-tabular text-[#0050EE]">01–10</strong> Relatos literarios</span>
            <span aria-hidden="true">·</span>
            <span><strong className="font-mono-tabular text-[#101D35]">BIB</strong> Bibliotecas y cafés</span>
            <span aria-hidden="true">·</span>
            <span><strong className="font-mono-tabular text-[#101D35]">CC</strong> Centros culturales</span>
            <span aria-hidden="true">·</span>
            <span><strong className="font-mono-tabular text-[#101D35]">PAT / NAT</strong> Patrimonio y parques</span>
            <span aria-hidden="true">·</span>
            <span><strong className="font-mono-tabular text-[#945D00]">INV</strong> Polo de inversión</span>
          </div>

          {/* Road-snapped turn-by-turn vehicle & tourist guide panel */}
          {activeRouteStops.length >= 2 && (
            <section
              aria-label="Guía vial y condiciones del recorrido"
              className="mt-5 rounded-lg border border-[#D8E2EB] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D8E2EB] pb-4">
                <div>
                  <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
                    {transportMode === "driving"
                      ? "Guía turística en vehículo · Avenidas y calles permitidas"
                      : "Guía peatonal · Trazado por vías de Huechuraba"}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[#101D35]">
                    {activeRouteName}
                  </h2>
                </div>

                {streetRoute && (
                  <div className="flex items-center gap-4 text-xs tabular-nums">
                    <div>
                      <span className="text-[#4A5872]">Distancia vial</span>
                      <p className="font-mono-tabular text-sm font-semibold text-[#0050EE]">
                        {streetRoute.distanceKm} km
                      </p>
                    </div>
                    <div>
                      <span className="text-[#4A5872]">Tiempo estimado</span>
                      <p className="font-mono-tabular text-sm font-semibold text-[#101D35]">
                        {streetRoute.durationMin} min
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <ol className="mt-4 grid gap-x-6 gap-y-1.5 border-b border-[#D8E2EB] pb-4 text-xs text-[#4A5872] sm:grid-cols-2">
                {activeRouteStops.map((stop, idx) => (
                  <li key={idx} className="flex items-baseline gap-2">
                    <span className="font-mono-tabular font-semibold text-[#0050EE]">
                      0{idx + 1}.
                    </span>
                    <span className="text-[#101D35]">{stop.label}</span>
                  </li>
                ))}
              </ol>

              {routeError && (
                <p
                  role="alert"
                  className="mt-4 flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{routeError}</span>
                </p>
              )}

              {streetRoute && (
                <div className="mt-4 space-y-4">
                  {/* Condition assessment */}
                  <div
                    className={`rounded-md border p-3.5 text-xs ${
                      streetRoute.conditionAssessment.status === "apta"
                        ? "border-[#0050EE]/25 bg-[#EDF2F8]/80 text-[#101D35]"
                        : "border-amber-300 bg-amber-50/80 text-amber-950"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {streetRoute.conditionAssessment.status === "apta" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0050EE]" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#945D00]" />
                      )}
                      <div>
                        <p className="font-semibold">
                          Condición vehicular: {streetRoute.conditionAssessment.label}
                        </p>
                        <p className="mt-1 leading-relaxed text-[#4A5872]">
                          {streetRoute.conditionAssessment.detail}
                        </p>
                        {activeRoute?.vehicleFeasibility.parkingInfo && (
                          <p className="mt-1.5 font-medium text-[#101D35]">
                            Estacionamiento: {activeRoute.vehicleFeasibility.parkingInfo}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Named streets & avenues used */}
                  {streetRoute.streetNames.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-[#4A5872]">
                        Avenidas y calles habilitadas del tramo
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#101D35]">
                        {streetRoute.streetNames.join(" · ")}
                      </p>
                    </div>
                  )}

                  {/* Collapsible turn-by-turn steps */}
                  {streetRoute.steps.length > 0 && (
                    <div className="border-t border-[#D8E2EB] pt-3">
                      <button
                        type="button"
                        onClick={() => setStepsExpanded((prev) => !prev)}
                        className="flex w-full items-center justify-between text-xs font-semibold text-[#0050EE] hover:underline"
                      >
                        <span>
                          Indicaciones giro a giro ({streetRoute.steps.length} tramos viales)
                        </span>
                        {stepsExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>

                      {stepsExpanded && (
                        <ol className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1 text-xs">
                          {streetRoute.steps.map((step, i) => (
                            <li
                              key={i}
                              className="flex items-baseline justify-between gap-3 border-b border-[#D8E2EB]/60 pb-2 last:border-b-0"
                            >
                              <div className="flex items-baseline gap-2.5">
                                <span className="font-mono-tabular text-[11px] font-semibold text-[#945D00]">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                                <span className="text-[#101D35]">{step.instruction}</span>
                              </div>
                              {step.distanceMeters > 0 && (
                                <span className="font-mono-tabular shrink-0 text-[#4A5872]">
                                  {step.distanceMeters >= 1000
                                    ? `${(step.distanceMeters / 1000).toFixed(1)} km`
                                    : `${step.distanceMeters} m`}
                                </span>
                              )}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Side Inspector & Directory */}
        <aside className="flex flex-col gap-4 lg:col-span-4">
          {selectedStory ? (
            <div className="rounded-lg border border-[#D8E2EB] bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
                  {selectedStory.accessionCode} · {selectedStory.sector}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedStory(null)}
                  aria-label="Cerrar ficha seleccionada"
                  className="text-[#4A5872] hover:text-[#101D35]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h2 className="mt-2 font-display text-xl font-semibold text-[#101D35]">
                {selectedStory.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-[#4A5872]">
                {selectedStory.author} · {selectedStory.locationName}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5872]">
                {selectedStory.summary}
              </p>

              <div className="mt-5 flex flex-col gap-2">
                <Link
                  to={`/story/${selectedStory.id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0050EE] px-4 py-2.5 text-xs font-semibold text-[#F7F9FC] hover:bg-[#1E3C86]"
                >
                  <BookOpen className="h-4 w-4" />
                  Leer archivo completo
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleTraceNearbyRoute(selectedStory)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D8E2EB] bg-[#EDF2F8]/70 px-3 py-2 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Trazar por calles
                  </button>
                  <Link
                    to={`/chat/${selectedStory.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Dialogar
                  </Link>
                </div>
              </div>
            </div>
          ) : selectedLandmark ? (
            <div className="rounded-lg border border-[#D8E2EB] bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
                  Hito territorial · {selectedLandmark.sector}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedLandmark(null)}
                  aria-label="Cerrar hito seleccionado"
                  className="text-[#4A5872] hover:text-[#101D35]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#101D35]">
                {selectedLandmark.name}
              </h2>
              <p className="mt-1 text-xs text-[#4A5872]">{selectedLandmark.address}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5872]">
                {selectedLandmark.description}
              </p>
              <p className="mt-3 border-t border-[#D8E2EB] pt-3 text-xs text-[#101D35]">
                Horario: {selectedLandmark.hours}
              </p>
              {selectedLandmark.type === "inversion" && (
                <Link
                  to="/inversion"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-md bg-[#0050EE] px-4 py-2.5 text-xs font-semibold text-[#F7F9FC] hover:bg-[#1E3C86]"
                >
                  Ver oportunidades de inversión aquí
                </Link>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-[#D8E2EB] bg-[#EDF2F8]/60 p-4 text-xs text-[#4A5872]">
              Selecciona un marcador en el mapa o inicia la{" "}
              <button
                type="button"
                onClick={() => activatePresetRoute(touristVehicleRoute, "driving")}
                className="font-semibold text-[#0050EE] hover:underline"
              >
                Ruta turística en vehículo
              </button>{" "}
              para ver el trazado real por avenidas y calles permitidas de Huechuraba.
            </div>
          )}

          {/* Directory list */}
          <div className="flex-1 overflow-y-auto rounded-lg border border-[#D8E2EB] bg-white max-h-[380px]">
            <div className="border-b border-[#D8E2EB] px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#4A5872]">
                Puntos en mapa ({visibleStories.length + visibleLandmarks.length})
              </h2>
            </div>

            <div className="divide-y divide-[#D8E2EB]/70">
              {visibleStories.map((story, idx) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => {
                    setSelectedStory(story);
                    setSelectedLandmark(null);
                  }}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F7F9FC] ${
                    selectedStory?.id === story.id ? "bg-[#EDF2F8]/80" : ""
                  }`}
                >
                  <span className="font-mono-tabular mt-0.5 text-xs font-semibold text-[#0050EE]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#101D35]">{story.title}</p>
                    <p className="truncate text-xs text-[#4A5872]">
                      {story.author} · {story.sector}
                    </p>
                  </div>
                </button>
              ))}

              {visibleLandmarks.map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => {
                    setSelectedLandmark(lm);
                    setSelectedStory(null);
                  }}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F7F9FC] ${
                    selectedLandmark?.id === lm.id ? "bg-[#EDF2F8]/80" : ""
                  }`}
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#945D00]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#101D35]">{lm.name}</p>
                    <p className="truncate text-xs text-[#4A5872]">{lm.sector}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
