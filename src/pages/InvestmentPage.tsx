import { useMemo, useState } from "react";
import { Building2, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { investmentPoles } from "../data/investments";
import { INVESTMENT_IMAGE_PATH } from "../data/stories";
import { useHeritage } from "../contexts/HeritageContext";
import {
  estimateTourismImpact,
  InvestmentEstimateInput,
  validateInvestmentInquiry,
} from "../utils/heritageLogic";

export default function InvestmentPage() {
  const { inquiries, addInquiry } = useHeritage();

  // Impact simulator state
  const [selectedPoleId, setSelectedPoleId] = useState(investmentPoles[0].id);
  const [projectType, setProjectType] =
    useState<InvestmentEstimateInput["projectType"]>("cafe-libreria");
  const [investmentUsd, setInvestmentUsd] = useState(450000);
  const [localEmploymentRatio, setLocalEmploymentRatio] = useState(0.8);

  // Gemini investment brief state
  const [brief, setBrief] = useState("");
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);

  // Inquiry form state
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [poleId, setPoleId] = useState(investmentPoles[0].id);
  const [investmentTier, setInvestmentTier] = useState("USD 250K – 900K");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedConfirmation, setSubmittedConfirmation] = useState(false);

  const selectedPole =
    investmentPoles.find((p) => p.id === selectedPoleId) ?? investmentPoles[0];

  const impact = useMemo(
    () =>
      estimateTourismImpact({
        investmentUsd,
        projectType,
        localEmploymentRatio,
      }),
    [investmentUsd, projectType, localEmploymentRatio]
  );

  const handleGenerateBrief = async () => {
    setBriefLoading(true);
    setBriefError(null);

    const typeLabels: Record<InvestmentEstimateInput["projectType"], string> = {
      "cafe-libreria": "Café literario y librería territorial",
      "eco-lodge": "Eco-alojamiento y centro de senderismo",
      "hotel-boutique": "Hotel boutique y centro de convenciones culturales",
      "residencia-cultural": "Residencia de escritores y galería patrimonial",
    };

    try {
      const res = await fetch("/api/investment-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          poleTitle: selectedPole.title,
          sector: selectedPole.sector,
          projectType: typeLabels[projectType],
          investmentUsd,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo generar el memo estratégico.");
      }
      setBrief(data.brief);
    } catch (err) {
      setBriefError(
        err instanceof Error ? err.message : "Error de conexión al redactar el memo."
      );
    } finally {
      setBriefLoading(false);
    }
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateInvestmentInquiry({
      name,
      organization,
      email,
      poleId,
      investmentTier,
      message,
    });
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    addInquiry({
      name: name.trim(),
      organization: organization.trim(),
      email: email.trim(),
      poleId,
      investmentTier,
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
      {/* Hero proposition */}
      <section className="grid gap-8 border-b border-[#D8E2EB] pb-10 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
              Portal de Inversión Turística · Huechuraba
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#101D35] sm:text-4xl text-balance">
              Capital cultural y turismo sostenible en la puerta norte de Santiago
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4A5872]">
              Huechuraba reúne una ventaja territorial única: conectividad directa por Vespucio Norte, flujo corporativo en Ciudad Empresarial y activos patrimoniales irrepetibles como la Casa de Nicanor Parra, Bosque Santiago y la memoria viva de La Pincoya.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#D8E2EB] pt-5">
            <div>
              <p className="font-mono-tabular text-xl font-semibold text-[#101D35]">315K+</p>
              <p className="text-xs text-[#4A5872]">Visitantes proyectados / año</p>
            </div>
            <div>
              <p className="font-mono-tabular text-xl font-semibold text-[#101D35]">15 min</p>
              <p className="text-xs text-[#4A5872]">Conexión a Santiago oriente</p>
            </div>
            <div>
              <p className="font-mono-tabular text-xl font-semibold text-[#101D35]">4 polos</p>
              <p className="text-xs text-[#4A5872]">Zonas de desarrollo cultural</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-lg border border-[#D8E2EB] min-h-[260px]">
            <img
              src={INVESTMENT_IMAGE_PATH}
              alt="Infraestructura cultural contemporánea en Ciudad Empresarial, Huechuraba"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4 Investment Poles */}
      <section className="mt-14">
        <div className="border-b border-[#D8E2EB] pb-4">
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            01 · Cartera territorial
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
            Polos estratégicos de inversión cultural y turística
          </h2>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {investmentPoles.map((pole, idx) => (
            <article
              key={pole.id}
              className="flex flex-col justify-between rounded-lg border border-[#D8E2EB] bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#4A5872]">
                  <span className="font-mono-tabular font-semibold text-[#945D00]">
                    POLO 0{idx + 1} · {pole.sector}
                  </span>
                  <span>{pole.category}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#101D35]">
                  {pole.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4A5872]">{pole.summary}</p>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-[#D8E2EB] py-3 text-xs">
                  <div>
                    <dt className="text-[#4A5872]">Ticket referencial</dt>
                    <dd className="mt-0.5 font-mono-tabular font-semibold text-[#0050EE]">
                      {pole.ticketRange}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4A5872]">Afluencia estimada</dt>
                    <dd className="mt-0.5 font-mono-tabular font-semibold text-[#101D35]">
                      {pole.projectedVisitorsYear}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-4 space-y-1.5 text-xs text-[#4A5872]">
                  {pole.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <span className="font-mono-tabular text-[#0050EE]">—</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-[#D8E2EB]/70 flex items-center justify-between gap-3">
                <span className="text-xs text-[#4A5872]">Ancla: {pole.culturalAnchor}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPoleId(pole.id);
                    setPoleId(pole.id);
                    document.getElementById("simulador-inversion")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="rounded-md border border-[#D8E2EB] px-3 py-1.5 text-xs font-semibold text-[#0050EE] hover:bg-[#EDF2F8] whitespace-nowrap shrink-0"
                >
                  Simular proyecto
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Impact Simulator & Inquiry Form */}
      <section id="simulador-inversion" className="mt-16 grid gap-8 lg:grid-cols-12">
        {/* Left: Simulator + Gemini Brief */}
        <div className="rounded-lg border border-[#D8E2EB] bg-white p-6 lg:col-span-6">
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            02 · Modelador de impacto
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
            Simulador de proyecto turístico-cultural
          </h2>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="sim-pole" className="block text-xs font-semibold text-[#101D35]">
                Polo territorial
              </label>
              <select
                id="sim-pole"
                value={selectedPoleId}
                onChange={(e) => setSelectedPoleId(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-sm text-[#101D35]"
              >
                {investmentPoles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sector} — {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sim-type" className="block text-xs font-semibold text-[#101D35]">
                Tipología de iniciativa
              </label>
              <select
                id="sim-type"
                value={projectType}
                onChange={(e) =>
                  setProjectType(e.target.value as InvestmentEstimateInput["projectType"])
                }
                className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-sm text-[#101D35]"
              >
                <option value="cafe-libreria">Café Literario y Librería Territorial</option>
                <option value="eco-lodge">Eco-Alojamiento y Turismo de Naturaleza</option>
                <option value="hotel-boutique">Hotel Boutique y Congresos Culturales</option>
                <option value="residencia-cultural">Residencia Artística y Galería</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="sim-budget" className="font-semibold text-[#101D35]">
                  Inversión referencial (USD)
                </label>
                <span className="font-mono-tabular font-semibold text-[#0050EE]">
                  USD {investmentUsd.toLocaleString("es-CL")}
                </span>
              </div>
              <input
                id="sim-budget"
                type="range"
                min={100000}
                max={3000000}
                step={50000}
                value={investmentUsd}
                onChange={(e) => setInvestmentUsd(Number(e.target.value))}
                className="mt-2 w-full accent-[#0050EE]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="sim-local" className="font-semibold text-[#101D35]">
                  Empleo y proveedores locales de Huechuraba
                </label>
                <span className="font-mono-tabular font-semibold text-[#0050EE]">
                  {Math.round(localEmploymentRatio * 100)}%
                </span>
              </div>
              <input
                id="sim-local"
                type="range"
                min={0.3}
                max={1}
                step={0.1}
                value={localEmploymentRatio}
                onChange={(e) => setLocalEmploymentRatio(Number(e.target.value))}
                className="mt-2 w-full accent-[#0050EE]"
              />
            </div>
          </div>

          {/* Calculated Outputs */}
          <div className="mt-6 grid grid-cols-2 gap-4 rounded-md border border-[#D8E2EB] bg-[#F7F9FC] p-4">
            <div>
              <p className="text-xs text-[#4A5872]">Visitantes anuales est.</p>
              <p className="mt-1 font-mono-tabular text-xl font-semibold text-[#101D35]">
                {impact.estimatedAnnualVisitors.toLocaleString("es-CL")}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4A5872]">Empleos directos est.</p>
              <p className="mt-1 font-mono-tabular text-xl font-semibold text-[#101D35]">
                {impact.estimatedDirectJobs}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4A5872]">Actividades culturales / año</p>
              <p className="mt-1 font-mono-tabular text-xl font-semibold text-[#101D35]">
                {impact.estimatedCulturalEventsYear}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4A5872]">Retorno referencial</p>
              <p className="mt-1 font-mono-tabular text-xl font-semibold text-[#0050EE]">
                {impact.paybackYearsRange}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateBrief}
            disabled={briefLoading}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#D8E2EB] bg-[#EDF2F8]/70 px-4 py-2.5 text-xs font-semibold text-[#101D35] hover:bg-[#EDF2F8] disabled:opacity-50"
          >
            {briefLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#0050EE]" />
            ) : (
              <Sparkles className="h-4 w-4 text-[#945D00]" />
            )}
            {briefLoading ? "Preparando memo estratégico..." : "Generar memo estratégico con IA"}
          </button>

          {briefError && (
            <p role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {briefError}
            </p>
          )}

          {brief && (
            <div className="mt-4 rounded-md border border-[#D8E2EB] bg-[#F7F9FC] p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#0050EE]">
                Síntesis de oportunidad territorial
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#101D35]">
                {brief}
              </p>
            </div>
          )}
        </div>

        {/* Right: Validated Investor / Partner Inquiry Form */}
        <div className="rounded-lg border border-[#D8E2EB] bg-white p-6 lg:col-span-6">
          <p className="font-mono-tabular text-xs uppercase tracking-widest text-[#945D00]">
            03 · Alianzas público-privadas
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D35]">
            Solicitar dossier territorial o mesa de trabajo
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#4A5872]">
            Conecta tu proyecto hotelero, gastronómico, editorial o de ecoturismo con las rutas patrimoniales de Huechuraba.
          </p>

          {submittedConfirmation && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-md border border-[#0050EE]/30 bg-[#0050EE]/10 p-3 text-xs text-[#0050EE]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Solicitud registrada correctamente en tu historial de propuestas para Huechuraba.
              </span>
            </div>
          )}

          {formError && (
            <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {formError}
            </p>
          )}

          <form onSubmit={handleInquirySubmit} className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="inv-name" className="block text-xs font-semibold text-[#101D35]">
                  Nombre completo
                </label>
                <input
                  id="inv-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre y apellido"
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="inv-org" className="block text-xs font-semibold text-[#101D35]">
                  Empresa / Institución
                </label>
                <input
                  id="inv-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Inmobiliaria, fondo o colectivo"
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="inv-email" className="block text-xs font-semibold text-[#101D35]">
                  Correo electrónico
                </label>
                <input
                  id="inv-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contacto@empresa.cl"
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="inv-tier" className="block text-xs font-semibold text-[#101D35]">
                  Rango de inversión
                </label>
                <select
                  id="inv-tier"
                  value={investmentTier}
                  onChange={(e) => setInvestmentTier(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-sm text-[#101D35]"
                >
                  <option value="USD 150K – 450K">USD 150K – 450K</option>
                  <option value="USD 250K – 900K">USD 250K – 900K</option>
                  <option value="USD 1.2M – 4.5M">USD 1.2M – 4.5M</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="inv-pole" className="block text-xs font-semibold text-[#101D35]">
                Polo de interés
              </label>
              <select
                id="inv-pole"
                value={poleId}
                onChange={(e) => setPoleId(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-sm text-[#101D35]"
              >
                {investmentPoles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sector} — {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="inv-msg" className="block text-xs font-semibold text-[#101D35]">
                Propuesta o consulta
              </label>
              <textarea
                id="inv-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe el tipo de proyecto turístico o cultural que deseas evaluar en Huechuraba..."
                className="mt-1 w-full rounded-md border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-sm text-[#101D35] focus:border-[#0050EE] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0050EE] px-5 py-3 text-sm font-semibold text-[#F7F9FC] hover:bg-[#1E3C86]"
            >
              <Building2 className="h-4 w-4" />
              Enviar solicitud de dossier
            </button>
          </form>

          {inquiries.length > 0 && (
            <div className="mt-6 border-t border-[#D8E2EB] pt-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#4A5872]">
                Solicitudes registradas ({inquiries.length})
              </p>
              <ul className="mt-2 space-y-2">
                {inquiries.slice(0, 3).map((inq) => (
                  <li
                    key={inq.id}
                    className="rounded border border-[#D8E2EB] bg-[#F7F9FC] px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-[#101D35]">{inq.organization}</span>
                    <span className="text-[#4A5872]"> · {inq.investmentTier} · {inq.createdAt}</span>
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
