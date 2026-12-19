import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Calendar,
  Coffee,
  Compass,
  Clock,
  MapPin,
  Sparkles,
  TrainFront,
  Trees,
} from "lucide-react";
import { landmarks } from "../data/landmarks";
import { routes } from "../data/routes";
import { HERO_IMAGE_PATH } from "../data/stories";
import { useHeritage } from "../contexts/HeritageContext";
import { validateInvestmentInquiry } from "../utils/heritageLogic";

const EXPERIENCES = [
  {
    id: "exp-1",
    tag: "Medio día · Naturaleza y Poesía",
    title: "Mañana entre peumos y antipoemas",
    duration: "3 horas · A pie / acceso vehicular hasta portería",
    description:
      "Comienza temprano en Bosque Santiago recorriendo el Museo de la Vivienda Tradicional, continúa hacia la Casona de Adobillo en Rinconada El Salto y cierra con vista panorámica hacia el Cerro El Carbón.",
    routeId: "1",
    mode: "walking",
    highlights: ["Bosque esclerófilo nativo", "Legado de Nicanor Parra", "9 arquitecturas chilenas"],
  },
  {
    id: "exp-2",
    tag: "Tarde cultural · Historia y Café",
    title: "Del Casco Histórico al Café Literario",
    duration: "2 h 30 min · Apta para caminata o vehículo",
    description:
      "Recorre la Plaza Cívica y la centenaria Casona Ex Viña Conchalí (1877), revisa las antologías locales en la Biblioteca Municipal de Av. Recoleta y termina la tarde leyendo en el Café Literario de Pedro Fontova.",
    routeId: "2",
    mode: "driving",
    highlights: ["Plaza Cívica y Casona 1877", "Biblioteca Municipal", "Tertulia en Pedro Fontova"],
  },
  {
    id: "exp-3",
    tag: "Día completo · Gran circuito comunal",
    title: "Huechuraba completa por avenidas y barrios",
    duration: "4 horas · Circuito vehicular con paradas",
    description:
      "Conecta Ciudad Empresarial, Rinconada El Salto, el muralismo del Centro Cultural Rosa Trauka en La Pincoya, el Casco Histórico y la tradición campesina de El Barrancón.",
    routeId: "5",
    mode: "driving",
    highlights: ["6 hitos patrimoniales", "Muralismo y memoria oral", "Gastronomía de barrio"],
  },
];

const UPCOMING_ACTIVITIES = [
  {
    title: "Concurso escolar y vecinal «Huechuraba en 100 Palabras»",
    schedule: "Agosto – Septiembre · Cuentos y poemas breves (máx. 100 palabras) · Premiación en Nuevo Centro Cultural",
    category: "Calendario escolar",
    ctaTo: "/stories?tab=100palabras",
    ctaLabel: "Participar en el concurso",
  },
  {
    title: "Micrófono abierto «Plaza y Verso» de escritores y estudiantes",
    schedule: "Último jueves de cada mes · 18:30 hrs · Rotativo: Plaza Cívica, Café Literario Fontova y Rosa Trauka",
    category: "Micrófono abierto",
  },
  {
    title: "Ruta escolar «Detectives de la Memoria» (Día de los Patrimonios)",
    schedule: "Marzo – Mayo · Colegios de Huechuraba · Palacio Riesco, Casona Ex Viña Conchalí y Plaza Cívica",
    category: "Encuentro escolar",
  },
  {
    title: "Sendero interpretativo y lectura botánica en Bosque Santiago",
    schedule: "Sábados y domingos · 09:30 hrs · Camino La Pirámide 6000",
    category: "Ecoturismo cultural",
  },
];

export default function VisitHuechurabaPage() {
  const { inquiries, addInquiry } = useHeritage();
  const [showPartnerForm, setShowPartnerForm] = useState(false);

  // Community / cultural tourism collaboration form
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedConfirmation, setSubmittedConfirmation] = useState(false);

  const culturalPlaces = landmarks.filter((l) => l.type !== "inversion");

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateInvestmentInquiry({
      name,
      organization,
      email,
      poleId: "turismo-cultural",
      investmentTier: "Alianza cultural",
      message,
    });
    if (err) {
      setFormError(err);
      return;
    }
    addInquiry({
      name: name.trim(),
      organization: organization.trim(),
      email: email.trim(),
      poleId: "turismo-cultural",
      investmentTier: "Alianza cultural y turística",
      message: message.trim(),
    });
    setName("");
    setOrganization("");
    setEmail("");
    setMessage("");
    setFormError(null);
    setSubmittedConfirmation(true);
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 lg:pt-12">
      {/* Editorial Hero focused on Cultural Tourism & Heritage Preservation */}
      <section className="grid gap-8 border-b border-[#D8E2EB] pb-10 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
              Turismo Cultural y Patrimonio Vivo · Huechuraba
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#101D35] sm:text-4xl text-balance">
              Visita Huechuraba: donde la cordillera dialoga con la memoria
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4A5872]">
              A quince minutos del centro de Santiago, Huechuraba invita a recorrer senderos de bosque nativo, casonas republicanas, plazas cívicas con historia, murales pobladores y cafés literarios donde la palabra escrita sigue viva.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/map?route=5&mode=driving"
              className="inline-flex items-center gap-2 rounded-md bg-[#0050EE] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3C86]"
            >
              <Compass className="h-4 w-4" />
              Abrir circuito turístico en el mapa
            </Link>
            <Link
              to="/stories"
              className="inline-flex items-center gap-2 rounded-md border border-[#D8E2EB] bg-white px-4 py-2.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8]"
            >
              Conocer escritores locales
              <ArrowUpRight className="h-4 w-4 text-[#4A5872]" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#D8E2EB] pt-5">
            <div>
              <p className="font-mono-tabular text-xl font-semibold text-[#101D35]">180 ha</p>
              <p className="text-xs text-[#4A5872]">Bosque nativo y miradores</p>
            </div>
            <div>
              <p className="font-mono-tabular text-xl font-semibold text-[#101D35]">
                {routes.length} rutas
              </p>
              <p className="text-xs text-[#4A5872]">Caminatas y paseos en auto</p>
            </div>
            <div>
              <p className="font-mono-tabular text-xl font-semibold text-[#101D35]">1877</p>
              <p className="text-xs text-[#4A5872]">Patrimonio histórico vivo</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-lg border border-[#D8E2EB] min-h-[260px]">
            <img
              src={HERO_IMAGE_PATH}
              alt="Vista patrimonial de Huechuraba y la cordillera de los Andes"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 01 · Curated Visitor Experiences */}
      <section className="mt-14">
        <div className="border-b border-[#D8E2EB] pb-4">
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            01 · Escapadas recomendadas
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
            Ideas para recorrer Huechuraba según tu tiempo
          </h2>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {EXPERIENCES.map((exp) => (
            <article
              key={exp.id}
              className="flex flex-col justify-between rounded-lg border border-[#D8E2EB] bg-white p-6"
            >
              <div>
                <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#945D00]">
                  {exp.tag}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#101D35]">
                  {exp.title}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#4A5872]">
                  <Clock className="h-3.5 w-3.5" />
                  {exp.duration}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#4A5872]">{exp.description}</p>
                <ul className="mt-4 space-y-1.5 border-t border-[#D8E2EB]/70 pt-3 text-xs text-[#101D35]">
                  {exp.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0050EE]" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-3 border-t border-[#D8E2EB]/70">
                <Link
                  to={`/map?route=${exp.routeId}&mode=${exp.mode}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0050EE] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3C86]"
                >
                  <Compass className="h-4 w-4" />
                  Trazar este paseo en el mapa
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 02 · How to get here & Practical visitor info */}
      <section className="mt-14 rounded-lg border border-[#D8E2EB] bg-white p-6 sm:p-8">
        <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
          02 · Orientación al visitante
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
          Cómo llegar y moverte por Huechuraba
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="rounded-md border border-[#D8E2EB] bg-[#F7F9FC] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#101D35]">
              <TrainFront className="h-4 w-4 text-[#0050EE]" />
              Metro, Teleférico y Turistik
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4A5872]">
              Llega en <strong>Metro Vespucio Norte (L2)</strong> o <strong>Los Libertadores (L3)</strong>, o por el <strong>Teleférico Bicentenario</strong> (Providencia/Tobalaba ↔ Santa Clara en Ciudad Empresarial en ~13 min), eje clave para conectar con los circuitos de <strong>Parquemet y Turistik</strong> por La Pirámide.
            </p>
          </div>

          <div className="rounded-md border border-[#D8E2EB] bg-[#F7F9FC] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#101D35]">
              <Trees className="h-4 w-4 text-[#0050EE]" />
              Casas patrimoniales y cerros
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4A5872]">
              Visita el <strong>Palacio Riesco</strong> (Monumento Histórico Nacional en Rinconada El Salto 100), la <strong>Casona Ex Viña Conchalí</strong>, el <strong>Nuevo Centro Cultural</strong> y las 180 ha de <strong>Bosque Santiago</strong> en Camino La Pirámide 6000.
            </p>
          </div>

          <div className="rounded-md border border-[#D8E2EB] bg-[#F7F9FC] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#101D35]">
              <Coffee className="h-4 w-4 text-[#945D00]" />
              Hospitalidad, cafés y estadía
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#4A5872]">
              Para visitantes y congresos, en Ciudad Empresarial sigue operativo el <strong>Hotel Radisson Ciudad Empresarial</strong> (Av. Santa Clara 354, junto a Espacio Riesco), a 5–10 min de la red hotelera de Vitacura y del <strong>Café Literario de Pedro Fontova</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* 03 · Cultural Places Directory */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D8E2EB] pb-4">
          <div>
            <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
              03 · Puntos de interés y hospitalidad cultural
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
              Espacios patrimoniales, bibliotecas y naturaleza para visitar
            </h2>
          </div>
          <Link
            to="/map"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0050EE] hover:underline"
          >
            Ver todos en el mapa <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {culturalPlaces.map((place) => (
            <article
              key={place.id}
              className="flex flex-col justify-between rounded-lg border border-[#D8E2EB] bg-white p-5"
            >
              <div>
                <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#945D00]">
                  {place.sector}
                </p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#101D35]">
                  {place.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A5872]">{place.description}</p>
              </div>
              <div className="mt-4 border-t border-[#D8E2EB]/70 pt-3 text-xs text-[#4A5872]">
                <p className="flex items-start gap-1.5 text-[#101D35]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0050EE]" />
                  <span>{place.address}</span>
                </p>
                <p className="mt-1 text-[11px]">{place.hours}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 04 · Cultural Agenda & Community Alliances */}
      <section className="mt-14 grid gap-8 lg:grid-cols-12">
        <div className="rounded-lg border border-[#D8E2EB] bg-white p-6 lg:col-span-7">
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            04 · Calendario escolar, micrófono abierto y encuentros
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
            Encuentros en colegios, plazas y centros culturales
          </h2>
          <div className="mt-5 divide-y divide-[#D8E2EB]/70">
            {UPCOMING_ACTIVITIES.map((act) => (
              <div key={act.title} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#0050EE]">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{act.category}</span>
                </div>
                <p className="mt-1 font-display text-base font-semibold text-[#101D35]">
                  {act.title}
                </p>
                <p className="mt-0.5 text-xs text-[#4A5872]">{act.schedule}</p>
                {"ctaTo" in act && act.ctaTo && (
                  <Link
                    to={act.ctaTo}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0050EE] hover:underline"
                  >
                    {act.ctaLabel} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#D8E2EB] bg-[#EDF2F8]/70 p-6 lg:col-span-5">
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            05 · Red de turismo comunitario
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
            ¿Tienes un café, librería o proyecto cultural en Huechuraba?
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#4A5872]">
            Invitamos a organizaciones vecinales, bibliotecas, cafés, guías locales y emprendimientos culturales a sumarse a los circuitos patrimoniales de la comuna.
          </p>

          {!showPartnerForm ? (
            <button
              type="button"
              onClick={() => setShowPartnerForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#101D35] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0050EE]"
            >
              <Sparkles className="h-4 w-4" />
              Proponer punto cultural o alianza turística
            </button>
          ) : (
            <form onSubmit={handlePartnerSubmit} className="mt-4 space-y-3">
              {submittedConfirmation && (
                <p role="status" className="rounded border border-[#0050EE]/30 bg-[#0050EE]/10 px-3 py-2 text-xs text-[#0050EE]">
                  Propuesta registrada para integrar a la red cultural de Huechuraba.
                </p>
              )}
              {formError && (
                <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {formError}
                </p>
              )}
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs text-[#101D35]"
              />
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Espacio cultural, café, junta vecinal o colectivo"
                className="w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs text-[#101D35]"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.cl"
                className="w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs text-[#101D35]"
              />
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Cuéntanos cómo se vincula tu espacio o actividad con el patrimonio de Huechuraba..."
                className="w-full rounded-md border border-[#D8E2EB] bg-white px-3 py-2 text-xs text-[#101D35]"
              />
              <button
                type="submit"
                className="w-full rounded-md bg-[#0050EE] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3C86]"
              >
                Enviar propuesta comunitaria
              </button>
            </form>
          )}

          {inquiries.length > 0 && (
            <div className="mt-5 border-t border-[#D8E2EB] pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4A5872]">
                Iniciativas registradas ({inquiries.length})
              </p>
              <ul className="mt-2 space-y-1.5">
                {inquiries.slice(0, 3).map((inq) => (
                  <li key={inq.id} className="text-xs text-[#101D35]">
                    · <strong>{inq.organization}</strong> ({inq.createdAt})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
