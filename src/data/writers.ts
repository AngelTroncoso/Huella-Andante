import { LocalWriterProfile, Story } from "../types";

export const baseWriters: LocalWriterProfile[] = [
  {
    id: "w-fontova",
    name: "Taller de Escritura Pedro Fontova",
    role: "Narradores y poetas contemporáneos de Huechuraba",
    sector: "Pedro Fontova",
    bio: "Colectivo nacido alrededor de las tertulias vespertinas en Av. Pedro Fontova. Sus relatos retratan la vida cotidiana de barrio, los cafés literarios y los cruces entre ciudad y piedemonte.",
    featuredBookTitle: "Tarde de Expreso y Poesía en Fontova",
    availability: "Disponible en Café Literario de Huechuraba (Av. Pedro Fontova 6100)",
    storyId: "7",
  },
  {
    id: "w-pincoya",
    name: "Juan Carlos Anabalón y Mario Garcés",
    role: "Cronistas e historiadores de memoria popular",
    sector: "La Pincoya",
    bio: "Investigadores y recopiladores de la palabra oral de La Pincoya. Han documentado décimas, testimonios de pobladores y crónicas teatrales surgidas en torno al Centro Cultural Rosa Trauka.",
    featuredBookTitle: "Voces de La Pincoya: Oralidad y Mural",
    availability: "Consulta en Biblioteca Pública Municipal y Centro Cultural Rosa Trauka",
    storyId: "2",
  },
  {
    id: "w-piramide",
    name: "Colectivo Eco-Literario La Pirámide",
    role: "Escritores de naturaleza y patrimonio vernacular",
    sector: "Bosque Santiago",
    bio: "Agrupación de cronistas y caminantes dedicados a escribir bitácoras botánicas, observación del bosque esclerófilo y relatos sobre las arquitecturas tradicionales de Chile en Huechuraba.",
    featuredBookTitle: "Sendero del Quillay y las Casas del Territorio",
    availability: "Lectura digital abierta y puntos informativos en Bosque Santiago",
    storyId: "4",
  },
  {
    id: "w-barrancon",
    name: "Canto a lo Poeta de Huechuraba",
    role: "Payadores y cultores de décima campesina",
    sector: "El Barrancón",
    bio: "Portadores de la tradición oral en los faldeos norte de la comuna. Preservan cuartetas, décimas y relatos rurales sobre acequias, vendimias y caminos de tierra.",
    featuredBookTitle: "Polvareda y Guitarra en El Barrancón",
    availability: "Archivo vivo municipal y encuentros folclóricos comunales",
    storyId: "9",
  },
  {
    id: "w-recoleta",
    name: "Comunidad Lectora Av. Recoleta",
    role: "Cronistas y talleristas de la Biblioteca Municipal",
    sector: "Casco Histórico",
    bio: "Integrantes intergeneracionales de los talleres literarios fundados en la Biblioteca Municipal desde 1996, reuniendo memorias familiares, cuentos breves y poesía vecinal.",
    featuredBookTitle: "Treinta Años de Estantería Abierta",
    availability: "Préstamo en sala y catálogo de autores locales — Av. Recoleta 5640",
    storyId: "6",
  },
];

export function buildWritersDirectory(allStories: Story[]): LocalWriterProfile[] {
  const communityAuthors: LocalWriterProfile[] = allStories
    .filter((s) => s.isCommunitySubmitted || (s.originType === "escritor-comunal" && !baseWriters.some((w) => w.storyId === s.id)))
    .map((s) => ({
      id: `w-${s.id}`,
      name: s.author,
      role: s.authorRole,
      sector: s.sector,
      bio: s.authorBio || `${s.authorRole} en el sector ${s.sector}, Huechuraba.`,
      featuredBookTitle: s.title,
      availability:
        s.bookAvailability ||
        `Publicación comunal registrada en Huella Andante (${s.locationName})`,
      storyId: s.id,
    }));

  return [...communityAuthors, ...baseWriters];
}
