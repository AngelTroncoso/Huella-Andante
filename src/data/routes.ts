import { CulturalRoute } from "../types";

export const routes: CulturalRoute[] = [
  {
    id: "5",
    title: "Gran Circuito Turístico en Vehículo",
    subtitle: "Ciudad Empresarial · Rinconada · Casco Histórico · Fontova",
    description:
      "Ruta guía turística diseñada exclusivamente para recorrer Huechuraba en automóvil por avenidas y calles pavimentadas permitidas, conectando seis polos patrimoniales y gastronómicos sin tramos de cerro restringidos.",
    storyIds: ["8", "1", "4", "6", "3", "7"],
    duration: "1 h 45 min",
    distance: "12.2 km",
    difficulty: "Vehículo",
    sectorFocus: "Ciudad Empresarial",
    investmentHighlight:
      "Eje vehicular turístico de alto flujo: conecta hotelería MICE, acceso a Bosque Santiago, patrimonio histórico y el polo gastronómico de Pedro Fontova.",
    vehicleFeasibility: {
      allowed: true,
      statusLabel: "100% apta para vehículo",
      conditionNote:
        "Trazado íntegro por avenidas y calles permitidas (Av. del Parque, Av. El Salto, Américo Vespucio, Av. Recoleta, Premio Nobel y Av. Pedro Fontova).",
      parkingInfo:
        "Estacionamiento disponible en Ciudad Empresarial, portón Bosque Santiago, entorno Plaza Cívica y Boulevard Pedro Fontova.",
    },
    audienceTags: ["vehicular", "familiar", "fotografico"],
  },
  {
    id: "1",
    title: "Huellas del Antipoeta",
    subtitle: "Rinconada El Salto · La Pirámide",
    description:
      "Recorre los faldeos cordilleranos donde Nicanor Parra escribió parte fundamental de su obra tardía y descubre la conexión entre poesía cotidiana y paisaje precordillerano.",
    storyIds: ["1", "4", "10"],
    duration: "2 h 15 min",
    distance: "3.4 km",
    difficulty: "Media",
    sectorFocus: "Rinconada El Salto",
    investmentHighlight: "Potencial para centro de interpretación poética, librería de autor y sendero señalizado.",
    vehicleFeasibility: {
      allowed: true,
      partialOnly: true,
      statusLabel: "Vehículo hasta Bosque Santiago + tramo a pie",
      conditionNote:
        "Acceso vehicular permitido hasta Rinconada El Salto y estacionamiento de Bosque Santiago (Camino La Pirámide). El ascenso final al Cerro El Carbón es exclusivamente peatonal.",
      parkingInfo: "Estacionamiento habilitado en acceso Bosque Santiago (Camino La Pirámide 6000).",
    },
    audienceTags: ["colegios", "fotografico", "senderismo"],
  },
  {
    id: "2",
    title: "Memoria Viva y Oralidad",
    subtitle: "La Pincoya · Casco Histórico",
    description:
      "Un viaje por la historia social y literaria de Huechuraba: desde el muralismo y la palabra popular de La Pincoya hasta la centenaria Casona Ex Viña Conchalí y su Biblioteca Municipal.",
    storyIds: ["2", "6", "3", "5"],
    duration: "2 h 40 min",
    distance: "4.2 km",
    difficulty: "Baja",
    sectorFocus: "La Pincoya",
    investmentHighlight: "Circuito ideal para turismo educativo, gastronomía patrimonial y rutas guiadas comunitarias.",
    vehicleFeasibility: {
      allowed: true,
      statusLabel: "Apta para vehículo o caminata",
      conditionNote:
        "Todas las paradas conectan por calles urbanas pavimentadas (Av. Recoleta, Pedro Aguirre Cerda y Carlos Aguirre Luco) con circulación vehicular regular.",
      parkingInfo: "Estacionamiento público en Av. Recoleta 5640 y entorno Plaza Cívica.",
    },
    audienceTags: ["colegios", "familiar"],
  },
  {
    id: "3",
    title: "Sendero Nativo y Arquitectura",
    subtitle: "Bosque Santiago · Cerro El Carbón",
    description:
      "Camina entre peumos, quillayes y nueve viviendas tradicionales de Chile a escala real antes de ascender hacia los miradores naturales del cerro El Carbón.",
    storyIds: ["4", "10"],
    duration: "3 h 10 min",
    distance: "5.8 km",
    difficulty: "Senderismo",
    sectorFocus: "Bosque Santiago",
    investmentHighlight: "Oportunidad para eco-lodges, turismo regenerativo y cafeterías botánicas de acceso.",
    vehicleFeasibility: {
      allowed: false,
      statusLabel: "Solo senderismo en el parque y cerro",
      conditionNote:
        "El vehículo solo llega hasta la portería de Bosque Santiago. El recorrido interior entre viviendas tradicionales y la subida al Cerro El Carbón son estrictamente peatonales.",
      parkingInfo: "Estacionamiento interior en portería Bosque Santiago.",
    },
    audienceTags: ["colegios", "familiar", "senderismo", "fotografico"],
  },
  {
    id: "4",
    title: "Corredor Contemporáneo y Rural",
    subtitle: "Ciudad Empresarial · Fontova · El Barrancón",
    description:
      "Descubre el contraste fascinante de Huechuraba: del distrito de innovación y arquitectura de vidrio al Café Literario de Pedro Fontova y la tradición campesina de El Barrancón.",
    storyIds: ["8", "7", "9"],
    duration: "2 h 30 min",
    distance: "6.1 km",
    difficulty: "Baja",
    sectorFocus: "Ciudad Empresarial",
    investmentHighlight: "Eje estratégico para hotelería boutique, cafés de especialidad y residencias de escritores.",
    vehicleFeasibility: {
      allowed: true,
      partialOnly: true,
      statusLabel: "Vehículo por avenidas · precaución tramo rural",
      conditionNote:
        "Tramo pavimentado entre Ciudad Empresarial y Av. Pedro Fontova; el acceso final hacia los faldeos de El Barrancón presenta camino rural semi-pavimentado de baja velocidad.",
      parkingInfo: "Estacionamiento en Av. del Parque y Av. Pedro Fontova 6100.",
    },
    audienceTags: ["vehicular", "fotografico"],
  },
];
