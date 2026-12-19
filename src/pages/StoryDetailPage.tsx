import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Clock,
  Compass,
  History,
  Loader2,
  MapPin,
  MessageCircle,
  QrCode,
  Quote,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useHeritage } from "../contexts/HeritageContext";
import { LiteraryMention } from "../types";
import { splitTextByMentions } from "../utils/heritageLogic";
import BookCover from "../components/BookCover";
import AudioNarrator from "../components/AudioNarrator";
import PlazaQRPlaque from "../components/PlazaQRPlaque";

const categoryLabels = {
  antipoesia: "Antipoesía y Poesía",
  cronica: "Crónica y Memoria",
  relato: "Relato Territorial",
} as const;

export default function StoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    allStories,
    markVisited,
    markCompleted,
    isCompleted,
    memoryCapsules,
    addMemoryCapsule,
  } = useHeritage();

  const story = allStories.find((s) => s.id === id);
  const fromPlazaQr = searchParams.get("plaza") === "1";

  const [expandedText, setExpandedText] = useState("");
  const [showExpanded, setShowExpanded] = useState(false);
  const [isExpanding, setIsExpanding] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);
  const [activeMention, setActiveMention] = useState<LiteraryMention | null>(null);
  const [selectedLayerIdx, setSelectedLayerIdx] = useState(0);

  // Neighborhood / school memory capsule form
  const [capsuleName, setCapsuleName] = useState("");
  const [capsuleGroup, setCapsuleGroup] = useState("Vecino/a del sector");
  const [capsuleEra, setCapsuleEra] = useState("Años 80–90");
  const [capsuleText, setCapsuleText] = useState("");
  const [capsuleStatus, setCapsuleStatus] = useState<string | null>(null);

  useEffect(() => {
    setSelectedLayerIdx(0);
    setActiveMention(null);
    setCapsuleStatus(null);
    if (story) {
      markVisited(story.id);
    }
  }, [story, markVisited]);

  if (!story) {
    return (
      <main className="mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-semibold text-[#101D35]">
          Registro no encontrado
        </h1>
        <p className="mt-2 text-sm text-[#4A5872]">
          El archivo solicitado no existe o fue movido del catálogo.
        </p>
        <Link
          to="/stories"
          className="mt-6 inline-flex items-center rounded-md bg-[#0050EE] px-4 py-2 text-sm font-semibold text-[#F7F9FC]"
        >
          Volver al archivo
        </Link>
      </main>
    );
  }

  const completed = isCompleted(story.id);

  const handleExpand = async () => {
    if (expandedText) {
      setShowExpanded((prev) => !prev);
      return;
    }

    setIsExpanding(true);
    setExpandError(null);
    setShowExpanded(true);

    try {
      const res = await fetch("/api/expand-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: story.title,
          author: story.author,
          locationName: story.locationName,
          sector: story.sector,
          timePeriod: story.timePeriod,
          summary: story.summary,
          baseText: story.baseText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo ampliar el contexto patrimonial.");
      }
      setExpandedText(data.expanded);
    } catch (err) {
      setExpandError(
        err instanceof Error ? err.message : "Error de conexión con el servicio curatorial."
      );
      setShowExpanded(false);
    } finally {
      setIsExpanding(false);
    }
  };

  const paragraphs = story.baseText.split("\n\n").filter(Boolean);
  const storyCapsules = memoryCapsules.filter((c) => c.storyId === story.id);
  const activeTimeLayer =
    story.timeLayers && story.timeLayers.length > 0
      ? story.timeLayers[Math.min(selectedLayerIdx, story.timeLayers.length - 1)]
      : null;

  const handleCapsuleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (capsuleName.trim().length < 2 || capsuleText.trim().length < 15) {
      setCapsuleStatus("Ingresa tu nombre y un recuerdo o testimonio de al menos 15 caracteres.");
      return;
    }
    addMemoryCapsule({
      storyId: story.id,
      authorName: capsuleName.trim(),
      originGroup: capsuleGroup,
      era: capsuleEra,
      memoryText: capsuleText.trim(),
    });
    setCapsuleName("");
    setCapsuleText("");
    setCapsuleStatus("Tu recuerdo quedó guardado en el archivo vivo de este lugar.");
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 pb-16 sm:px-6 lg:pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5872] hover:text-[#101D35]"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>
      </div>

      {fromPlazaQr && (
        <div
          role="region"
          aria-label="Bienvenida estación QR en plaza"
          className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#0050EE]/30 bg-[#EDF2F8] px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#0050EE] text-white">
              <QrCode className="h-4 w-4" />
            </div>
            <div>
              <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[#945D00]">
                Estación Patrimonial en Terreno · {story.sector}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#101D35]">
                Estás leyendo la ficha vinculada a {story.locationName}
              </p>
              <p className="text-xs text-[#4A5872]">
                Escucha la audioguía arriba, ubica las citas literarias en el mapa o conversa con {story.characterName}.
              </p>
            </div>
          </div>
          <Link
            to={`/chat/${story.id}`}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0050EE] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E3C86]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Conversar con personaje
          </Link>
        </div>
      )}

      {/* Editorial Asymmetric Grid: 70% Reading Body / 30% Archival Metadata Sidebar */}
      <div className="grid gap-10 lg:grid-cols-12">
        <article className="lg:col-span-8">
          <header className="border-b border-[#D8E2EB] pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5872]">
              <span className="font-mono-tabular font-semibold text-[#945D00]">
                {story.accessionCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{categoryLabels[story.category]}</span>
              <span aria-hidden="true">·</span>
              <span>{story.sector}</span>
              <span aria-hidden="true">·</span>
              <span>{story.timePeriod}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#101D35] sm:text-4xl text-balance">
              {story.title}
            </h1>
            <p className="mt-2 text-sm font-medium text-[#0050EE]">
              {story.author} <span className="text-[#4A5872] font-normal">· {story.authorRole}</span>
            </p>
          </header>

          {/* Audio narration */}
          <div className="mt-6">
            <AudioNarrator
              title={story.title}
              text={`${story.summary}. ${story.baseText}`}
              characterName={story.characterName}
            />
          </div>

          {/* Lead summary */}
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#4A5872]">
            {story.summary}
          </p>

          {/* Editorial Pull Quote (top & bottom hairline dividers, no left accent stripe) */}
          <blockquote className="my-8 max-w-2xl border-y border-[#D8E2EB] py-6 text-center font-display text-xl italic leading-relaxed text-[#101D35] sm:text-2xl">
            {story.pullQuote}
          </blockquote>

          {/* Main editorial reading body with interactive literary mentions */}
          <div className="max-w-2xl space-y-5 text-base leading-[1.8] text-[#101D35]">
            {paragraphs.map((p, idx) => {
              const segments = splitTextByMentions(p, story.literaryMentions);
              return (
                <p key={idx} className={idx === 0 ? "editorial-dropcap" : ""}>
                  {segments.map((seg, sIdx) =>
                    seg.mention ? (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() =>
                          setActiveMention((prev) =>
                            prev?.id === seg.mention?.id ? null : seg.mention!
                          )
                        }
                        title={`Ver alusión territorial: ${seg.mention.placeName}`}
                        className={`inline rounded px-1 py-0.5 text-left underline decoration-[#945D00] decoration-dotted decoration-2 underline-offset-4 transition-colors ${
                          activeMention?.id === seg.mention.id
                            ? "bg-[#FEF3C7] text-[#101D35]"
                            : "bg-[#FFFBEB] text-[#101D35] hover:bg-[#FEF3C7]"
                        }`}
                      >
                        {seg.text}
                        <MapPin className="ml-1 inline h-3.5 w-3.5 text-[#945D00]" />
                      </button>
                    ) : (
                      <span key={sIdx}>{seg.text}</span>
                    )
                  )}
                </p>
              );
            })}
          </div>

          {/* Inline inspector when user clicks a highlighted literary quote */}
          {activeMention && (
            <div
              role="region"
              aria-label="Detalle de figura literaria en Huechuraba"
              className="mt-6 max-w-2xl rounded-lg border border-[#945D00]/40 bg-[#FFFBEB] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[#945D00]">
                    {activeMention.literaryFigure} · {activeMention.sector}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#101D35]">
                    {activeMention.placeName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMention(null)}
                  aria-label="Cerrar detalle de cita"
                  className="text-[#4A5872] hover:text-[#101D35]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 font-display text-sm italic text-[#4A5872]">
                “{activeMention.excerpt}”
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#101D35]">
                {activeMention.curatorialNote}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/map?story=${story.id}&mention=${activeMention.id}`}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0050EE] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E3C86]"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Ubicar esta cita en el mapa
                </Link>
                <Link
                  to={`/map?story=${story.id}&mentionsRoute=1`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                >
                  <Compass className="h-3.5 w-3.5 text-[#945D00]" />
                  Trazar ruta de citas de esta obra
                </Link>
              </div>
            </div>
          )}

          {/* Literary mentions directory for this story */}
          {story.literaryMentions && story.literaryMentions.length > 0 && (
            <section
              aria-label="Figuras literarias y lugares aludidos"
              className="mt-10 max-w-2xl border-t border-[#D8E2EB] pt-6"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#945D00]">
                    De la frase al territorio
                  </p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-[#101D35]">
                    Figuras literarias y lugares de Huechuraba en el texto
                  </h2>
                </div>
                <Link
                  to={`/map?story=${story.id}&mentionsRoute=1`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs font-semibold text-[#0050EE] hover:bg-[#EDF2F8]"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Ver trayecto en el mapa
                </Link>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {story.literaryMentions.map((mention, idx) => (
                  <div
                    key={mention.id}
                    className="flex flex-col justify-between rounded-lg border border-[#D8E2EB] bg-white p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono-tabular font-semibold text-[#945D00]">
                          CITA 0{idx + 1} · {mention.literaryFigure}
                        </span>
                      </div>
                      <p className="mt-2 flex items-start gap-1.5 font-display text-sm italic text-[#101D35]">
                        <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#945D00]" />
                        <span>“{mention.excerpt}”</span>
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#0050EE]">
                        → {mention.placeName}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#4A5872]">
                        {mention.curatorialNote}
                      </p>
                    </div>
                    <div className="mt-3 border-t border-[#D8E2EB]/70 pt-2.5">
                      <Link
                        to={`/map?story=${story.id}&mention=${mention.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0050EE] hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Ir a este lugar en el mapa
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* AI Context Expansion */}
          <div className="mt-10 max-w-2xl border-t border-[#D8E2EB] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#101D35]">
                  Nota curatorial y contexto histórico
                </h2>
                <p className="text-xs text-[#4A5872]">
                  Amplía la relación entre este relato y el patrimonio cultural de Huechuraba.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExpand}
                disabled={isExpanding}
                className="inline-flex items-center gap-2 rounded-md border border-[#D8E2EB] bg-white px-4 py-2 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8] disabled:opacity-50"
              >
                {isExpanding ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#0050EE]" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#945D00]" />
                )}
                {isExpanding
                  ? "Redactando nota..."
                  : showExpanded
                  ? "Ocultar nota IA"
                  : "Ampliar contexto con IA"}
              </button>
            </div>

            {expandError && (
              <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                {expandError}
              </p>
            )}

            {showExpanded && !isExpanding && expandedText && (
              <div className="mt-4 rounded-lg border border-[#D8E2EB] bg-white p-5">
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#101D35]">
                  {expandedText}
                </p>
              </div>
            )}
          </div>

          {/* Capas del Tiempo — Comparador de Épocas */}
          {story.timeLayers && story.timeLayers.length > 0 && activeTimeLayer && (
            <section
              aria-label="Comparador de épocas de Huechuraba"
              className="mt-10 max-w-2xl border-t border-[#D8E2EB] pt-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#945D00]">
                    Capas del Tiempo
                  </p>
                  <h2 className="mt-1 flex items-center gap-2 font-display text-lg font-semibold text-[#101D35]">
                    <History className="h-4 w-4 text-[#0050EE]" />
                    Cómo cambió este lugar de Huechuraba
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Épocas del lugar">
                  {story.timeLayers.map((layer, idx) => (
                    <button
                      key={layer.eraLabel}
                      type="button"
                      role="tab"
                      aria-selected={selectedLayerIdx === idx}
                      onClick={() => setSelectedLayerIdx(idx)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selectedLayerIdx === idx
                          ? "bg-[#0050EE] text-white"
                          : "border border-[#D8E2EB] bg-white text-[#4A5872] hover:bg-[#EDF2F8] hover:text-[#101D35]"
                      }`}
                    >
                      {layer.eraLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-[#D8E2EB] bg-white p-5">
                <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[#0050EE]">
                  {activeTimeLayer.eraLabel}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-[#101D35]">
                  {activeTimeLayer.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#101D35]">
                  {activeTimeLayer.narrative}
                </p>
                <p className="mt-3 rounded-md bg-[#EDF2F8]/80 px-3.5 py-2.5 text-xs text-[#4A5872]">
                  <strong className="text-[#101D35]">Paisaje de la época:</strong>{" "}
                  {activeTimeLayer.landscapeNote}
                </p>
              </div>
            </section>
          )}

          {/* Cápsulas de Memoria Vecinal y Escolar */}
          <section
            aria-label="Cápsulas de memoria vecinal y escolar"
            className="mt-10 max-w-2xl border-t border-[#D8E2EB] pt-6"
          >
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#945D00]" />
              <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#945D00]">
                Memoria Vecinal y Escolar
              </p>
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#101D35]">
              Recuerdos de la comunidad sobre {story.locationName}
            </h2>
            <p className="mt-1 text-xs text-[#4A5872]">
              Espacio abierto para que estudiantes, familias y vecinos mayores de Huechuraba dejen testimonios sobre cómo vivieron este lugar.
            </p>

            {storyCapsules.length > 0 ? (
              <div className="mt-4 space-y-3">
                {storyCapsules.map((cap) => (
                  <div
                    key={cap.id}
                    className="rounded-lg border border-[#D8E2EB] bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#101D35]">{cap.authorName}</span>
                      <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-[#4A5872]">
                        <Clock className="h-3 w-3 text-[#945D00]" />
                        {cap.era} · {cap.originGroup}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#4A5872]">
                      “{cap.memoryText}”
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-md border border-dashed border-[#D8E2EB] bg-white px-4 py-3 text-xs text-[#4A5872]">
                Aún no hay recuerdos vecinales registrados para este punto. Sé la primera persona o curso escolar en dejar su testimonio.
              </p>
            )}

            <form
              onSubmit={handleCapsuleSubmit}
              className="mt-4 space-y-3 rounded-lg border border-[#D8E2EB] bg-[#EDF2F8]/60 p-4"
            >
              <p className="text-xs font-semibold text-[#101D35]">
                Dejar una cápsula de memoria de este lugar
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={capsuleName}
                  onChange={(e) => setCapsuleName(e.target.value)}
                  placeholder="Tu nombre o curso"
                  className="rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
                <select
                  value={capsuleGroup}
                  onChange={(e) => setCapsuleGroup(e.target.value)}
                  aria-label="Agrupación o vínculo con el sector"
                  className="rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                >
                  <option value="Vecino/a del sector">Vecino/a del sector</option>
                  <option value="Escuela o liceo de Huechuraba">Escuela o liceo de Huechuraba</option>
                  <option value="Club de adulto mayor">Club de adulto mayor</option>
                  <option value="Taller literario o cultural">Taller literario o cultural</option>
                  <option value="Visitante">Visitante</option>
                </select>
                <select
                  value={capsuleEra}
                  onChange={(e) => setCapsuleEra(e.target.value)}
                  aria-label="Época del recuerdo"
                  className="rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                >
                  <option value="Antes de 1980">Antes de 1980</option>
                  <option value="Años 80–90">Años 80–90</option>
                  <option value="Década 2000">Década 2000</option>
                  <option value="Hoy">Hoy</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={capsuleText}
                onChange={(e) => setCapsuleText(e.target.value)}
                placeholder="Ej: Cuando salíamos del colegio pasábamos por la plaza cubierta de neblina..."
                className="w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs text-[#101D35] focus:border-[#0050EE] focus:outline-none"
              />
              {capsuleStatus && (
                <p className="text-xs font-medium text-[#0050EE]">{capsuleStatus}</p>
              )}
              <button
                type="submit"
                className="rounded-md bg-[#101D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0050EE]"
              >
                Guardar recuerdo en el archivo
              </button>
            </form>
          </section>
        </article>

        {/* Accession & Actions Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="overflow-hidden rounded-lg border border-[#D8E2EB] bg-white">
            <BookCover story={story} className="aspect-[3/4] w-full" />
            <div className="p-5">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#4A5872]">
                Ficha patrimonial
              </h2>
              <dl className="mt-3 divide-y divide-[#D8E2EB]/70 text-xs">
                <div className="flex justify-between gap-2 py-2">
                  <dt className="text-[#4A5872]">Código archivo</dt>
                  <dd className="font-mono-tabular font-semibold text-[#101D35]">
                    {story.accessionCode}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 py-2">
                  <dt className="text-[#4A5872]">Emplazamiento</dt>
                  <dd className="text-right font-medium text-[#101D35]">{story.locationName}</dd>
                </div>
                <div className="flex justify-between gap-2 py-2">
                  <dt className="text-[#4A5872]">Sector</dt>
                  <dd className="font-medium text-[#101D35]">{story.sector}</dd>
                </div>
                {story.authorBio && (
                  <div className="py-2">
                    <dt className="text-[#4A5872]">Sobre el autor</dt>
                    <dd className="mt-1 leading-relaxed text-[#101D35]">{story.authorBio}</dd>
                  </div>
                )}
                {story.bookAvailability && (
                  <div className="py-2">
                    <dt className="text-[#4A5872]">Dónde leer la obra</dt>
                    <dd className="mt-1 leading-relaxed font-medium text-[#0050EE]">
                      {story.bookAvailability}
                    </dd>
                  </div>
                )}
                <div className="py-2">
                  <dt className="text-[#4A5872]">Valor patrimonial</dt>
                  <dd className="mt-1 leading-relaxed text-[#101D35]">
                    {story.heritageSignificance}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => markCompleted(story.id)}
                  className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold transition-colors ${
                    completed
                      ? "border border-[#0050EE]/30 bg-[#0050EE]/10 text-[#0050EE]"
                      : "bg-[#0050EE] text-[#F7F9FC] hover:bg-[#1E3C86]"
                  }`}
                >
                  <Check className="h-4 w-4" />
                  {completed ? "Lectura completada en Pasaporte" : "Marcar como explorada"}
                </button>

                <Link
                  to={`/chat/${story.id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#D8E2EB] bg-white px-4 py-2.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                >
                  <MessageCircle className="h-4 w-4 text-[#945D00]" />
                  Diario literario · {story.characterName}
                </Link>

                <Link
                  to={`/map?story=${story.id}`}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#D8E2EB] bg-[#EDF2F8]/60 px-4 py-2.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                >
                  <MapPin className="h-4 w-4" />
                  Ubicar en el mapa de Huechuraba
                </Link>
              </div>
            </div>
          </div>

          <PlazaQRPlaque story={story} compact />
        </aside>
      </div>
    </main>
  );
}
