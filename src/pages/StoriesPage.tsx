import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Award,
  BookOpen,
  Compass,
  Feather,
  Loader2,
  MapPin,
  MessageCircle,
  Mic,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useHeritage } from "../contexts/HeritageContext";
import { landmarks } from "../data/landmarks";
import { buildWritersDirectory } from "../data/writers";
import { HuechurabaSector, LiteraryMention, StoryCategory, StoryOriginType } from "../types";
import { filterStories, validateCommunityStory } from "../utils/heritageLogic";
import StoryCard from "../components/StoryCard";

const SECTORS: Array<{ label: HuechurabaSector; coords: [number, number] }> = [
  { label: "Rinconada El Salto", coords: [-33.3852, -70.6194] },
  { label: "La Pincoya", coords: [-33.3638, -70.6412] },
  { label: "Casco Histórico", coords: [-33.3728, -70.6476] },
  { label: "Bosque Santiago", coords: [-33.3886, -70.6145] },
  { label: "Ciudad Empresarial", coords: [-33.3894, -70.6258] },
  { label: "Pedro Fontova", coords: [-33.3612, -70.6685] },
  { label: "El Barrancón", coords: [-33.3472, -70.6489] },
];

const CONTEST_SAMPLES = [
  {
    title: "Neumáticos y neblina en la Plaza Cívica",
    author: "Sofía Rojas (7° Básico · Escuela de Huechuraba)",
    sector: "Casco Histórico",
    text: "Cada mañana de invierno la plaza se cubre de una neblina espesa que borra los autos y deja solo la silueta de la casona antigua. Mi abuelo dice que hace ochenta años los arrieros pasaban por aquí con mulas cargadas de uvas. Hoy pasamos nosotros con mochilas pesadas y audífonos, pero cuando suena el timbre del recreo parece que el mismo viento de la cordillera nos empuja a correr bajo los pimientos.",
  },
  {
    title: "Un peumo me guardó el secreto",
    author: "Tomás Herrera (II° Medio · Taller Literario Juvenil)",
    sector: "Bosque Santiago",
    text: "Subimos en salida pedagógica sin querer soltar el celular, hasta que el guardaparque nos pidió escuchar diez segundos en silencio. Primero oí solo el zumbido lejano de la autopista; después apareció el crujido de un peumo seco, un tiuque sobre el tejado de piedra y el olor a tierra húmeda. Anoté tres versos en el margen de la guía de historia y entendí por qué Nicanor eligió este cerro.",
  },
];

type ArchiveTab = "all" | "escritores" | "100palabras" | "patrimonio";

export default function StoriesPage() {
  const { allStories, addCommunityStory } = useHeritage();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<ArchiveTab>("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"all" | StoryCategory>("all");
  const [sector, setSector] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);

  // Writer / community / 100-words story submission state
  const [isMicroStoryMode, setIsMicroStoryMode] = useState(false);
  const [contestDivision, setContestDivision] = useState("Escolar Básica y Media");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [authorRole, setAuthorRole] = useState("Escritor(a) comunal de Huechuraba");
  const [authorBio, setAuthorBio] = useState("");
  const [bookAvailability, setBookAvailability] = useState("");
  const [characterName, setCharacterName] = useState("");
  const [originType, setOriginType] = useState<StoryOriginType>("escritor-comunal");
  const [selectedSector, setSelectedSector] = useState<HuechurabaSector>("Casco Histórico");
  const [locationName, setLocationName] = useState("");
  const [formCategory, setFormCategory] = useState<StoryCategory>("relato");
  const [summary, setSummary] = useState("");
  const [baseText, setBaseText] = useState("");
  const [detectedMentions, setDetectedMentions] = useState<LiteraryMention[]>([]);

  // Manual literary mention tagger inside writer form
  const [manualExcerpt, setManualExcerpt] = useState("");
  const [manualLandmarkId, setManualLandmarkId] = useState(landmarks[0]?.id ?? "lm-plaza-civica");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    const requestedTab = searchParams.get("tab");
    if (requestedTab === "100palabras" || requestedTab === "escritores" || requestedTab === "patrimonio") {
      setActiveTab(requestedTab);
    }
  }, [searchParams]);

  const wordCount = useMemo(() => {
    const trimmed = baseText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [baseText]);

  const writersDirectory = useMemo(() => buildWritersDirectory(allStories), [allStories]);

  const filtered = useMemo(() => {
    const byOrigin =
      activeTab === "escritores"
        ? allStories.filter((s) => s.originType === "escritor-comunal" || s.isCommunitySubmitted)
        : activeTab === "100palabras"
        ? allStories.filter((s) => s.isMicroStory)
        : activeTab === "patrimonio"
        ? allStories.filter((s) => s.originType === "patrimonio-chileno")
        : allStories;

    return filterStories(byOrigin, search, category, sector);
  }, [allStories, activeTab, search, category, sector]);

  const handleAnalyzeWithAi = async () => {
    if (baseText.trim().length < 25) {
      setAnalyzeError("Escribe al menos 25 caracteres en el relato para detectar lugares y personajes.");
      return;
    }

    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      const res = await fetch("/api/analyze-writer-work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          sector: selectedSector,
          text: baseText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo analizar la obra con IA.");
      }

      if (data.summary && !summary.trim()) {
        setSummary(data.summary);
      }
      if (data.characterName && !characterName.trim()) {
        setCharacterName(data.characterName);
      }
      if (Array.isArray(data.mentions)) {
        const mapped: LiteraryMention[] = data.mentions.map(
          (
            m: {
              excerpt: string;
              literaryFigure: string;
              placeName: string;
              sector: HuechurabaSector;
              latitude: number;
              longitude: number;
              curatorialNote: string;
            },
            idx: number
          ) => ({
            id: `m-com-${Date.now()}-${idx}`,
            excerpt: m.excerpt,
            literaryFigure: m.literaryFigure,
            placeName: m.placeName,
            sector: m.sector || selectedSector,
            latitude: Number(m.latitude),
            longitude: Number(m.longitude),
            curatorialNote: m.curatorialNote,
          })
        );
        setDetectedMentions(mapped);
      }
    } catch (err) {
      setAnalyzeError(
        err instanceof Error
          ? err.message
          : "No fue posible analizar el texto automáticamente. Puedes etiquetar citas manualmente abajo."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddManualMention = () => {
    const excerpt = manualExcerpt.trim();
    if (excerpt.length < 4) return;
    const lm = landmarks.find((l) => l.id === manualLandmarkId);
    if (!lm) return;

    setDetectedMentions((prev) => [
      ...prev,
      {
        id: `m-manual-${Date.now()}`,
        excerpt,
        literaryFigure: "Alusión territorial",
        placeName: lm.name,
        sector: lm.sector,
        latitude: lm.latitude,
        longitude: lm.longitude,
        curatorialNote: `Referencia en la obra al sector ${lm.sector} (${lm.address}).`,
        landmarkId: lm.id,
      },
    ]);
    setManualExcerpt("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isMicroStoryMode && wordCount > 100) {
      setFormError(`Tu texto tiene ${wordCount} palabras. Para «Huechuraba en 100 Palabras» el máximo es 100 palabras.`);
      return;
    }

    const effectiveSummary =
      summary.trim() ||
      (isMicroStoryMode ? `Microrelato de categoría ${contestDivision} sobre ${locationName.trim() || selectedSector}.` : "");

    const err = validateCommunityStory({
      title,
      author,
      locationName,
      summary: effectiveSummary,
      baseText,
    });
    if (err) {
      setFormError(err);
      return;
    }

    const sectorCoords =
      SECTORS.find((s) => s.label === selectedSector)?.coords ?? [-33.372, -70.642];
    const offset = (allStories.length % 7) * 0.0008;

    addCommunityStory({
      title: title.trim(),
      author: author.trim(),
      authorRole: isMicroStoryMode
        ? `Huechuraba en 100 Palabras · ${contestDivision}`
        : authorRole.trim() || "Escritor(a) comunal de Huechuraba",
      authorBio: authorBio.trim() || undefined,
      bookAvailability: bookAvailability.trim() || undefined,
      originType,
      isMicroStory: isMicroStoryMode || undefined,
      contestDivision: isMicroStoryMode ? contestDivision : undefined,
      locationName: locationName.trim(),
      sector: selectedSector,
      latitude: sectorCoords[0] + offset,
      longitude: sectorCoords[1] - offset,
      summary: effectiveSummary,
      baseText: baseText.trim(),
      pullQuote: `“${effectiveSummary}”`,
      category: formCategory,
      characterName: characterName.trim() || author.trim(),
      timePeriod: isMicroStoryMode ? "Convocatoria Escolar 2026" : "2026 · Obra comunal",
      heritageSignificance: isMicroStoryMode
        ? "Participante del certamen escolar y vecinal «Huechuraba en 100 Palabras»."
        : "Obra literaria comunal integrada al archivo vivo y rutas culturales de Huechuraba.",
      literaryMentions: detectedMentions.length > 0 ? detectedMentions : undefined,
    });

    setTitle("");
    setAuthor("");
    setAuthorBio("");
    setBookAvailability("");
    setCharacterName("");
    setLocationName("");
    setSummary("");
    setBaseText("");
    setDetectedMentions([]);
    setAnalyzeError(null);
    setFormError(null);
    setModalOpen(false);
    setActiveTab(isMicroStoryMode ? "100palabras" : "escritores");
    setSubmitSuccess(
      isMicroStoryMode
        ? "¡Tu cuento o poema ya participa en «Huechuraba en 100 Palabras» y quedó publicado en el mapa comunal!"
        : "Tu obra ya está publicada en la vitrina de Escritores Comunales, lista para narrar con IA y recorrer en el mapa."
    );
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:pt-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E2EB] pb-6">
        <div>
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            Biblioteca y Memoria Comunal
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#101D35] sm:text-4xl">
            Escritores comunales y archivo literario
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4A5872]">
            Descubre la historia literaria de Chile en Huechuraba y explora las obras de autoras y autores locales con narración por IA, diálogo con personajes y rutas georreferenciadas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSubmitSuccess(null);
              setIsMicroStoryMode(true);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-md border border-[#945D00]/40 bg-[#FFFBEB] px-3.5 py-2.5 text-xs font-semibold text-[#945D00] hover:bg-[#FEF3C7] whitespace-nowrap shrink-0"
          >
            <Award className="h-4 w-4" />
            Huechuraba en 100 Palabras
          </button>
          <button
            type="button"
            onClick={() => {
              setSubmitSuccess(null);
              setIsMicroStoryMode(false);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-md bg-[#0050EE] px-4 py-2.5 text-sm font-semibold text-[#F7F9FC] hover:bg-[#1E3C86] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Presentar obra o memoria
          </button>
        </div>
      </header>

      {submitSuccess && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between rounded-md border border-[#0050EE]/30 bg-[#0050EE]/10 px-4 py-3 text-sm text-[#0050EE]"
        >
          <span>{submitSuccess}</span>
          <button
            type="button"
            onClick={() => setSubmitSuccess(null)}
            aria-label="Cerrar aviso"
            className="text-[#0050EE]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Primary Archive Perspective Switcher */}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#D8E2EB] pb-4">
        {(
          [
            { id: "all", label: "Archivo completo" },
            { id: "escritores", label: "Vitrina de Escritores Comunales" },
            { id: "100palabras", label: "Huechuraba en 100 Palabras" },
            { id: "patrimonio", label: "Historia literaria de Chile en Huechuraba" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? "bg-[#101D35] text-white"
                : "border border-[#D8E2EB] bg-white text-[#4A5872] hover:bg-[#EDF2F8] hover:text-[#101D35]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Huechuraba en 100 Palabras & School Open-Mic Showcase */}
      {activeTab === "100palabras" && (
        <section
          aria-label="Concurso escolar y vecinal Huechuraba en 100 Palabras"
          className="mt-8 rounded-lg border border-[#945D00]/30 bg-white p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D8E2EB] pb-5">
            <div>
              <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-widest text-[#945D00]">
                Certamen Escolar y Vecinal · Fechas Escolares y Micrófono Abierto
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
                Huechuraba en 100 Palabras
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5872]">
                Invitación abierta para que estudiantes de escuelas y liceos de Huechuraba, vecinos y adultos mayores escriban cuentos breves o poemas (máximo 100 palabras) inspirados en plazas, cerros y barrios de la comuna, con lectura en micrófono abierto y premiación en el Nuevo Centro Cultural.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsMicroStoryMode(true);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-md bg-[#0050EE] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3C86]"
            >
              <Feather className="h-4 w-4" />
              Enviar cuento o poema (máx. 100 palabras)
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {CONTEST_SAMPLES.map((sample) => (
              <article
                key={sample.title}
                className="rounded-lg border border-[#D8E2EB] bg-[#F7F9FC] p-5"
              >
                <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#945D00]">
                  Texto referencial · {sample.sector}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-[#101D35]">
                  {sample.title}
                </h3>
                <p className="text-xs font-medium text-[#0050EE]">{sample.author}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#101D35]">“{sample.text}”</p>
              </article>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md bg-[#EDF2F8] px-4 py-3 text-xs text-[#101D35]">
            <span className="inline-flex items-center gap-2 font-medium">
              <Mic className="h-4 w-4 text-[#0050EE]" />
              Ciclo «Plaza y Verso»: lectura en vivo el último jueves de cada mes en Plaza Cívica, Café Literario y Rosa Trauka.
            </span>
            <Link to="/visita" className="font-semibold text-[#0050EE] hover:underline">
              Ver fechas escolares y agenda →
            </Link>
          </div>
        </section>
      )}

      {/* Voces de Huechuraba: Local Writers Showcase */}
      {(activeTab === "escritores" || activeTab === "all") && (
        <section aria-label="Vitrina de escritores comunales" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#945D00]">
                Voces de Huechuraba
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
                Escritores y colectivos de la comuna
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0050EE] hover:underline"
            >
              <Feather className="h-3.5 w-3.5" />
              Sumar mi libro o relato al catálogo
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {writersDirectory.map((writer) => {
              const linkedStory = allStories.find((s) => s.id === writer.storyId);
              const mentionCount = linkedStory?.literaryMentions?.length ?? 0;

              return (
                <article
                  key={writer.id}
                  className="flex flex-col justify-between rounded-lg border border-[#D8E2EB] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono-tabular font-semibold uppercase tracking-wider text-[#945D00]">
                        {writer.sector}
                      </span>
                      {mentionCount > 0 && (
                        <span className="font-mono-tabular text-[#0050EE]">
                          {mentionCount} cita{mentionCount > 1 ? "s" : ""} en mapa
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold text-[#101D35]">
                      {writer.name}
                    </h3>
                    <p className="text-xs font-medium text-[#0050EE]">{writer.role}</p>

                    <p className="mt-3 text-xs leading-relaxed text-[#4A5872]">{writer.bio}</p>

                    <div className="mt-3 rounded border border-[#D8E2EB]/80 bg-[#F7F9FC] p-3 text-xs">
                      <p className="font-semibold text-[#101D35]">
                        Obra: {writer.featuredBookTitle}
                      </p>
                      <p className="mt-1 text-[#4A5872]">{writer.availability}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#D8E2EB]/70 pt-3">
                    <Link
                      to={`/story/${writer.storyId}`}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0050EE] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3C86]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Leer y escuchar
                    </Link>
                    <Link
                      to={`/chat/${writer.storyId}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#D8E2EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#945D00]" />
                      Personaje
                    </Link>
                    {mentionCount > 0 && (
                      <Link
                        to={`/map?story=${writer.storyId}&mentionsRoute=1`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0050EE] hover:underline ml-auto"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        Ruta
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <div className="mt-10 flex flex-col gap-4 border-t border-[#D8E2EB] pt-6 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="archive-search" className="sr-only">
            Buscar por título, autor o sector
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5872]" />
          <input
            id="archive-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, autor o barrio..."
            className="w-full rounded-md border border-[#D8E2EB] bg-white py-2.5 pl-9 pr-4 text-sm text-[#101D35] placeholder:text-[#4A5872] focus:border-[#0050EE] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-md border border-[#D8E2EB] bg-[#EDF2F8] p-1">
            {(
              [
                { id: "all", label: "Todas" },
                { id: "antipoesia", label: "Antipoesía" },
                { id: "cronica", label: "Crónica" },
                { id: "relato", label: "Relatos" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === tab.id
                    ? "bg-white text-[#101D35] shadow-xs"
                    : "text-[#4A5872] hover:text-[#101D35]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label htmlFor="sector-select" className="sr-only">
            Filtrar por sector de Huechuraba
          </label>
          <select
            id="sector-select"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs font-medium text-[#101D35] focus:border-[#0050EE] focus:outline-none"
          >
            <option value="all">Todos los sectores</option>
            {SECTORS.map((s) => (
              <option key={s.label} value={s.label}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results count */}
      <p className="mt-4 text-xs text-[#4A5872] tabular-nums">
        Mostrando {filtered.length} de {allStories.length} registros del catálogo
      </p>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-lg border border-[#D8E2EB] bg-white p-10 text-center">
          <p className="font-display text-lg font-medium text-[#101D35]">
            No encontramos registros con esa búsqueda
          </p>
          <p className="mt-1 text-sm text-[#4A5872]">
            Prueba limpiando los filtros o aporta el primer relato de ese rincón de Huechuraba.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("all");
              setSector("all");
              setActiveTab("all");
            }}
            className="mt-4 rounded-md border border-[#D8E2EB] px-4 py-2 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
          >
            Restablecer filtros
          </button>
        </div>
      )}

      {/* Writer / Community Submission Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-story-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#D8E2EB] bg-[#F7F9FC] p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#D8E2EB] pb-4">
              <div>
                <h2 id="modal-story-title" className="font-display text-xl font-semibold text-[#101D35]">
                  Presentar obra comunal o memoria de Huechuraba
                </h2>
                <p className="mt-1 text-xs text-[#4A5872]">
                  Publica un libro, fragmento o crónica vecinal con narración por IA, personaje conversacional y citas georreferenciadas en el mapa.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar formulario"
                className="rounded p-1 text-[#4A5872] hover:bg-[#EDF2F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {formError && (
                <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {formError}
                </p>
              )}

              {/* Contest vs Full Book/Chronicle Mode */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#D8E2EB] bg-white p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#101D35]">
                  <Award className="h-4 w-4 text-[#945D00]" />
                  <span>Formato de participación:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsMicroStoryMode(false)}
                    className={`rounded px-3 py-1.5 text-xs font-semibold ${
                      !isMicroStoryMode
                        ? "bg-[#101D35] text-white"
                        : "border border-[#D8E2EB] bg-[#F7F9FC] text-[#4A5872]"
                    }`}
                  >
                    Obra o crónica libre
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMicroStoryMode(true)}
                    className={`rounded px-3 py-1.5 text-xs font-semibold ${
                      isMicroStoryMode
                        ? "bg-[#0050EE] text-white"
                        : "border border-[#D8E2EB] bg-[#F7F9FC] text-[#4A5872]"
                    }`}
                  >
                    Huechuraba en 100 Palabras
                  </button>
                </div>
              </div>

              {isMicroStoryMode && (
                <div>
                  <label htmlFor="com-division" className="block text-xs font-semibold text-[#101D35]">
                    Categoría del concurso escolar y comunal
                  </label>
                  <select
                    id="com-division"
                    value={contestDivision}
                    onChange={(e) => setContestDivision(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  >
                    <option value="Escolar Básica y Media">Estudiantes de escuelas y liceos</option>
                    <option value="Vecinos y Juventud">Vecinos y juventud de Huechuraba</option>
                    <option value="Adultos Mayores">Personas mayores · Memoria de barrio</option>
                  </select>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="com-title" className="block text-xs font-semibold text-[#101D35]">
                    Título de la obra o relato
                  </label>
                  <input
                    id="com-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej. Crónicas de la Plaza Cívica"
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="com-origin" className="block text-xs font-semibold text-[#101D35]">
                    Tipo de registro
                  </label>
                  <select
                    id="com-origin"
                    value={originType}
                    onChange={(e) => setOriginType(e.target.value as StoryOriginType)}
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  >
                    <option value="escritor-comunal">Obra de escritor(a) comunal</option>
                    <option value="patrimonio-chileno">Dato histórico o literario de Chile</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="com-author" className="block text-xs font-semibold text-[#101D35]">
                    Autor(a) o cronista
                  </label>
                  <input
                    id="com-author"
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Nombre y apellido"
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="com-role" className="block text-xs font-semibold text-[#101D35]">
                    Vínculo o rol literario
                  </label>
                  <input
                    id="com-role"
                    type="text"
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="com-bio" className="block text-xs font-semibold text-[#101D35]">
                    Biografía breve del autor (opcional)
                  </label>
                  <input
                    id="com-bio"
                    type="text"
                    value={authorBio}
                    onChange={(e) => setAuthorBio(e.target.value)}
                    placeholder="Ej. Poeta de La Pincoya, tallerista desde 2019"
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="com-availability" className="block text-xs font-semibold text-[#101D35]">
                    Dónde leer o conseguir el libro (opcional)
                  </label>
                  <input
                    id="com-availability"
                    type="text"
                    value={bookAvailability}
                    onChange={(e) => setBookAvailability(e.target.value)}
                    placeholder="Ej. Biblioteca Municipal / Café Literario Fontova"
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="com-sector" className="block text-xs font-semibold text-[#101D35]">
                    Sector de Huechuraba
                  </label>
                  <select
                    id="com-sector"
                    value={selectedSector}
                    onChange={(e) => setSelectedSector(e.target.value as HuechurabaSector)}
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  >
                    {SECTORS.map((s) => (
                      <option key={s.label} value={s.label}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="com-category" className="block text-xs font-semibold text-[#101D35]">
                    Género literario
                  </label>
                  <select
                    id="com-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as StoryCategory)}
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  >
                    <option value="relato">Relato territorial</option>
                    <option value="cronica">Crónica y memoria</option>
                    <option value="antipoesia">Antipoesía y poesía</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="com-character" className="block text-xs font-semibold text-[#101D35]">
                    Personaje para dialogar
                  </label>
                  <input
                    id="com-character"
                    type="text"
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    placeholder="Ej. Doña Clara, vecina"
                    className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="com-location" className="block text-xs font-semibold text-[#101D35]">
                  Lugar o esquina principal
                </label>
                <input
                  id="com-location"
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="Ej. Plaza Cívica de Huechuraba"
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="com-text" className="block text-xs font-semibold text-[#101D35]">
                    {isMicroStoryMode ? "Cuento o poema breve (máx. 100 palabras)" : "Texto o fragmento de la obra"}
                  </label>
                  <span
                    className={`font-mono-tabular text-[11px] font-semibold ${
                      isMicroStoryMode && wordCount > 100
                        ? "text-red-700"
                        : isMicroStoryMode
                        ? "text-[#0050EE]"
                        : "text-[#4A5872]"
                    }`}
                  >
                    {wordCount} {isMicroStoryMode ? "/ 100 palabras" : "palabras"}
                  </span>
                </div>
                <textarea
                  id="com-text"
                  rows={4}
                  value={baseText}
                  onChange={(e) => setBaseText(e.target.value)}
                  placeholder="Escribe aquí el fragmento del libro, poema o relato. Si mencionas lugares de Huechuraba (ej. Plaza Cívica, Rinconada, Bosque Santiago), podrás conectarlos al mapa..."
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-[#4A5872]">
                    La IA puede detectar citas y lugares de Huechuraba presentes en tu texto.
                  </span>
                  <button
                    type="button"
                    onClick={handleAnalyzeWithAi}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#945D00]/40 bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#945D00] hover:bg-[#FEF3C7] disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {isAnalyzing ? "Analizando texto..." : "Detectar citas y personaje con IA"}
                  </button>
                </div>
                {analyzeError && (
                  <p role="alert" className="mt-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    {analyzeError}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="com-summary" className="block text-xs font-semibold text-[#101D35]">
                  Reseña breve
                </label>
                <input
                  id="com-summary"
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Resumen en una o dos líneas sobre esta obra y su vínculo con la comuna"
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
              </div>

              {/* Manual & AI-detected Literary Mentions Builder */}
              <div className="rounded-lg border border-[#D8E2EB] bg-white p-4">
                <p className="text-xs font-semibold text-[#101D35]">
                  Citas literarias vinculadas al mapa ({detectedMentions.length})
                </p>
                <p className="mt-0.5 text-[11px] text-[#4A5872]">
                  Asocia frases exactas de tu texto con un punto real de Huechuraba para trazar su recorrido.
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    value={manualExcerpt}
                    onChange={(e) => setManualExcerpt(e.target.value)}
                    placeholder="Frase exacta del texto (ej. la plaza estaba nublada)"
                    className="sm:col-span-6 rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-2.5 py-1.5 text-xs text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  />
                  <select
                    value={manualLandmarkId}
                    onChange={(e) => setManualLandmarkId(e.target.value)}
                    aria-label="Lugar de Huechuraba aludido"
                    className="sm:col-span-4 rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-2.5 py-1.5 text-xs text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                  >
                    {landmarks.map((lm) => (
                      <option key={lm.id} value={lm.id}>
                        {lm.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddManualMention}
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-md border border-[#D8E2EB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0050EE] hover:bg-[#EDF2F8]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Vincular
                  </button>
                </div>

                {detectedMentions.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {detectedMentions.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded border border-[#945D00]/30 bg-[#FFFBEB] px-3 py-1.5 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-medium italic text-[#101D35]">“{m.excerpt}”</span>
                          <span className="ml-1.5 font-semibold text-[#945D00]">
                            → {m.placeName}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDetectedMentions((prev) => prev.filter((item) => item.id !== m.id))
                          }
                          aria-label="Quitar cita"
                          className="text-[#4A5872] hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#D8E2EB] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-[#D8E2EB] bg-white px-4 py-2 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#0050EE] px-5 py-2 text-xs font-semibold text-[#F7F9FC] hover:bg-[#1E3C86]"
                >
                  Publicar obra en el catálogo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
