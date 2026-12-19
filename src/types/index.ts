export type StoryCategory = "antipoesia" | "cronica" | "relato";

export type HuechurabaSector =
  | "Rinconada El Salto"
  | "La Pincoya"
  | "Casco Histórico"
  | "Bosque Santiago"
  | "Ciudad Empresarial"
  | "Pedro Fontova"
  | "El Barrancón";

export interface LiteraryMention {
  id: string;
  excerpt: string;
  literaryFigure: string;
  placeName: string;
  sector: HuechurabaSector;
  latitude: number;
  longitude: number;
  curatorialNote: string;
  landmarkId?: string;
}

export type StoryOriginType = "patrimonio-chileno" | "escritor-comunal";

export interface TimeLayerEntry {
  eraLabel: string;
  headline: string;
  narrative: string;
  landscapeNote: string;
}

export interface MemoryCapsule {
  id: string;
  storyId: string;
  authorName: string;
  originGroup: string;
  era: string;
  memoryText: string;
  createdAt: string;
}

export interface Story {
  id: string;
  title: string;
  author: string;
  authorRole: string;
  authorBio?: string;
  bookAvailability?: string;
  originType?: StoryOriginType;
  locationName: string;
  sector: HuechurabaSector;
  latitude: number;
  longitude: number;
  summary: string;
  baseText: string;
  pullQuote: string;
  category: StoryCategory;
  coverImage?: string;
  coverPalette: {
    bg: string;
    accent: string;
    ink: string;
  };
  characterName: string;
  timePeriod: string;
  accessionCode: string;
  heritageSignificance: string;
  isCommunitySubmitted?: boolean;
  isMicroStory?: boolean;
  contestDivision?: string;
  literaryMentions?: LiteraryMention[];
  timeLayers?: TimeLayerEntry[];
}

export interface LocalWriterProfile {
  id: string;
  name: string;
  role: string;
  sector: HuechurabaSector;
  bio: string;
  featuredBookTitle: string;
  availability: string;
  storyId: string;
}

export interface VehicleFeasibility {
  allowed: boolean;
  partialOnly?: boolean;
  statusLabel: string;
  conditionNote: string;
  parkingInfo?: string;
}

export type RouteAudienceTag =
  | "colegios"
  | "familiar"
  | "fotografico"
  | "vehicular"
  | "senderismo";

export interface CulturalRoute {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  storyIds: string[];
  duration: string;
  distance: string;
  difficulty: "Baja" | "Media" | "Senderismo" | "Vehículo";
  sectorFocus: HuechurabaSector;
  investmentHighlight: string;
  vehicleFeasibility: VehicleFeasibility;
  audienceTags?: RouteAudienceTag[];
}

export type RouteTransportMode = "driving" | "walking";

export interface RouteDirectionStep {
  instruction: string;
  streetName: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface VehicleConditionAssessment {
  status: "apta" | "parcial" | "solo-peatonal";
  label: string;
  detail: string;
}

export interface StreetRoutingResult {
  mode: RouteTransportMode;
  coordinates: [number, number][];
  distanceKm: number;
  durationMin: number;
  steps: RouteDirectionStep[];
  streetNames: string[];
  maxWaypointSnapMeters: number;
  waypointSnaps: Array<{ name: string; distanceMeters: number }>;
  roadSnapped: boolean;
  conditionAssessment: VehicleConditionAssessment;
}

export type LandmarkType =
  | "biblioteca"
  | "centro-cultural"
  | "patrimonio"
  | "naturaleza"
  | "inversion";

export interface CulturalLandmark {
  id: string;
  name: string;
  type: LandmarkType;
  sector: HuechurabaSector;
  latitude: number;
  longitude: number;
  description: string;
  hours: string;
  address: string;
}

export interface InvestmentPole {
  id: string;
  title: string;
  sector: HuechurabaSector;
  category: string;
  ticketRange: string;
  projectedVisitorsYear: string;
  municipalSynergy: string;
  culturalAnchor: string;
  summary: string;
  highlights: string[];
  image?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  requirement: number;
  code: string;
}

export interface UserProgress {
  storyId: string;
  visited: boolean;
  completed: boolean;
}

export interface InvestmentInquiry {
  id: string;
  name: string;
  organization: string;
  email: string;
  poleId: string;
  investmentTier: string;
  message: string;
  createdAt: string;
}
