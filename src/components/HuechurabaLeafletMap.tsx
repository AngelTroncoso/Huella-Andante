import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CulturalLandmark, LiteraryMention, RouteTransportMode, Story } from "../types";

interface HuechurabaLeafletMapProps {
  stories: Story[];
  landmarks: CulturalLandmark[];
  mentions?: LiteraryMention[];
  selectedStoryId: string | null;
  selectedLandmarkId: string | null;
  selectedMentionId?: string | null;
  visitedIds: Set<string>;
  routePoints: Array<{ latitude: number; longitude: number; label: string }>;
  routeGeometry?: [number, number][] | null;
  allowStraightFallback?: boolean;
  transportMode?: RouteTransportMode;
  darkTiles: boolean;
  onSelectStory: (story: Story) => void;
  onSelectLandmark: (landmark: CulturalLandmark) => void;
  onSelectMention?: (mention: LiteraryMention) => void;
}

const HUECHURABA_CENTER: [number, number] = [-33.372, -70.635];

export default function HuechurabaLeafletMap({
  stories,
  landmarks,
  mentions = [],
  selectedStoryId,
  selectedLandmarkId,
  selectedMentionId = null,
  visitedIds,
  routePoints,
  routeGeometry = null,
  allowStraightFallback = false,
  transportMode = "driving",
  darkTiles,
  onSelectStory,
  onSelectLandmark,
  onSelectMention,
}: HuechurabaLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: HUECHURABA_CENTER,
      zoom: 13,
      zoomControl: true,
    });

    const markersLayer = L.layerGroup().addTo(map);
    const routeLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersLayer;
    routeLayerRef.current = routeLayer;

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 200);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      routeLayerRef.current = null;
    };
  }, []);

  // Update tile layer when light/dark changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const layer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const tilePane = map.getPane("tilePane");
    if (tilePane) {
      if (darkTiles) {
        tilePane.classList.add("huechuraba-dark-tiles");
      } else {
        tilePane.classList.remove("huechuraba-dark-tiles");
      }
    }

    tileLayerRef.current = layer;
  }, [darkTiles]);

  // Render markers
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    stories.forEach((story, idx) => {
      const isSelected = story.id === selectedStoryId;
      const isVisited = visitedIds.has(story.id);
      const icon = L.divIcon({
        className: "huella-marker",
        html: `<div class="huella-pin ${isSelected ? "is-active" : ""} ${
          isVisited ? "is-visited" : ""
        }">${idx + 1}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const marker = L.marker([story.latitude, story.longitude], { icon });
      marker.bindTooltip(`${story.title} · ${story.sector}`, {
        direction: "top",
        offset: [0, -14],
      });
      marker.on("click", () => {
        onSelectStory(story);
        map.flyTo([story.latitude, story.longitude], 15, { duration: 0.6 });
      });
      marker.addTo(layer);
    });

    landmarks.forEach((lm) => {
      const isInversion = lm.type === "inversion";
      const code =
        lm.type === "biblioteca"
          ? "BIB"
          : lm.type === "centro-cultural"
          ? "CC"
          : lm.type === "inversion"
          ? "INV"
          : lm.type === "naturaleza"
          ? "NAT"
          : "PAT";
      const icon = L.divIcon({
        className: "huella-marker",
        html: `<div class="huella-landmark-pin ${
          isInversion ? "type-inversion" : ""
        }" style="${lm.id === selectedLandmarkId ? "outline: 2px solid #0050EE;" : ""}">${code}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([lm.latitude, lm.longitude], { icon });
      marker.bindTooltip(`${lm.name} (${lm.sector})`, {
        direction: "top",
        offset: [0, -12],
      });
      marker.on("click", () => {
        onSelectLandmark(lm);
        map.flyTo([lm.latitude, lm.longitude], 15, { duration: 0.6 });
      });
      marker.addTo(layer);
    });

    mentions.forEach((mention, idx) => {
      const isSelected = mention.id === selectedMentionId;
      const icon = L.divIcon({
        className: "huella-marker",
        html: `<div class="huella-mention-pin ${isSelected ? "is-active" : ""}">C${idx + 1}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([mention.latitude, mention.longitude], { icon, zIndexOffset: 500 });
      marker.bindTooltip(`“${mention.excerpt}” → ${mention.placeName}`, {
        direction: "top",
        offset: [0, -14],
      });
      marker.on("click", () => {
        onSelectMention?.(mention);
        map.flyTo([mention.latitude, mention.longitude], 16, { duration: 0.6 });
      });
      marker.addTo(layer);
    });
  }, [
    stories,
    landmarks,
    mentions,
    selectedStoryId,
    selectedLandmarkId,
    selectedMentionId,
    visitedIds,
    onSelectStory,
    onSelectLandmark,
    onSelectMention,
  ]);

  // Fly to selected mention or story if changed externally
  useEffect(() => {
    const map = mapRef.current;
    if (!map || (routeGeometry && routeGeometry.length >= 2)) return;

    if (selectedMentionId) {
      const targetMention = mentions.find((m) => m.id === selectedMentionId);
      if (targetMention) {
        map.flyTo([targetMention.latitude, targetMention.longitude], 16, { duration: 0.65 });
        return;
      }
    }

    if (selectedStoryId) {
      const target = stories.find((s) => s.id === selectedStoryId);
      if (target) {
        map.flyTo([target.latitude, target.longitude], 14, { duration: 0.6 });
      }
    }
  }, [selectedStoryId, selectedMentionId, stories, mentions, routeGeometry]);

  // Draw street-snapped polyline (or fallback only if routing service failed)
  useEffect(() => {
    const map = mapRef.current;
    const layer = routeLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (routePoints.length < 2) return;

    const hasStreetGeometry = Array.isArray(routeGeometry) && routeGeometry.length >= 2;
    if (!hasStreetGeometry && !allowStraightFallback) {
      const stopBounds = L.latLngBounds(
        routePoints.map((p) => [p.latitude, p.longitude] as [number, number])
      );
      map.flyToBounds(stopBounds, { padding: [60, 60], maxZoom: 15, duration: 0.6 });
      return;
    }

    const coords: [number, number][] = hasStreetGeometry
      ? routeGeometry!
      : routePoints.map((p) => [p.latitude, p.longitude]);

    // White high-contrast casing under the route path so avenues stay crisp
    L.polyline(coords, {
      color: "#FFFFFF",
      weight: hasStreetGeometry ? 8 : 6,
      opacity: 0.92,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(layer);

    L.polyline(coords, {
      color: transportMode === "driving" ? "#0050EE" : "#1E3C86",
      weight: hasStreetGeometry ? 4.5 : 3.5,
      opacity: 0.96,
      lineCap: "round",
      lineJoin: "round",
      dashArray: !hasStreetGeometry || transportMode === "walking" ? "7 7" : undefined,
    }).addTo(layer);

    const bounds = L.latLngBounds(coords);
    map.flyToBounds(bounds, { padding: [56, 56], maxZoom: 15, duration: 0.7 });
  }, [routePoints, routeGeometry, allowStraightFallback, transportMode]);

  return (
    <div
      ref={containerRef}
      data-testid="huechuraba-map"
      className="h-full w-full bg-[#E5ECF4]"
      aria-label="Mapa cultural y literario interactivo de Huechuraba"
    />
  );
}
