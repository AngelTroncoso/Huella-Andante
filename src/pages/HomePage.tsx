import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Compass, MapPin } from "lucide-react";
import { HERO_IMAGE_PATH, INVESTMENT_IMAGE_PATH } from "../data/stories";
import { routes } from "../data/routes";
import { investmentPoles } from "../data/investments";
import { useHeritage } from "../contexts/HeritageContext";
import StoryCard from "../components/StoryCard";

export default function HomePage() {
  const { allStories } = useHeritage();
  const featuredStories = allStories.slice(0, 4);
  const archiveStories = allStories.slice(4, 8);

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:pt-12">
      {/* Split-Screen Editorial Hero */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#4A5872]">
              Archivo Literario y Territorio · Huechuraba, Chile
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#101D35] text-balance">
              Donde el cerro guarda la palabra
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A5872]">
              Un mapa vivo de escritores, antipoemas y memoria comunitaria en Huechuraba. Preserva el patrimonio cultural de Rinconada El Salto, La Pincoya y Bosque Santiago mientras proyecta nuevos polos de turismo e inversión creativa.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 rounded-md bg-[#0050EE] px-5 py-3 text-sm font-semibold text-[#F7F9FC] transition-colors duration-150 hover:bg-[#1E3C86] whitespace-nowrap shrink-0"
            >
              <MapPin className="h-4 w-4" />
              Explorar mapa patrimonial
            </Link>
            <Link
              to="/inversion"
              className="inline-flex items-center gap-2 rounded-md border border-[#D8E2EB] bg-white px-5 py-3 text-sm font-semibold text-[#101D35] transition-colors duration-150 hover:bg-[#EDF2F8] whitespace-nowrap shrink-0"
            >
              Dossier de inversión turística
              <ArrowUpRight className="h-4 w-4 text-[#4A5872]" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <figure className="h-full flex flex-col">
            <div className="relative flex-1 overflow-hidden rounded-lg border border-[#D8E2EB] bg-[#EDF2F8] min-h-[280px] lg:min-h-[390px]">
              <img
                src={HERO_IMAGE_PATH}
                alt="Arco de adobe histórico mirando hacia los cerros de Huechuraba y la cordillera de los Andes"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-2.5 text-xs italic text-[#4A5872]">
              Fig. 01 — Piedemonte y arquitectura de adobe en el corredor patrimonial de Huechuraba.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Full-width 4-column territorial strip */}
      <section
        aria-label="Indicadores territoriales"
        className="mt-10 grid grid-cols-2 gap-4 border-y border-[#D8E2EB] py-6 md:grid-cols-4 md:gap-8"
      >
        <div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#101D35]">
            {allStories.length}
          </p>
          <p className="mt-1 text-xs text-[#4A5872]">Hitos literarios y crónicas activas</p>
        </div>
        <div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#101D35]">
            {routes.length}
          </p>
          <p className="mt-1 text-xs text-[#4A5872]">Rutas culturales georreferenciadas</p>
        </div>
        <div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#101D35]">180 ha</p>
          <p className="mt-1 text-xs text-[#4A5872]">Reserva natural Bosque Santiago</p>
        </div>
        <div>
          <p className="font-mono-tabular text-2xl font-semibold text-[#101D35]">
            {investmentPoles.length} polos
          </p>
          <p className="mt-1 text-xs text-[#4A5872]">Oportunidades de inversión turística</p>
        </div>
      </section>

      {/* 01. Rutas Patrimoniales */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E2EB] pb-4">
          <div>
            <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
              01 · Recorridos guiados
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35] sm:text-3xl">
              Rutas literarias de Huechuraba
            </h2>
          </div>
          <Link
            to="/routes"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0050EE] hover:underline whitespace-nowrap shrink-0"
          >
            Ver todas las rutas
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {routes.slice(0, 4).map((route, index) => {
            const targetMode = route.difficulty === "Senderismo" ? "walking" : "driving";
            return (
              <Link
                key={route.id}
                to={`/map?route=${route.id}&mode=${targetMode}`}
                className="group flex flex-col justify-between rounded-lg border border-[#D8E2EB] bg-white p-5 transition-colors duration-150 hover:border-[#0050EE]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#4A5872]">
                    <span className="font-mono-tabular">RUTA 0{index + 1}</span>
                    <span>{route.difficulty}</span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-[#101D35] group-hover:text-[#0050EE] transition-colors">
                    {route.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#945D00]">{route.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#4A5872] line-clamp-3">
                    {route.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#D8E2EB]/80 pt-3 text-xs text-[#4A5872] tabular-nums">
                  <span>
                    {route.duration} · {route.distance}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0050EE]">
                    Trazar <Compass className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 02. Escritores y Memoria Viva */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E2EB] pb-4">
          <div>
            <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
              02 · Colección fundacional
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35] sm:text-3xl">
              Escritores, cronistas y relatos del territorio
            </h2>
          </div>
          <Link
            to="/stories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0050EE] hover:underline whitespace-nowrap shrink-0"
          >
            Explorar archivo completo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredStories.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>

        {archiveStories.length > 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {archiveStories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        )}
      </section>

      {/* 03. Llamado a la Inversión Turística y Cultural */}
      <section className="mt-20 rounded-lg border border-[#D8E2EB] bg-white overflow-hidden">
        <div className="grid lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6 min-h-[260px]">
            <img
              src={INVESTMENT_IMAGE_PATH}
              alt="Pabellón arquitectónico contemporáneo en madera y vidrio en Ciudad Empresarial, Huechuraba"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6">
            <div>
              <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
                03 · Inversión turística y alianzas
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-[#101D35] sm:text-3xl text-balance">
                Invertir en cultura y hospitalidad al norte de Santiago
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4A5872]">
                Huechuraba combina la conectividad de Ciudad Empresarial y Vespucio Norte con activos culturales únicos: la casa de Nicanor Parra en Rinconada El Salto, 180 hectáreas de Bosque Santiago y una vibrante escena comunitaria en La Pincoya y Pedro Fontova.
              </p>

              <div className="mt-6 grid gap-3 border-t border-[#D8E2EB] pt-5 sm:grid-cols-2">
                {investmentPoles.slice(0, 2).map((pole) => (
                  <div key={pole.id}>
                    <p className="text-xs font-semibold text-[#101D35]">{pole.sector}</p>
                    <p className="mt-0.5 text-xs text-[#4A5872]">{pole.category}</p>
                    <p className="mt-1 font-mono-tabular text-xs font-medium text-[#0050EE]">
                      {pole.ticketRange}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/inversion"
                className="inline-flex items-center gap-2 rounded-md bg-[#0050EE] px-5 py-2.5 text-sm font-semibold text-[#F7F9FC] transition-colors hover:bg-[#1E3C86] whitespace-nowrap shrink-0"
              >
                Abrir portal de inversión
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/stories"
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-[#101D35] hover:underline whitespace-nowrap shrink-0"
              >
                Aportar memoria comunitaria
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
