import { Link } from "react-router-dom";
import HuechurabaLogo from "./HuechurabaLogo";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#D8E2EB] bg-[#EDF2F8]/70">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="inline-flex items-center gap-2.5">
              <HuechurabaLogo className="h-7 w-auto shrink-0" />
              <p className="font-display text-lg font-semibold text-[#101D35]">
                Huella Andante
              </p>
            </div>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#4A5872]">
              Archivo literario territorial, vitrina de escritores comunales, preservación de la memoria viva y guía de turismo cultural para la comuna de Huechuraba, Región Metropolitana de Chile.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4A5872]">
              Recorridos
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#101D35]">
              <li>
                <Link to="/map" className="hover:text-[#0050EE] hover:underline">
                  Mapa patrimonial
                </Link>
              </li>
              <li>
                <Link to="/routes" className="hover:text-[#0050EE] hover:underline">
                  Rutas literarias
                </Link>
              </li>
              <li>
                <Link to="/stories" className="hover:text-[#0050EE] hover:underline">
                  Escritores comunales
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4A5872]">
              Patrimonio y Turismo
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#101D35]">
              <li>
                <Link to="/visita" className="hover:text-[#0050EE] hover:underline">
                  Guía Visita Huechuraba
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#0050EE] hover:underline">
                  Pasaporte cultural
                </Link>
              </li>
              <li className="text-xs text-[#4A5872]">
                Huechuraba · Zona Norte de Santiago
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#D8E2EB] pt-6 text-xs text-[#4A5872] sm:flex-row sm:items-center">
          <p>© 2026 Huella Andante — Patrimonio Literario de Huechuraba.</p>
          <p>Cultura viva, archivo comunitario y turismo sostenible.</p>
        </div>
      </div>
    </footer>
  );
}
