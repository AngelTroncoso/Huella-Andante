import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { useHeritage } from "../contexts/HeritageContext";
import { HuechurabaSector, StoryCategory } from "../types";
import { filterStories, validateCommunityStory } from "../utils/heritageLogic";
import StoryCard from "../components/StoryCard";

const SECTORS: Array<{ label: string; coords: [number, number] }> = [
  { label: "Rinconada El Salto", coords: [-33.3852, -70.6194] },
  { label: "La Pincoya", coords: [-33.3638, -70.6412] },
  { label: "Casco Histórico", coords: [-33.3728, -70.6476] },
  { label: "Bosque Santiago", coords: [-33.3886, -70.6145] },
  { label: "Ciudad Empresarial", coords: [-33.3894, -70.6258] },
  { label: "Pedro Fontova", coords: [-33.3612, -70.6685] },
  { label: "El Barrancón", coords: [-33.3472, -70.6489] },
];

export default function StoriesPage() {
  const { allStories, addCommunityStory } = useHeritage();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"all" | StoryCategory>("all");
  const [sector, setSector] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);

  // Community story form state
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [authorRole, setAuthorRole] = useState("Vecina / Escritor local de Huechuraba");
  const [selectedSector, setSelectedSector] = useState<HuechurabaSector>("La Pincoya");
  const [locationName, setLocationName] = useState("");
  const [formCategory, setFormCategory] = useState<StoryCategory>("relato");
  const [summary, setSummary] = useState("");
  const [baseText, setBaseText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterStories(allStories, search, category, sector),
    [allStories, search, category, sector]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateCommunityStory({ title, author, locationName, summary, baseText });
    if (err) {
      setFormError(err);
      return;
    }

    const sectorCoords =
      SECTORS.find((s) => s.label === selectedSector)?.coords ?? [-33.372, -70.642];
    // Slight deterministic offset so multiple community posts don't overlap exact pin
    const offset = (allStories.length % 7) * 0.0008;

    addCommunityStory({
      title: title.trim(),
      author: author.trim(),
      authorRole: authorRole.trim() || "Aporte comunitario",
      locationName: locationName.trim(),
      sector: selectedSector,
      latitude: sectorCoords[0] + offset,
      longitude: sectorCoords[1] - offset,
      summary: summary.trim(),
      baseText: baseText.trim(),
      pullQuote: `“${summary.trim()}”`,
      category: formCategory,
      characterName: author.trim(),
      timePeriod: "2026 · Memoria viva",
      heritageSignificance: "Contribución literaria comunitaria registrada en Huella Andante.",
    });

    setTitle("");
    setAuthor("");
    setLocationName("");
    setSummary("");
    setBaseText("");
    setFormError(null);
    setModalOpen(false);
    setSubmitSuccess("Tu relato ya forma parte del archivo vivo y del mapa de Huechuraba.");
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:pt-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E2EB] pb-6">
        <div>
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            Biblioteca y Memoria Comunal
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#101D35] sm:text-4xl">
            Archivo de escritores y voces de Huechuraba
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4A5872]">
            Explora crónicas, antipoesía y relatos territoriales, o suma una memoria local para preservar el patrimonio escrito de tu barrio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmitSuccess(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-[#0050EE] px-4 py-2.5 text-sm font-semibold text-[#F7F9FC] hover:bg-[#1E3C86] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Aportar memoria local
        </button>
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

      {/* Search & Filter Toolbar */}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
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
        Mostrando {filtered.length} de {allStories.length} registros del archivo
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
            }}
            className="mt-4 rounded-md border border-[#D8E2EB] px-4 py-2 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
          >
            Restablecer filtros
          </button>
        </div>
      )}

      {/* Community Submission Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-story-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-[#D8E2EB] bg-[#F7F9FC] p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#D8E2EB] pb-4">
              <div>
                <h2 id="modal-story-title" className="font-display text-xl font-semibold text-[#101D35]">
                  Aportar memoria o relato de Huechuraba
                </h2>
                <p className="mt-1 text-xs text-[#4A5872]">
                  Tu texto se georreferencia en el sector elegido para enriquecer el archivo vivo.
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

              <div>
                <label htmlFor="com-title" className="block text-xs font-semibold text-[#101D35]">
                  Título del relato o poema
                </label>
                <input
                  id="com-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Tardes de lectura en la Plaza Cívica"
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="com-author" className="block text-xs font-semibold text-[#101D35]">
                    Autor o cronista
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
                    Vínculo con la comuna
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
              </div>

              <div>
                <label htmlFor="com-location" className="block text-xs font-semibold text-[#101D35]">
                  Lugar o esquina específica
                </label>
                <input
                  id="com-location"
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="Ej. Esquina Av. Recoleta con El Bosque"
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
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
                  placeholder="Resumen en una o dos líneas sobre este lugar y memoria"
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="com-text" className="block text-xs font-semibold text-[#101D35]">
                  Texto completo (crónica, poema o testimonio)
                </label>
                <textarea
                  id="com-text"
                  rows={4}
                  value={baseText}
                  onChange={(e) => setBaseText(e.target.value)}
                  placeholder="Escribe aquí la historia o recuerdo territorial..."
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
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
                  Publicar en el archivo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
