import { Achievement } from "../types";

export const achievements: Achievement[] = [
  {
    id: "ach-1",
    title: "Primer Paso en Huechuraba",
    description: "Explora tu primer hito literario o crónica patrimonial de la comuna.",
    requirement: 1,
    code: "PASO-01",
  },
  {
    id: "ach-2",
    title: "Caminante de Rinconada",
    description: "Descubre al menos 3 relatos entre Rinconada El Salto, La Pincoya y el Casco Histórico.",
    requirement: 3,
    code: "RUTA-03",
  },
  {
    id: "ach-3",
    title: "Guardián del Bosque y la Memoria",
    description: "Completa o explora 5 archivos culturales del mapa de Huechuraba.",
    requirement: 5,
    code: "ARCH-05",
  },
  {
    id: "ach-4",
    title: "Cronista de la Zona Norte",
    description: "Recorre 8 relatos emblemáticos de escritores y barrios de la comuna.",
    requirement: 8,
    code: "CRON-08",
  },
  {
    id: "ach-5",
    title: "Embajador Cultural de Huechuraba",
    description: "Completa la colección fundacional de 10 hitos patrimoniales y literarios.",
    requirement: 10,
    code: "EMBA-10",
  },
];
