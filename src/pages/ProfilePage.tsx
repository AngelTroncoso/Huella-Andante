import { Link } from "react-router-dom";
import { Award, BookOpen, CheckCircle2, Compass } from "lucide-react";
import { achievements } from "../data/achievements";
import { useHeritage } from "../contexts/HeritageContext";
import { computeExplorerStats } from "../utils/heritageLogic";

export default function ProfilePage() {
  const { allStories, customStories, progress, inquiries } = useHeritage();
  const stats = computeExplorerStats(progress, allStories.length, achievements);

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:pt-12">
      <header className="border-b border-[#D8E2EB] pb-6">
        <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
          Pasaporte Cultural · Huechuraba
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#101D35] sm:text-4xl">
          Tu bitácora de patrimonio vivo
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#4A5872]">
          Registra las crónicas y lugares recorridos en Huechuraba, desbloquea distinciones territoriales y conserva tus aportes al archivo comunal.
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
          <p className="text-xs text-[#4A5872]">Aportes comunitarios</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-[#101D35]">
            {customStories.length}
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

      {/* Next actions */}
      <section className="mt-12 grid gap-4 rounded-lg border border-[#D8E2EB] bg-white p-6 sm:grid-cols-3">
        <Link
          to="/map"
          className="flex items-center gap-3 rounded-md border border-[#D8E2EB] p-4 hover:bg-[#EDF2F8]/60"
        >
          <Compass className="h-5 w-5 text-[#0050EE]" />
          <div>
            <p className="text-sm font-semibold text-[#101D35]">Explorar mapa</p>
            <p className="text-xs text-[#4A5872]">Descubre hitos pendientes</p>
          </div>
        </Link>
        <Link
          to="/stories"
          className="flex items-center gap-3 rounded-md border border-[#D8E2EB] p-4 hover:bg-[#EDF2F8]/60"
        >
          <BookOpen className="h-5 w-5 text-[#0050EE]" />
          <div>
            <p className="text-sm font-semibold text-[#101D35]">Aportar un relato</p>
            <p className="text-xs text-[#4A5872]">Suma memoria de tu sector</p>
          </div>
        </Link>
        <Link
          to="/inversion"
          className="flex items-center gap-3 rounded-md border border-[#D8E2EB] p-4 hover:bg-[#EDF2F8]/60"
        >
          <Award className="h-5 w-5 text-[#945D00]" />
          <div>
            <p className="text-sm font-semibold text-[#101D35]">Inversión turística</p>
            <p className="text-xs text-[#4A5872]">{inquiries.length} solicitudes enviadas</p>
          </div>
        </Link>
      </section>
    </main>
  );
}
