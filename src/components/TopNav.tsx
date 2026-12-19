import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useHeritage } from "../contexts/HeritageContext";
import HuechurabaLogo from "./HuechurabaLogo";

const navLinks = [
  { to: "/", label: "Inicio" },
  { to: "/map", label: "Mapa" },
  { to: "/routes", label: "Rutas" },
  { to: "/stories", label: "Escritores" },
  { to: "/visita", label: "Visita Huechuraba" },
];

export default function TopNav() {
  const location = useLocation();
  const { visitedCount, allStories } = useHeritage();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8E2EB] bg-[#F7F9FC]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Huechuraba shield logo + single-line brand wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-[#101D35] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0050EE]"
        >
          <HuechurabaLogo className="h-8 w-auto shrink-0" />
          <span>Huella Andante</span>
        </Link>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5872]"
        >
          {navLinks.map((item) => {
            const active =
              item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 transition-colors duration-150 pb-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0050EE] ${
                  active
                    ? "text-[#101D35] border-b-2 border-[#0050EE]"
                    : "hover:text-[#0050EE] hover:border-b hover:border-[#D8E2EB]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (plus mobile menu toggle on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0050EE] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1E3C86] whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0050EE]"
          >
            Pasaporte · {visitedCount}/{allStories.length}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D8E2EB] bg-white text-[#101D35] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Navegación móvil"
          className="border-t border-[#D8E2EB] bg-[#F7F9FC] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const active =
                item.to === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium ${
                    active ? "bg-[#EDF2F8] text-[#101D35]" : "text-[#4A5872] hover:bg-[#EDF2F8]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-md bg-[#0050EE] px-4 py-2.5 text-sm font-semibold text-white tabular-nums hover:bg-[#1E3C86]"
            >
              Pasaporte · {visitedCount}/{allStories.length}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
