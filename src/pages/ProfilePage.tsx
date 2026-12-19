import { useState } from "react";
import { Link } from "react-router-dom";
import { Award, BookOpen, CheckCircle2, Compass, QrCode } from "lucide-react";
import { achievements } from "../data/achievements";
import { useHeritage } from "../contexts/HeritageContext";
import { computeExplorerStats } from "../utils/heritageLogic";
import PlazaQRPlaque from "../components/PlazaQRPlaque";

export default function ProfilePage() {
  const { allStories, customStories, progress, memoryCapsules } = useHeritage();
  const stats = computeExplorerStats(progress, allStories.length, achievements);
  const [selectedQrStoryId, setSelectedQrStoryId] = useState<string>("3");

  const selectedQrStory =
    allStories.find((s) => s.id === selectedQrStoryId) ?? allStories[0];

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 pb-16 sm:px-6 lg:pt-12">
      <header className="border-b border-[#D8E2EB] pb-6">
        <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
          Pasaporte Cultural · Huechuraba
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#101D35] sm:text-4xl">
          Tu bitácora de patrimonio vivo
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#4A5872]">
          Registra las crónicas y lugares recorridos en Huechuraba, conserva recuerdos vecinales y descarga placas con códigos QR y audio para instalar en plazas cívicas y escuelas.
        </p>
      </header>

      {/* Metrics Row */}
      <section className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-[#D8E2EB] bg-white p-5">
          <p className="text-xs text-[#4A5872]">Hitos explorados</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#101D35]">
            {stats.visitedCount} / {allStories.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#D8E2EB] bg-white p-5">
          <p className="text-xs text-[#4A5872]">Lecturas completadas</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#0050EE]">
            {stats.completedCount}
          </p>
        </div>
        <div className="rounded-lg border border-[#D8E2EB] bg-white p-5">
          <p className="text-xs text-[#4A5872]">Aportes y recuerdos</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#101D35]">
            {customStories.length + memoryCapsules.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#D8E2EB] bg-white p-5">
          <p className="text-xs text-[#4A5872]">Distinciones logradas</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#945D00]">
            {stats.unlockedAchievements.length} / {achievements.length}
          </p>
        </div>
      </section>

      {/* Progress Bar */}
      <section className="mt-6 rounded-lg border border-[#D8E2EB] bg-white p-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-[#101D35]">Cobertura patrimonial de Huechuraba</span>
          <span className="font-mono-tabular font-semibold text-[#0050EE]">{stats.percent}%</span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF2F8]">
          <div
            className="h-full bg-[#0050EE] transition-all duration-300"
            style={{ width: `${stats.percent}%` }}
          />
        </div>
      </section>

      {/* Achievements Grid */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold text-[#101D35]">
          Distinciones del caminante
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((ach) => {
            const unlocked = stats.visitedCount >= ach.requirement;
            return (
              <div
                key={ach.id}
                className={`rounded-lg border p-5 transition-colors ${
                  unlocked
                    ? "border-[#0050EE]/40 bg-white"
                    : "border-[#D8E2EB] bg-[#EDF2F8]/50 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular font-semibold text-[#945D00]">
                    {ach.code}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0050EE]">
                    {unlocked ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Desbloqueado
                      </>
                    ) : (
                      `Meta: ${ach.requirement} hitos`
                    )}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#101D35]">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4A5872]">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Plaza Cívica QR & Offline Audio Generator Workbench */}
      {selectedQrStory && (
        <section
          aria-label="Generador de placas QR para plazas cívicas"
          className="mt-12 rounded-lg border border-[#D8E2EB] bg-[#EDF2F8]/50 p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
                Implementación en terreno · Huechuraba
              </p>
              <h2 className="mt-1 flex items-center gap-2 font-display text-2xl font-semibold text-[#101D35]">
                <QrCode className="h-5 w-5 text-[#0050EE]" />
                Placas QR y material descargable para Plazas Cívicas
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4A5872]">
                Selecciona cualquier obra literaria o hito patrimonial de Huechuraba para generar su código QR listo para imprimir en plazas, descargar la ficha imprimible y obtener el audio o guion de lectura.
              </p>
            </div>
            <div className="w-full sm:w-80">
              <label
                htmlFor="plaza-qr-story-select"
                className="mb-1 block text-xs font-semibold text-[#101D35]"
              >
                Obra o estación patrimonial
              </label>
              <select
                id="plaza-qr-story-select"
                value={selectedQrStory.id}
                onChange={(e) => setSelectedQrStoryId(e.target.value)}
                className="w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs font-medium text-[#101D35] focus:border-[#0050EE] focus:outline-none"
              >
                {allStories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.accessionCode} · {s.title} ({s.sector})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5">
            <PlazaQRPlaque story={selectedQrStory} />
          </div>
        </section>
      )}

      {/* Next actions */}
      <section className="mt-10 grid gap-4 rounded-lg border border-[#D8E2EB] bg-white p-6 sm:grid-cols-3">
        <Link
          to="/map"
          className="flex items-center gap-3 rounded-md border border-[#D8E2EB] p-4 hover:bg-[#EDF2F8]/60"
        >
          <Compass className="h-5 w-5 text-[#0050EE]" />
          <div>
            <p className="text-sm font-semibold text-[#101D35]">Explorar mapa</p>
            <p className="text-xs text-[#4A5872]">Descubre citas e hitos pendientes</p>
          </div>
        </Link>
        <Link
          to="/stories"
          className="flex items-center gap-3 rounded-md border border-[#D8E2EB] p-4 hover:bg-[#EDF2F8]/60"
        >
          <BookOpen className="h-5 w-5 text-[#0050EE]" />
          <div>
            <p className="text-sm font-semibold text-[#101D35]">Escritores y Archivo</p>
            <p className="text-xs text-[#4A5872]">Presenta tu obra o memoria de barrio</p>
          </div>
        </Link>
        <Link
          to="/visita"
          className="flex items-center gap-3 rounded-md border border-[#D8E2EB] p-4 hover:bg-[#EDF2F8]/60"
        >
          <Award className="h-5 w-5 text-[#945D00]" />
          <div>
            <p className="text-sm font-semibold text-[#101D35]">Guía Visita Huechuraba</p>
            <p className="text-xs text-[#4A5872]">Itinerarios, accesos y agenda cultural</p>
          </div>
        </Link>
      </section>
    </main>
  );
}
