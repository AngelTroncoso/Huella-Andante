import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Loader2, MapPin, MessageCircle, Sparkles } from "lucide-react";
import { useHeritage } from "../contexts/HeritageContext";
import BookCover from "../components/BookCover";
import AudioNarrator from "../components/AudioNarrator";

const categoryLabels = {
  antipoesia: "Antipoesía y Poesía",
  cronica: "Crónica y Memoria",
  relato: "Relato Territorial",
} as const;

export default function StoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { allStories, markVisited, markCompleted, isCompleted } = useHeritage();

  const story = allStories.find((s) => s.id === id);

  const [expandedText, setExpandedText] = useState("");
  const [showExpanded, setShowExpanded] = useState(false);
  const [isExpanding, setIsExpanding] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);

  useEffect(() => {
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

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:pt-10">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5872] hover:text-[#101D35]"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>
      </div>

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
            <AudioNarrator title={story.title} text={`${story.summary}. ${story.baseText}`} />
          </div>

          {/* Lead summary */}
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#4A5872]">
            {story.summary}
          </p>

          {/* Editorial Pull Quote (top & bottom hairline dividers, no left accent stripe) */}
          <blockquote className="my-8 max-w-2xl border-y border-[#D8E2EB] py-6 text-center font-display text-xl italic leading-relaxed text-[#101D35] sm:text-2xl">
            {story.pullQuote}
          </blockquote>

          {/* Main editorial reading body */}
          <div className="max-w-2xl space-y-5 text-base leading-[1.8] text-[#101D35]">
            {paragraphs.map((p, idx) => (
              <p key={idx} className={idx === 0 ? "editorial-dropcap" : ""}>
                {p}
              </p>
            ))}
          </div>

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
        </aside>
      </div>
    </main>
  );
}
