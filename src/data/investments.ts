import { InvestmentPole } from "../types";
import { INVESTMENT_IMAGE_PATH } from "./stories";

export const investmentPoles: InvestmentPole[] = [
  {
    id: "inv-ciudad-empresarial",
    title: "Distrito Cultural & Hotelero Ciudad Empresarial",
    sector: "Ciudad Empresarial",
    category: "Hotelería Boutique y Turismo MICE",
    ticketRange: "USD 1.2M – 4.5M",
    projectedVisitorsYear: "85.000 visitantes / año",
    municipalSynergy: "Conexión directa con Teleférico y accesos oriente a Parquemet",
    culturalAnchor: "Galerías de arte contemporáneo, auditorios literarios y ferias del libro",
    summary:
      "Transformación de plantas bajas corporativas y terrenos colindantes al Cerro San Cristóbal en un circuito de hotelería de diseño, restaurantes de autor y salas para residencias literarias internacionales.",
    highlights: [
      "Acceso inmediato a autopista Vespucio Norte y 15 min de Providencia",
      "Demanda ejecutiva lunes–viernes complementada por turismo cultural de fin de semana",
      "Integración con senderos de Bosque Santiago y miradores cordilleranos",
    ],
    image: INVESTMENT_IMAGE_PATH,
  },
  {
    id: "inv-bosque-santiago",
    title: "Eco-Alojamiento y Centro Interpretativo Bosque Santiago",
    sector: "Bosque Santiago",
    category: "Ecoturismo y Turismo Educativo",
    ticketRange: "USD 450K – 1.8M",
    projectedVisitorsYear: "120.000 visitantes / año",
    municipalSynergy: "Alianza con Parquemet y red escolar metropolitana",
    culturalAnchor: "Museo de la Vivienda Tradicional Local y Ruta Cerro El Carbón",
    summary:
      "Desarrollo de infraestructura de bajo impacto ambiental en el borde de La Pirámide: cafés botánicos, centros de equipamiento de trekking, observatorios nocturnos y rutas guiadas de naturaleza y literatura.",
    highlights: [
      "180 hectáreas de reserva esclerófila consolidada a minutos de la ciudad",
      "Alta afluencia familiar, deportiva y de delegaciones escolares",
      "Construcción sustentable en madera nativa con certificación patrimonial",
    ],
  },
  {
    id: "inv-rinconada-parra",
    title: "Corredor Poético & Residencias Rinconada El Salto",
    sector: "Rinconada El Salto",
    category: "Turismo Patrimonial y Creativo",
    ticketRange: "USD 250K – 900K",
    projectedVisitorsYear: "42.000 visitantes / año",
    municipalSynergy: "Puesta en valor de ruta literaria y señalética patrimonial",
    culturalAnchor: "Casa de Nicanor Parra y memoria de la antipoesía chilena",
    summary:
      "Habilitación de casonas patrimoniales, librerías independientes, casas de té y residencias para escritores y traductores inspiradas en el legado literario de Rinconada El Salto.",
    highlights: [
      "Atractivo único en la zona norte con proyección cultural internacional",
      "Integración de turismo de nicho literario con gastronomía de valle",
      "Baja intervención urbana preservando la escala de adobe y arboleda",
    ],
  },
  {
    id: "inv-fontova-barrancon",
    title: "Circuito Gastronómico, Librero y Agroturístico Poniente",
    sector: "Pedro Fontova",
    category: "Gastronomía Territorial y Comercio Cultural",
    ticketRange: "USD 150K – 650K",
    projectedVisitorsYear: "68.000 visitantes / año",
    municipalSynergy: "Articulación con Café Literario Pedro Fontova y ferias de El Barrancón",
    culturalAnchor: "Cafés literarios, editoriales independientes y cocina criolla de faldeo",
    summary:
      "Consolidación de un eje comercial y cultural que conecte los bulevares residenciales de Pedro Fontova con experiencias agroturísticas, huertos urbanos y cantores populares en El Barrancón.",
    highlights: [
      "Base residencial consolidada de alto crecimiento y demanda cultural constante",
      "Potencial para mercados de diseño, editoriales locales y rutas ciclísticas",
      "Fomento directo a emprendedores, artesanos y cronistas de Huechuraba",
    ],
  },
];
