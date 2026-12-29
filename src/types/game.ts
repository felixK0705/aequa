export const GRID_SIZE = 16;
export const TOTAL_TILES = GRID_SIZE * GRID_SIZE; // 256 tiles
export const TOTAL_AREA_M2 = 17874;
export const TOTAL_AREA_PING = 5407;
export const TILE_AREA_M2 = TOTAL_AREA_M2 / TOTAL_TILES; // ~69.82 m²
export const TILE_AREA_PING = TOTAL_AREA_PING / TOTAL_TILES; // ~21.12 坪

export type BuildingCategory =
  | 'residence'
  | 'agriculture'
  | 'nature'
  | 'utility'
  | 'culture'
  | 'tourism';

export type BuildingType =
  | 'japanese_house'
  | 'glass_villa'
  | 'forest_cabin'
  | 'auto_greenhouse'
  | 'rice_terrace'
  | 'sakura_forest'
  | 'zen_pond'
  | 'solar_array'
  | 'wind_turbine'
  | 'water_purifier'
  | 'battery_hub'
  | 'stone_path'
  | 'ai_lab'
  | 'design_studio'
  | 'photo_gallery'
  | 'music_workshop'
  | 'personal_library'
  | 'onsen_ryokan'
  | 'boutique_stay'
  | 'border_gate';

export interface ResourceBundle {
  food: number;
  water: number;
  energy: number;
  materials: number;
  credits: number;
  research: number;
}

export interface BuildingSpec {
  type: BuildingType;
  name: string;
  enName: string;
  category: BuildingCategory;
  description: string;
  color: string;
  cost: Partial<ResourceBundle>;
  dailyOutput: Partial<ResourceBundle>;
  dailyUpkeep: Partial<ResourceBundle>;
  wellbeing: number;
  tourismAppeal: number;
  privacyImpact: number; // positive adds privacy, negative opens space to guests
  isPrivateSpace?: boolean;
  isGuestAccommodation?: boolean;
}

export interface PlacedBuilding {
  id: string;
  type: BuildingType;
  x: number; // 0..15
  z: number; // 0..15
  rotation: 0 | 90 | 180 | 270;
  builtDay: number;
}

export type FlagLayout = 'horizontal' | 'vertical' | 'nordic' | 'circle' | 'diagonal';
export type FlagEmblem = 'sun' | 'leaf' | 'star' | 'mountain' | 'wave' | 'shield';

export interface FlagConfig {
  layout: FlagLayout;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  emblem: FlagEmblem;
}

export type NationArchetype =
  | 'secluded'
  | 'tech'
  | 'self_sufficient'
  | 'tourism'
  | 'culture'
  | 'commerce';

export interface NationIdentity {
  name: string;
  motto: string;
  language: string;
  currencyName: string;
  archetype: NationArchetype;
  passportId: string;
  foundedDay: number;
  flag: FlagConfig;
}

export type BorderPolicy = 'closed' | 'allies' | 'visa' | 'open';

export interface PrivateProtections {
  noPrivateResidenceEntry: boolean;
  noPrivateDeviceUse: boolean;
  noUnauthorizedItemTake: boolean;
  noBuildingDestruction: boolean;
  instantRevokeEnabled: boolean;
}

export interface SovereigntyConfig {
  borderPolicy: BorderPolicy;
  protections: PrivateProtections;
  visitorFee: number;
  constitutionNote: string;
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherType = 'clear' | 'rain' | 'heatwave' | 'snow' | 'breeze';

export type AIAgentRole =
  | 'agriculture'
  | 'construction'
  | 'admin'
  | 'research'
  | 'logistics'
  | 'hospitality';

export interface AIAgentState {
  role: AIAgentRole;
  name: string;
  title: string;
  description: string;
  enabled: boolean;
  bonusLabel: string;
}

export interface AIMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface VisaApplication {
  id: string;
  applicantName: string;
  fromNationId: string;
  fromNationName: string;
  passportCode: string;
  purpose: string;
  requestedDays: number;
  staysAtHotel: boolean;
}

export interface ActiveVisitor {
  id: string;
  name: string;
  fromNationName: string;
  passportCode: string;
  purpose: string;
  daysLeft: number;
  roomCode?: string; // Independent guest room key lock
  roomPrivateLocked: boolean;
}

export type TreatyType = 'friendly' | 'visa_free' | 'free_trade' | 'research_pact' | 'federation';

export interface TradeOffer {
  id: string;
  resource: keyof ResourceBundle;
  amount: number;
  priceCredits: number;
  direction: 'buy' | 'sell'; // from player's perspective
  label: string;
}

export interface NPCNation {
  id: string;
  name: string;
  enName: string;
  archetype: NationArchetype;
  tagline: string;
  constitution: string;
  borderPolicy: BorderPolicy;
  safetyScore: number;
  tourismRating: number;
  hotelName: string;
  hotelNightCost: number;
  mapX: number; // percentage 10..90
  mapY: number; // percentage 15..85
  flag: FlagConfig;
  treaties: TreatyType[];
  visaApproved: boolean;
  tradeOffers: TradeOffer[];
  buildings: PlacedBuilding[];
}

export interface TravelSession {
  nationId: string;
  roomCode: string;
  checkedInDay: number;
  nightsBooked: number;
  privateLockActive: boolean;
}

export interface PhotoPostcard {
  id: string;
  dataUrl: string;
  locationName: string;
  season: Season;
  day: number;
  caption: string;
}

export type CameraMode = 'orbit' | 'first_person';
export type TimeOfDay = 'morning' | 'golden' | 'dusk';
export type BuildTool = 'select' | 'build' | 'demolish';
export type ActiveModal = 'none' | 'nation' | 'sovereignty' | 'ai' | 'world';

export interface GuideProgress {
  placedBuilding: boolean;
  visitedFirstPerson: boolean;
  checkedSovereignty: boolean;
  traveledAbroad: boolean;
  dismissed: boolean;
}

export interface ToastNotice {
  id: string;
  message: string;
  tone?: 'info' | 'success' | 'warn';
}
