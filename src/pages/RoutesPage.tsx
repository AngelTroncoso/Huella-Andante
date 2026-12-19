import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  Loader2,
  MapPin,
  Navigation,
  Sparkles,
} from "lucide-react";
import { routes } from "../data/routes";
import { useHeritage } from "../contexts/HeritageContext";
import { getRouteStories } from "../utils/heritageLogic";
import { CulturalRoute, RouteAudienceTag, Story } from "../types";

const AUDIENCE_LABELS: Record<RouteAudienceTag, string> = {
  colegios: "Apto para colegios",
  familiar: "Caminata familiar",
  fotografico: "Fotográfico-literario",
  vehicular: "En vehículo",
  senderismo: "Senderismo",
};

export default function RoutesPage() {
  const { allStories } = useHeritage();
  const [selectedAudience, setSelectedAudience] = useState<"all" | RouteAudienceTag>("all");
  const [narratives, setNarratives] = useState<Record<string, string>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<Record<string, string>>({});

  const visibleRoutes =
    selectedAudience === "all"
      ? routes
      : routes.filter((r) => r.audienceTags?.includes(selectedAudience));

  const openInGoogleMaps = (route: CulturalRoute, stops: Story[]) => {
    if (stops.length === 0) return;
    const origin = `${stops[0].latitude},${stops[0].longitude}`;
    const destination = `${stops[stops.length - 1].latitude},${stops[stops.length - 1].longitude}`;
    const waypoints = stops
      .slice(1, -1)
      .map((s) => `${s.latitude},${s.longitude}`)
      .join("|");
    const travelMode =
      route.difficulty === "Vehículo" || (route.vehicleFeasibility.allowed && !route.vehicleFeasibility.partialOnly)
        ? "driving"
        : "walking";
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
      waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : ""
    }&travelmode=${travelMode}`;
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.click();
  };

  const handleGenerateNarrative = async (route: CulturalRoute, stops: Story[]) => {
    if (narratives[route.id]) {
      setNarratives((prev) => {
        const copy = { ...prev };
        delete copy[route.id];
        return copy;
      });
      return;
    }

    setLoadingId(route.id);
    setErrorMsg((prev) => ({ ...prev, [route.id]: "" }));

    try {
      const res = await fetch("/api/generate-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: route.title,
          subtitle: route.subtitle,
          description: route.description,
          sectorFocus: route.sectorFocus,
          stops: stops.map((s) => ({
            title: s.title,
            locationName: s.locationName,
            author: s.author,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo generar el guión curatorial.");
      }
      setNarratives((prev) => ({ ...prev, [route.id]: data.narrative }));
    } catch (err) {
      setErrorMsg((prev) => ({
        ...prev,
        [route.id]: err instanceof Error ? err.message : "Error de conexión con el servicio IA.",
      }));
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:pt-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E2EB] pb-6">
        <div>
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            Itinerarios Culturales y Turísticos
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#101D35] sm:text-4xl text-balance">
            Rutas patrimoniales por Huechuraba
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A5872]">
            Recorridos diseñados para recorrer en vehículo por avenidas permitidas o caminar entre casonas centenarias, senderos nativos y espacios literarios. Cada itinerario verifica sus condiciones viales y oportunidades turísticas.
          </p>
        </div>

        <Link
          to="/map?route=5&mode=driving"
          className="inline-flex items-center gap-2 rounded-md bg-[#0050EE] px-4 py-2.5 text-sm font-semibold text-[#F7F9FC] hover:bg-[#1E3C86] whitespace-nowrap shrink-0"
        >
          <Car className="h-4 w-4" />
          Abrir ruta turística en vehículo
        </Link>
      </header>

      {/* Audience Filter Bar */}
      <div
        role="group"
        aria-label="Filtrar rutas según tipo de visitante"
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        <span className="mr-1 text-xs font-semibold text-[#4A5872]">
          Enfoque del recorrido:
        </span>
        {(
          [
            { id: "all", label: "Todos los recorridos" },
            { id: "colegios", label: "Apto para colegios" },
            { id: "familiar", label: "Caminata familiar" },
            { id: "fotografico", label: "Fotográfico-literario" },
            { id: "vehicular", label: "En vehículo" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedAudience(tab.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedAudience === tab.id
                ? "bg-[#0050EE] text-white"
                : "border border-[#D8E2EB] bg-white text-[#4A5872] hover:bg-[#EDF2F8] hover:text-[#101D35]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {visibleRoutes.map((route, index) => {
          const stops = getRouteStories(route, allStories);
          const isLoading = loadingId === route.id;
          const narrative = narratives[route.id];
          const error = errorMsg[route.id];
          const isVehiclePriority = route.difficulty === "Vehículo";
          const targetMode = route.difficulty === "Senderismo" ? "walking" : "driving";

          return (
            <article
              key={route.id}
              className={`flex flex-col justify-between rounded-lg border bg-white p-6 ${
                isVehiclePriority
                  ? "border-[#0050EE]/50 lg:col-span-2"
                  : "border-[#D8E2EB]"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5872]">
                  <span className="font-mono-tabular font-semibold text-[#945D00]">
                    RUTA 0{index + 1} · {route.sectorFocus}
                    {isVehiclePriority ? " · GUÍA VEHICULAR" : ""}
                  </span>
                  <span className="tabular-nums flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {route.duration}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {route.distance}
                    </span>
                  </span>
                </div>

                <h2 className="mt-2 font-display text-2xl font-semibold text-[#101D35]">
                  {route.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#4A5872]">{route.subtitle}</p>
                {route.audienceTags && route.audienceTags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {route.audienceTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[#D8E2EB] bg-[#EDF2F8] px-2 py-0.5 text-[11px] font-medium text-[#101D35]"
                      >
                        {AUDIENCE_LABELS[tag]}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-3 text-sm leading-relaxed text-[#4A5872]">{route.description}</p>

                {/* Vehicle feasibility notice */}
                <div
                  className={`mt-4 flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-xs ${
                    route.vehicleFeasibility.allowed && !route.vehicleFeasibility.partialOnly
                      ? "border-[#0050EE]/25 bg-[#EDF2F8]/80 text-[#101D35]"
                      : "border-amber-300 bg-amber-50/70 text-amber-950"
                  }`}
                >
                  {route.vehicleFeasibility.allowed && !route.vehicleFeasibility.partialOnly ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0050EE]" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#945D00]" />
                  )}
                  <div>
                    <p className="font-semibold">
                      Condición vial: {route.vehicleFeasibility.statusLabel}
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#4A5872]">
                      {route.vehicleFeasibility.conditionNote}
                    </p>
                  </div>
                </div>

                {/* Stops list */}
                <div className="mt-5 border-t border-[#D8E2EB] pt-4">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#4A5872]">
                    Paradas literarias ({stops.length})
                  </p>
                  <ul
                    className={`mt-3 divide-y divide-[#D8E2EB]/70 ${
                      isVehiclePriority ? "grid gap-x-6 sm:grid-cols-2 divide-y-0" : ""
                    }`}
                  >
                    {stops.map((stop, idx) => (
                      <li
                        key={stop.id}
                        className={isVehiclePriority ? "border-b border-[#D8E2EB]/70" : ""}
                      >
                        <Link
                          to={`/story/${stop.id}`}
                          className="group flex items-center justify-between gap-3 py-2.5 text-sm hover:text-[#0050EE]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono-tabular text-xs font-semibold text-[#0050EE]">
                              0{idx + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#101D35] group-hover:text-[#0050EE]">
                                {stop.title}
                              </p>
                              <p className="truncate text-xs text-[#4A5872]">
                                {stop.locationName}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-[#4A5872] group-hover:text-[#0050EE]" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tourism & Investment note */}
                <div className="mt-4 rounded-md bg-[#EDF2F8]/70 px-4 py-3 text-xs leading-relaxed text-[#101D35]">
                  <span className="font-semibold">Oportunidad turística:</span>{" "}
                  {route.investmentHighlight}
                </div>

                {error && (
                  <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                    {error}
                  </p>
                )}

                {narrative && (
                  <div className="mt-4 rounded-md border border-[#D8E2EB] bg-[#F7F9FC] p-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#0050EE]">
                      Guión curatorial generado con IA
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#101D35]">
                      {narrative}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-[#D8E2EB] pt-4">
                <Link
                  to={`/map?route=${route.id}&mode=${targetMode}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#0050EE] px-4 py-2.5 text-xs font-semibold text-[#F7F9FC] hover:bg-[#1E3C86] whitespace-nowrap"
                >
                  {targetMode === "driving" ? (
                    <Car className="h-4 w-4" />
                  ) : (
                    <Compass className="h-4 w-4" />
                  )}
                  {isVehiclePriority
                    ? "Trazar por avenidas permitidas"
                    : targetMode === "driving"
                    ? "Trazar ruta en mapa"
                    : "Trazar sendero en mapa"}
                </Link>
                <button
                  type="button"
                  onClick={() => handleGenerateNarrative(route, stops)}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-4 py-2.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8] disabled:opacity-50 whitespace-nowrap"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-[#945D00]" />
                  )}
                  {narrative ? "Ocultar guión IA" : "Guión IA"}
                </button>
                <button
                  type="button"
                  onClick={() => openInGoogleMaps(route, stops)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D8E2EB] bg-[#EDF2F8]/60 px-3.5 py-2.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8] whitespace-nowrap"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Google Maps
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
