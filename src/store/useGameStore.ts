import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BUILDINGS } from '../data/buildings';
import { INITIAL_NPC_NATIONS } from '../data/npcNations';
import { CREATOR_SANCTUARY_LAYOUT, STARTER_HOMESTEAD_LAYOUT } from '../data/presets';
import {
  GRID_SIZE,
  type ActiveModal,
  type ActiveVisitor,
  type AIAgentRole,
  type AIAgentState,
  type AIMessage,
  type BorderPolicy,
  type BuildTool,
  type BuildingType,
  type CameraMode,
  type FlagConfig,
  type GuideProgress,
  type NationIdentity,
  type NPCNation,
  type PhotoPostcard,
  type PlacedBuilding,
  type PrivateProtections,
  type ResourceBundle,
  type Season,
  type SovereigntyConfig,
  type TimeOfDay,
  type ToastNotice,
  type TravelSession,
  type TreatyType,
  type VisaApplication,
  type WeatherType,
} from '../types/game';

const INITIAL_AI_AGENTS: AIAgentState[] = [
  {
    role: 'agriculture',
    name: '禾光 AI',
    title: '農業自治系統',
    description: '自動巡檢溫室與稻田水氣，糧食產出 +25%。',
    enabled: true,
    bonusLabel: '糧食產出 +25%',
  },
  {
    role: 'construction',
    name: '筑木 AI',
    title: '建設與維護系統',
    description: '預鑄模組施工與自動修繕，新建建材消耗 -15%。',
    enabled: true,
    bonusLabel: '建造建材 -15%',
  },
  {
    role: 'admin',
    name: '衡政 AI',
    title: '行政與邊境法務',
    description: '自動核對電子護照、管理稅務與主權日誌，每日行政效率 +8 信用幣。',
    enabled: true,
    bonusLabel: '行政效率 +8 幣/日',
  },
  {
    role: 'research',
    name: '思源 AI',
    title: '科研與能源排程',
    description: '動態調度太陽能與微電網負載，電力與科研產出 +20%。',
    enabled: true,
    bonusLabel: '電力與科研 +20%',
  },
  {
    role: 'logistics',
    name: '流雲 AI',
    title: '國際物流與貿易',
    description: '自動媒合跨國公平貿易，降低進出口折損 12%。',
    enabled: false,
    bonusLabel: '貿易匯率優惠 12%',
  },
  {
    role: 'hospitality',
    name: '迎風 AI',
    title: '安心旅宿接待系統',
    description: '為訪客發放一次性獨立房門金鑰並維持私密分區，觀光收益 +25%。',
    enabled: false,
    bonusLabel: '觀光收益 +25%',
  },
];

const DEFAULT_IDENTITY: NationIdentity = {
  name: '晴森微國',
  motto: '不必征服世界，也能安住理想之地',
  language: '繁體中文 / 日語',
  currencyName: 'Aeq 信用幣',
  archetype: 'culture',
  passportId: 'AQ-2026-0705',
  foundedDay: 1,
  flag: {
    layout: 'horizontal',
    primaryColor: '#2B5B44',
    secondaryColor: '#F4F1EA',
    accentColor: '#C46A47',
    emblem: 'sun',
  },
};

const DEFAULT_SOVEREIGNTY: SovereigntyConfig = {
  borderPolicy: 'closed',
  protections: {
    noPrivateResidenceEntry: true,
    noPrivateDeviceUse: true,
    noUnauthorizedItemTake: true,
    noBuildingDestruction: true,
    instantRevokeEnabled: true,
  },
  visitorFee: 25,
  constitutionNote: '本國為 17,874 m² 永久主權領土。和平共存、尊重隱私、絕不干擾他國。',
};

const DEFAULT_RESOURCES: ResourceBundle = {
  food: 90,
  water: 95,
  energy: 110,
  materials: 140,
  credits: 480,
  research: 35,
};

const VISITOR_NAMES = [
  '林澄音',
  '佐藤悠真',
  'Mina Lindqvist',
  '陳映辰',
  '高橋朔也',
  'Clara Novak',
  '周沐風',
  'Hannah Berg',
];

const VISITOR_PURPOSES = [
  '預約參觀攝影美術館並靜心散步',
  '體驗獨立門禁溫泉旅宿與森林寫生',
  '洽談太陽能微電網與低碳建材合作',
  '尋找安靜的個人圖書館交流靈感',
  '進行三天兩夜的無干擾獨旅休養',
];

export interface EconomySummary {
  dailyNet: ResourceBundle;
  wellbeing: number;
  privacyScore: number;
  selfSufficiency: number;
  tourismAppeal: number;
  usedTiles: number;
  guestCapacity: number;
}

export function computeEconomy(
  buildings: PlacedBuilding[],
  aiAgents: AIAgentState[],
  season: Season,
  weather: WeatherType,
  sovereignty: SovereigntyConfig,
  npcNations: NPCNation[]
): EconomySummary {
  const net: ResourceBundle = {
    food: -3, // Citizen baseline daily need
    water: -3,
    energy: -2,
    materials: 1,
    credits: 6, // Sovereign baseline digital craft income
    research: 1,
  };

  const agentOn = (role: AIAgentRole) => aiAgents.some((a) => a.role === role && a.enabled);

  const solarMult = weather === 'clear' ? 1.2 : weather === 'heatwave' ? 1.3 : weather === 'rain' ? 0.75 : 0.9;
  const windMult = weather === 'breeze' ? 1.35 : weather === 'snow' ? 1.15 : 1.0;
  const waterMult = weather === 'rain' ? 1.35 : weather === 'heatwave' ? 0.8 : 1.0;
  const foodSeasonMult = season === 'autumn' ? 1.25 : season === 'winter' ? 0.8 : 1.0;

  let wellbeing = 42;
  let privacy = sovereignty.borderPolicy === 'closed' ? 92 : sovereignty.borderPolicy === 'allies' ? 84 : sovereignty.borderPolicy === 'visa' ? 76 : 64;
  let tourismAppeal = 0;
  let guestCapacity = 0;

  // Private protections boost privacy guarantee
  const enabledProtections = Object.values(sovereignty.protections).filter(Boolean).length;
  privacy += enabledProtections * 2;

  for (const placed of buildings) {
    const spec = BUILDINGS[placed.type];
    if (!spec) continue;

    wellbeing += spec.wellbeing * 0.45;
    privacy += spec.privacyImpact * 0.6;
    tourismAppeal += spec.tourismAppeal;
    if (spec.isGuestAccommodation) {
      guestCapacity += placed.type === 'onsen_ryokan' ? 3 : 2;
    }

    for (const [k, rawVal] of Object.entries(spec.dailyOutput)) {
      const key = k as keyof ResourceBundle;
      let val = rawVal ?? 0;
      if (key === 'food') {
        val *= foodSeasonMult * (agentOn('agriculture') ? 1.25 : 1);
      }
      if (key === 'energy') {
        if (placed.type === 'solar_array') val *= solarMult;
        if (placed.type === 'wind_turbine') val *= windMult;
        if (agentOn('research')) val *= 1.2;
      }
      if (key === 'water') {
        val *= waterMult;
      }
      if (key === 'research' && agentOn('research')) {
        val *= 1.2;
      }
      if (key === 'credits' && spec.category === 'tourism') {
        if (sovereignty.borderPolicy === 'closed') {
          val *= 0.1; // Closed border means almost no tourist check-ins
        } else if (sovereignty.borderPolicy === 'allies') {
          val *= 0.6;
        } else if (sovereignty.borderPolicy === 'visa') {
          val *= 0.9;
        } else {
          val *= 1.15;
        }
        if (agentOn('hospitality')) val *= 1.25;
        if (season === 'winter' && placed.type === 'onsen_ryokan') val *= 1.25;
      }
      net[key] += val;
    }

    for (const [k, rawVal] of Object.entries(spec.dailyUpkeep)) {
      const key = k as keyof ResourceBundle;
      net[key] -= rawVal ?? 0;
    }
  }

  if (agentOn('admin')) {
    net.credits += 8;
  }

  // Treaties provide cooperative bonuses without infringing sovereignty
  for (const npc of npcNations) {
    if (npc.treaties.includes('free_trade')) net.credits += 5;
    if (npc.treaties.includes('research_pact')) net.research += 3;
    if (npc.treaties.includes('federation')) {
      net.credits += 6;
      net.research += 3;
      wellbeing += 3;
    }
  }

  // Round to clean integers
  const dailyNet: ResourceBundle = {
    food: Math.round(net.food),
    water: Math.round(net.water),
    energy: Math.round(net.energy),
    materials: Math.round(net.materials),
    credits: Math.round(net.credits),
    research: Math.round(net.research),
  };

  // Self-sufficiency metric
  const positiveBasics =
    (dailyNet.food >= 0 ? 34 : Math.max(0, 34 + dailyNet.food * 4)) +
    (dailyNet.water >= 0 ? 33 : Math.max(0, 33 + dailyNet.water * 4)) +
    (dailyNet.energy >= 0 ? 33 : Math.max(0, 33 + dailyNet.energy * 3));

  return {
    dailyNet,
    wellbeing: Math.max(10, Math.min(100, Math.round(wellbeing))),
    privacyScore: Math.max(40, Math.min(100, Math.round(privacy))),
    selfSufficiency: Math.max(0, Math.min(100, Math.round(positiveBasics))),
    tourismAppeal: Math.round(tourismAppeal),
    usedTiles: buildings.length,
    guestCapacity,
  };
}

function getSeasonForDay(day: number): Season {
  const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
  const idx = Math.floor(((day - 1) % 60) / 15);
  return seasons[idx] ?? 'spring';
}

function rollWeather(season: Season): WeatherType {
  const r = Math.random();
  if (season === 'spring') return r < 0.55 ? 'clear' : r < 0.8 ? 'breeze' : 'rain';
  if (season === 'summer') return r < 0.45 ? 'clear' : r < 0.78 ? 'heatwave' : 'rain';
  if (season === 'autumn') return r < 0.5 ? 'breeze' : r < 0.82 ? 'clear' : 'rain';
  return r < 0.5 ? 'snow' : r < 0.8 ? 'clear' : 'breeze';
}

function findOpenTiles(buildings: PlacedBuilding[], preferNear?: { x: number; z: number }, count = 1) {
  const occupied = new Set(buildings.map((b) => `${b.x},${b.z}`));
  const candidates: { x: number; z: number; dist: number }[] = [];
  const cx = preferNear?.x ?? 8;
  const cz = preferNear?.z ?? 8;

  for (let x = 2; x <= GRID_SIZE - 3; x++) {
    for (let z = 2; z <= GRID_SIZE - 3; z++) {
      if (!occupied.has(`${x},${z}`)) {
        const dist = Math.hypot(x - cx, z - cz);
        candidates.push({ x, z, dist });
      }
    }
  }
  candidates.sort((a, b) => a.dist - b.dist);
  return candidates.slice(0, count);
}

interface GameStoreState {
  hasCompletedOnboarding: boolean;
  identity: NationIdentity;
  sovereignty: SovereigntyConfig;
  resources: ResourceBundle;
  buildings: PlacedBuilding[];
  day: number;
  season: Season;
  weather: WeatherType;
  simSpeed: 0 | 1 | 2;
  aiAgents: AIAgentState[];
  aiMessages: AIMessage[];
  visaApplications: VisaApplication[];
  activeVisitors: ActiveVisitor[];
  npcNations: NPCNation[];
  travelSession: TravelSession | null;
  photos: PhotoPostcard[];

  // Transient UI state (excluded from persist)
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  photoMode: boolean;
  buildTool: BuildTool;
  dockOpen: boolean;
  selectedBuildingType: BuildingType;
  placementRotation: 0 | 90 | 180 | 270;
  inspectedTile: { x: number; z: number } | null;
  lastBuiltId: string | null;
  activeModal: ActiveModal;
  guide: GuideProgress;
  toasts: ToastNotice[];

  // Actions
  completeOnboarding: (name: string, motto: string, flag: FlagConfig, preset: 'starter' | 'creator') => void;
  setCameraMode: (mode: CameraMode) => void;
  setTimeOfDay: (t: TimeOfDay) => void;
  setPhotoMode: (on: boolean) => void;
  setBuildTool: (tool: BuildTool) => void;
  setDockOpen: (open: boolean) => void;
  setSelectedBuildingType: (type: BuildingType) => void;
  rotatePlacement: () => void;
  setInspectedTile: (tile: { x: number; z: number } | null) => void;
  setActiveModal: (modal: ActiveModal) => void;
  setSimSpeed: (speed: 0 | 1 | 2) => void;
  dismissGuide: () => void;
  pushToast: (message: string, tone?: 'info' | 'success' | 'warn') => void;
  dismissToast: (id: string) => void;

  placeBuilding: (x: number, z: number, typeOverride?: BuildingType) => boolean;
  demolishBuilding: (x: number, z: number) => boolean;
  tickDay: () => void;

  updateIdentity: (partial: Partial<NationIdentity>) => void;
  updateFlag: (partial: Partial<FlagConfig>) => void;
  updateBorderPolicy: (policy: BorderPolicy) => void;
  toggleProtection: (key: keyof PrivateProtections) => void;
  updateConstitution: (note: string) => void;

  approveVisa: (id: string) => void;
  denyVisa: (id: string) => void;
  revokeVisitor: (id: string) => void;

  toggleAIAgent: (role: AIAgentRole) => void;
  sendAICommand: (text: string) => void;

  applyForVisa: (nationId: string) => void;
  toggleTreaty: (nationId: string, treaty: TreatyType) => void;
  executeTrade: (nationId: string, offerId: string) => void;
  startTravel: (nationId: string, nights: number) => void;
  returnHome: () => void;

  addPhoto: (postcard: Omit<PhotoPostcard, 'id'>) => void;
  deletePhoto: (id: string) => void;
  loadPreset: (preset: 'starter' | 'creator') => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStoreState>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      identity: DEFAULT_IDENTITY,
      sovereignty: DEFAULT_SOVEREIGNTY,
      resources: DEFAULT_RESOURCES,
      buildings: STARTER_HOMESTEAD_LAYOUT,
      day: 1,
      season: 'spring',
      weather: 'clear',
      simSpeed: 1,
      aiAgents: INITIAL_AI_AGENTS,
      aiMessages: [
        {
          id: 'welcome-ai',
          sender: 'assistant',
          text: '您好，國主！AEQUA 自治 AI 總控已就緒。這片 17,874 m²（5,407 坪）領土永久歸您所有。您可以直接下達自然語言指令，例如：「幫我規劃自給自足農場」、「設計簡約日式住宅」或「檢查能源收支」。',
          timestamp: 'Day 1',
        },
      ],
      visaApplications: [
        {
          id: 'visa-init-1',
          applicantName: '林澄音',
          fromNationId: 'kiri-mori',
          fromNationName: '霧森永久中立國',
          passportCode: 'AQ-KM-4082',
          purpose: '預約參觀庭園與交流建築美學（遵守隱私公約）',
          requestedDays: 3,
          staysAtHotel: true,
        },
      ],
      activeVisitors: [],
      npcNations: INITIAL_NPC_NATIONS,
      travelSession: null,
      photos: [],

      cameraMode: 'orbit',
      timeOfDay: 'golden',
      photoMode: false,
      buildTool: 'select',
      dockOpen: false,
      selectedBuildingType: 'japanese_house',
      placementRotation: 0,
      inspectedTile: null,
      lastBuiltId: null,
      activeModal: 'none',
      guide: {
        placedBuilding: false,
        visitedFirstPerson: false,
        checkedSovereignty: false,
        traveledAbroad: false,
        dismissed: false,
      },
      toasts: [],

      pushToast: (message, tone = 'info') => {
        const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, tone }] }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 3800);
      },

      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      dismissGuide: () => set((s) => ({ guide: { ...s.guide, dismissed: true } })),

      completeOnboarding: (name, motto, flag, preset) => {
        const cleanName = name.trim() || DEFAULT_IDENTITY.name;
        const cleanMotto = motto.trim() || DEFAULT_IDENTITY.motto;
        const serial = `AQ-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        set({
          hasCompletedOnboarding: true,
          identity: {
            ...DEFAULT_IDENTITY,
            name: cleanName,
            motto: cleanMotto,
            flag,
            passportId: serial,
          },
          buildings: preset === 'creator' ? CREATOR_SANCTUARY_LAYOUT : STARTER_HOMESTEAD_LAYOUT,
          resources: preset === 'creator'
            ? { food: 140, water: 140, energy: 160, materials: 180, credits: 650, research: 80 }
            : DEFAULT_RESOURCES,
          sovereignty:
            preset === 'creator'
              ? { ...DEFAULT_SOVEREIGNTY, borderPolicy: 'visa' }
              : DEFAULT_SOVEREIGNTY,
        });
        get().pushToast(`歡迎來到「${cleanName}」！拖曳可旋轉視角，或點擊下方「＋ 建造」開始規劃。`, 'success');
      },

      setCameraMode: (cameraMode) =>
        set((s) => ({
          cameraMode,
          photoMode: cameraMode === 'orbit' ? false : s.photoMode,
          dockOpen: cameraMode === 'first_person' ? false : s.dockOpen,
          buildTool: cameraMode === 'first_person' ? 'select' : s.buildTool,
          guide: cameraMode === 'first_person' ? { ...s.guide, visitedFirstPerson: true } : s.guide,
        })),
      setTimeOfDay: (timeOfDay) => set({ timeOfDay }),
      setPhotoMode: (photoMode) =>
        set((s) => ({
          photoMode,
          cameraMode: photoMode ? 'first_person' : s.cameraMode,
          guide: photoMode ? { ...s.guide, visitedFirstPerson: true } : s.guide,
        })),
      setBuildTool: (buildTool) =>
        set({
          buildTool,
          inspectedTile: null,
          dockOpen: buildTool === 'build' ? true : get().dockOpen,
        }),
      setDockOpen: (dockOpen) =>
        set((s) => ({
          dockOpen,
          buildTool: dockOpen ? 'build' : s.buildTool === 'build' ? 'select' : s.buildTool,
        })),
      setSelectedBuildingType: (selectedBuildingType) =>
        set({ selectedBuildingType, buildTool: 'build', dockOpen: true }),
      rotatePlacement: () =>
        set((s) => ({
          placementRotation: (((s.placementRotation + 90) % 360) as 0 | 90 | 180 | 270),
        })),
      setInspectedTile: (inspectedTile) => set({ inspectedTile }),
      setActiveModal: (activeModal) =>
        set((s) => ({
          activeModal,
          guide: activeModal === 'sovereignty' ? { ...s.guide, checkedSovereignty: true } : s.guide,
        })),
      setSimSpeed: (simSpeed) => set({ simSpeed }),

      placeBuilding: (x, z, typeOverride) => {
        const state = get();
        if (state.travelSession) {
          state.pushToast('目前正在造訪他國領土，無法在他國境內施工。', 'warn');
          return false;
        }
        if (x < 0 || z < 0 || x >= GRID_SIZE || z >= GRID_SIZE) return false;
        if (state.buildings.some((b) => b.x === x && b.z === z)) {
          state.pushToast('此地塊已有建築，請先選擇空地或切換拆除工具。', 'warn');
          return false;
        }

        const type = typeOverride ?? state.selectedBuildingType;
        const spec = BUILDINGS[type];
        const constructionDiscount = state.aiAgents.some(
          (a) => a.role === 'construction' && a.enabled
        )
          ? 0.85
          : 1;

        const matCost = Math.round((spec.cost.materials ?? 0) * constructionDiscount);
        const credCost = spec.cost.credits ?? 0;

        if (state.resources.materials < matCost || state.resources.credits < credCost) {
          state.pushToast(
            `資源不足：需要 ${matCost} 建材與 ${credCost} 信用幣。可透過貿易或等待每日產出。`,
            'warn'
          );
          return false;
        }

        const newBuilding: PlacedBuilding = {
          id: `b-${Date.now()}-${x}-${z}`,
          type,
          x,
          z,
          rotation: state.placementRotation,
          builtDay: state.day,
        };

        set((s) => ({
          buildings: [...s.buildings, newBuilding],
          lastBuiltId: newBuilding.id,
          guide: { ...s.guide, placedBuilding: true },
          resources: {
            ...s.resources,
            materials: s.resources.materials - matCost,
            credits: s.resources.credits - credCost,
          },
        }));
        return true;
      },

      demolishBuilding: (x, z) => {
        const state = get();
        if (state.travelSession) return false;
        const target = state.buildings.find((b) => b.x === x && b.z === z);
        if (!target) return false;
        const spec = BUILDINGS[target.type];
        const refundMat = Math.round((spec.cost.materials ?? 0) * 0.5);
        const refundCred = Math.round((spec.cost.credits ?? 0) * 0.4);
        set({
          buildings: state.buildings.filter((b) => b.id !== target.id),
          resources: {
            ...state.resources,
            materials: state.resources.materials + refundMat,
            credits: state.resources.credits + refundCred,
          },
          inspectedTile: null,
        });
        state.pushToast(`已拆除「${spec.name}」，回收 ${refundMat} 建材與 ${refundCred} 信用幣。`, 'info');
        return true;
      },

      tickDay: () => {
        const state = get();
        if (!state.hasCompletedOnboarding) return;
        const nextDay = state.day + 1;
        const nextSeason = getSeasonForDay(nextDay);
        const weatherChanged = nextDay % 3 === 0 || nextSeason !== state.season;
        const nextWeather = weatherChanged ? rollWeather(nextSeason) : state.weather;

        const econ = computeEconomy(
          state.buildings,
          state.aiAgents,
          nextSeason,
          nextWeather,
          state.sovereignty,
          state.npcNations
        );

        const nextResources: ResourceBundle = {
          food: Math.max(0, state.resources.food + econ.dailyNet.food),
          water: Math.max(0, state.resources.water + econ.dailyNet.water),
          energy: Math.max(0, state.resources.energy + econ.dailyNet.energy),
          materials: Math.max(0, state.resources.materials + econ.dailyNet.materials),
          credits: Math.max(0, state.resources.credits + econ.dailyNet.credits),
          research: Math.max(0, state.resources.research + econ.dailyNet.research),
        };

        // Update active visitors
        const updatedVisitors = state.activeVisitors
          .map((v) => ({ ...v, daysLeft: v.daysLeft - 1 }))
          .filter((v) => v.daysLeft > 0);

        // Maybe generate a visa request or direct guest if border is not closed
        let nextApps = [...state.visaApplications];
        if (
          state.sovereignty.borderPolicy !== 'closed' &&
          nextApps.length < 4 &&
          Math.random() < 0.34
        ) {
          const fromNpc = state.npcNations[Math.floor(Math.random() * state.npcNations.length)];
          const isAllyOk =
            state.sovereignty.borderPolicy !== 'allies' || fromNpc.treaties.includes('friendly');

          if (isAllyOk) {
            const name = VISITOR_NAMES[Math.floor(Math.random() * VISITOR_NAMES.length)];
            const purpose = VISITOR_PURPOSES[Math.floor(Math.random() * VISITOR_PURPOSES.length)];
            const passportCode = `AQ-${fromNpc.id.slice(0, 2).toUpperCase()}-${Math.floor(
              1000 + Math.random() * 8999
            )}`;
            const hasHotel = econ.guestCapacity > updatedVisitors.length;

            if (state.sovereignty.borderPolicy === 'open' && updatedVisitors.length < Math.max(2, econ.guestCapacity)) {
              updatedVisitors.push({
                id: `vis-${nextDay}-${Math.random().toString(36).slice(2, 6)}`,
                name,
                fromNationName: fromNpc.name,
                passportCode,
                purpose,
                daysLeft: 3,
                roomCode: hasHotel ? `RM-${Math.floor(101 + Math.random() * 20)}` : undefined,
                roomPrivateLocked: hasHotel,
              });
              nextResources.credits += state.sovereignty.visitorFee;
            } else {
              nextApps.push({
                id: `app-${nextDay}-${Math.random().toString(36).slice(2, 6)}`,
                applicantName: name,
                fromNationId: fromNpc.id,
                fromNationName: fromNpc.name,
                passportCode,
                purpose,
                requestedDays: 2 + Math.floor(Math.random() * 3),
                staysAtHotel: hasHotel,
              });
            }
          }
        }

        set({
          day: nextDay,
          season: nextSeason,
          weather: nextWeather,
          resources: nextResources,
          activeVisitors: updatedVisitors,
          visaApplications: nextApps,
        });
      },

      updateIdentity: (partial) =>
        set((s) => ({ identity: { ...s.identity, ...partial } })),

      updateFlag: (partial) =>
        set((s) => ({
          identity: { ...s.identity, flag: { ...s.identity.flag, ...partial } },
        })),

      updateBorderPolicy: (borderPolicy) => {
        const state = get();
        set({
          sovereignty: { ...state.sovereignty, borderPolicy },
          activeVisitors: borderPolicy === 'closed' ? [] : state.activeVisitors,
        });
        const labelMap: Record<BorderPolicy, string> = {
          closed: '完全封閉（僅限自己進入，已禮貌送離所有訪客）',
          allies: '友好國限定（僅已締結友好國旅人可申請）',
          visa: '簽證制度（所有入境須經您本人核准）',
          open: '開放國境（護照驗證後可自由參觀公共區域）',
        };
        state.pushToast(`國境政策已切換：${labelMap[borderPolicy]}`, 'success');
      },

      toggleProtection: (key) =>
        set((s) => ({
          sovereignty: {
            ...s.sovereignty,
            protections: {
              ...s.sovereignty.protections,
              [key]: !s.sovereignty.protections[key],
            },
          },
        })),

      updateConstitution: (constitutionNote) =>
        set((s) => ({ sovereignty: { ...s.sovereignty, constitutionNote } })),

      approveVisa: (id) => {
        const state = get();
        const app = state.visaApplications.find((a) => a.id === id);
        if (!app) return;
        const visitor: ActiveVisitor = {
          id: `vis-${Date.now()}`,
          name: app.applicantName,
          fromNationName: app.fromNationName,
          passportCode: app.passportCode,
          purpose: app.purpose,
          daysLeft: app.requestedDays,
          roomCode: app.staysAtHotel ? `RM-${Math.floor(101 + Math.random() * 30)}` : undefined,
          roomPrivateLocked: app.staysAtHotel,
        };
        set({
          visaApplications: state.visaApplications.filter((a) => a.id !== id),
          activeVisitors: [...state.activeVisitors, visitor],
          resources: {
            ...state.resources,
            credits: state.resources.credits + state.sovereignty.visitorFee,
          },
        });
        state.pushToast(
          `已核准 ${app.applicantName} 入境（收訖入境服務費 +${state.sovereignty.visitorFee} 幣）。${
            visitor.roomCode ? `已配發獨立門禁客房 ${visitor.roomCode}。` : ''
          }`,
          'success'
        );
      },

      denyVisa: (id) => {
        const state = get();
        const app = state.visaApplications.find((a) => a.id === id);
        set({ visaApplications: state.visaApplications.filter((a) => a.id !== id) });
        if (app) state.pushToast(`已婉拒 ${app.applicantName} 的入境申請。`, 'info');
      },

      revokeVisitor: (id) => {
        const state = get();
        const v = state.activeVisitors.find((item) => item.id === id);
        set({ activeVisitors: state.activeVisitors.filter((item) => item.id !== id) });
        if (v) {
          state.pushToast(`已立即撤銷 ${v.name} 的訪問權限並護送出境，領土保持安全。`, 'warn');
        }
      },

      toggleAIAgent: (role) =>
        set((s) => ({
          aiAgents: s.aiAgents.map((a) =>
            a.role === role ? { ...a, enabled: !a.enabled } : a
          ),
        })),

      sendAICommand: (rawText) => {
        const text = rawText.trim();
        if (!text) return;
        const state = get();
        const userMsg: AIMessage = {
          id: `u-${Date.now()}`,
          sender: 'user',
          text,
          timestamp: `Day ${state.day}`,
        };

        let reply = '';
        const lower = text.toLowerCase();

        if (lower.includes('農場') || lower.includes('自給') || lower.includes('farm')) {
          const spots = findOpenTiles(state.buildings, { x: 11, z: 9 }, 3);
          const built: string[] = [];
          const plan: BuildingType[] = ['auto_greenhouse', 'rice_terrace', 'water_purifier'];
          for (let i = 0; i < Math.min(spots.length, plan.length); i++) {
            const ok = get().placeBuilding(spots[i].x, spots[i].z, plan[i]);
            if (ok) built.push(BUILDINGS[plan[i]].name);
          }
          if (built.length > 0) {
            reply = `禾光 AI 與筑木 AI 已完成規劃並在東側空地建成：${built.join('、')}！現在您的糧食與水源循環更穩健了。`;
          } else {
            reply = `目前建材或信用幣不足以自動興建溫室農場套件（至少需 12 建材 / 40 幣），建議先透過世界貿易補充建材或等待 1–2 天產出。`;
          }
        } else if (lower.includes('日式') || lower.includes('住宅') || lower.includes('house')) {
          const spots = findOpenTiles(state.buildings, { x: 6, z: 8 }, 2);
          const built: string[] = [];
          if (spots[0] && get().placeBuilding(spots[0].x, spots[0].z, 'japanese_house')) {
            built.push('簡約日式住宅');
          }
          if (spots[1] && get().placeBuilding(spots[1].x, spots[1].z, 'zen_pond')) {
            built.push('日式庭園池塘');
          }
          reply =
            built.length > 0
              ? `筑木 AI 已為您選址並建造：${built.join('＋')}，並自動套用「禁止訪客進入私人住宅」保護規則。`
              : `目前建材或信用幣不足（簡約日式住宅需約 21 建材與 80 幣），請稍後再下達建造指令。`;
        } else if (lower.includes('能源') || lower.includes('電') || lower.includes('energy')) {
          const econ = computeEconomy(
            state.buildings,
            state.aiAgents,
            state.season,
            state.weather,
            state.sovereignty,
            state.npcNations
          );
          if (econ.dailyNet.energy < 6) {
            const spot = findOpenTiles(state.buildings, { x: 12, z: 5 }, 1)[0];
            if (spot && get().placeBuilding(spot.x, spot.z, 'solar_array')) {
              reply = `思源 AI 偵測到每日電力淨餘裕偏低（原本 ${econ.dailyNet.energy >= 0 ? '+' : ''}${econ.dailyNet.energy}/日），已自動增設「太陽能光電陣列」並重新平衡微電網。`;
            } else {
              reply = `目前每日電力淨變化為 ${econ.dailyNet.energy}/日。建議興建太陽能光電陣列或向「新光微電網共和國」採購儲能電力。`;
            }
          } else {
            reply = `思源 AI 能源診斷完成：目前電力收支健康（+${econ.dailyNet.energy}/日），微電網穩定度優良，且四季波動皆在安全備轉容量內。`;
          }
        } else if (lower.includes('交易') || lower.includes('太陽能') || lower.includes('貿易') || lower.includes('trade')) {
          reply = `流雲 AI 掃描全球主權網路完畢：\n1. 「新光微電網共和國」目前開放國境，提供太陽能儲能組 (+40 電 / 60 幣) 與 AI 授權。\n2. 「北風工坊自由邦」與您簽有自由貿易協定，可批發預鑄建材 (+45 建材 / 68 幣)。\n請點選上方「世界與旅遊」即可直接交易。`;
        } else if (lower.includes('旅遊') || lower.includes('行程') || lower.includes('travel')) {
          reply = `迎風 AI 為您規劃「七天安心主權獨旅行程」：\n• Day 1–2：白沙溫泉島國（安全評分 100，獨立電子鎖秘湯）\n• Day 3–4：霧森永久中立國（靜音原始林步道與木屋閱讀）\n• Day 5–7：星海美術館邦（預約制攝影展廳與原聲音樂廳）\n所有行程皆具獨立客房金鑰保障，且可一鍵立即返回「${state.identity.name}」。`;
        } else if (lower.includes('森林') || lower.includes('樹') || lower.includes('forest')) {
          const spots = findOpenTiles(state.buildings, { x: 3, z: 5 }, 3);
          let count = 0;
          for (const s of spots) {
            if (get().placeBuilding(s.x, s.z, 'sakura_forest')) count++;
          }
          reply =
            count > 0
              ? `禾光 AI 已在領土邊界栽植了 ${count} 區四季森林保護區，大幅提升隱私隔音與生態幸福度！`
              : `目前資金不足或無適合空地栽植森林。`;
        } else {
          const econ = computeEconomy(
            state.buildings,
            state.aiAgents,
            state.season,
            state.weather,
            state.sovereignty,
            state.npcNations
          );
          reply = `衡政 AI 國家簡報（Day ${state.day}）：\n• 已開發地塊：${econ.usedTiles} / 256（尚餘 ${Math.round(
            ((256 - econ.usedTiles) / 256) * 17874
          ).toLocaleString()} m² 可規劃）\n• 每日淨產出：糧 ${econ.dailyNet.food} / 水 ${econ.dailyNet.water} / 電 ${econ.dailyNet.energy} / 幣 ${econ.dailyNet.credits}\n• 生活滿意度 ${econ.wellbeing}% ｜ 主權隱私度 ${econ.privacyScore}%\n您可以說「規劃自給農場」、「建日式住宅」、「平衡能源」或「安排七天旅遊行程」。`;
        }

        const aiMsg: AIMessage = {
          id: `a-${Date.now() + 1}`,
          sender: 'assistant',
          text: reply,
          timestamp: `Day ${get().day}`,
        };

        set((s) => ({ aiMessages: [...s.aiMessages.slice(-24), userMsg, aiMsg] }));
      },

      applyForVisa: (nationId) => {
        const state = get();
        const npc = state.npcNations.find((n) => n.id === nationId);
        if (!npc) return;
        set({
          npcNations: state.npcNations.map((n) =>
            n.id === nationId ? { ...n, visaApproved: true } : n
          ),
        });
        state.pushToast(
          `您的電子護照 ${state.identity.passportId} 已通過「${npc.name}」入境審查！`,
          'success'
        );
      },

      toggleTreaty: (nationId, treaty) => {
        const state = get();
        const npc = state.npcNations.find((n) => n.id === nationId);
        if (!npc) return;
        const has = npc.treaties.includes(treaty);
        const nextTreaties = has
          ? npc.treaties.filter((t) => t !== treaty)
          : [...npc.treaties, treaty];

        set({
          npcNations: state.npcNations.map((n) =>
            n.id === nationId
              ? {
                  ...n,
                  treaties: nextTreaties,
                  visaApproved: treaty === 'visa_free' && !has ? true : n.visaApproved,
                }
              : n
          ),
        });

        const names: Record<TreatyType, string> = {
          friendly: '友好國協定',
          visa_free: '互免簽證協定',
          free_trade: '自由貿易協定',
          research_pact: '國際研究合作組織',
          federation: '自願主權聯邦（保留領土與隨時退出權）',
        };
        state.pushToast(
          has
            ? `已和平退出與「${npc.name}」的${names[treaty]}，領土主權完全不受影響。`
            : `已與「${npc.name}」締結${names[treaty]}！`,
          has ? 'info' : 'success'
        );
      },

      executeTrade: (nationId, offerId) => {
        const state = get();
        const npc = state.npcNations.find((n) => n.id === nationId);
        const offer = npc?.tradeOffers.find((o) => o.id === offerId);
        if (!npc || !offer) return;

        const logisticsOn = state.aiAgents.some((a) => a.role === 'logistics' && a.enabled);
        const freeTrade = npc.treaties.includes('free_trade');
        const discount = (logisticsOn ? 0.88 : 1) * (freeTrade ? 0.9 : 1);

        if (offer.direction === 'buy') {
          const finalPrice = Math.max(1, Math.round(offer.priceCredits * discount));
          if (state.resources.credits < finalPrice) {
            state.pushToast(`信用幣不足（需 ${finalPrice} 幣）。`, 'warn');
            return;
          }
          set({
            resources: {
              ...state.resources,
              credits: state.resources.credits - finalPrice,
              [offer.resource]: state.resources[offer.resource] + offer.amount,
            },
          });
          state.pushToast(`已向「${npc.name}」完成採購（-${finalPrice} 幣）。`, 'success');
        } else {
          if (state.resources[offer.resource] < offer.amount) {
            state.pushToast(`庫存不足，無法出口此批物資。`, 'warn');
            return;
          }
          const bonus = logisticsOn || freeTrade ? 1.12 : 1;
          const earned = Math.round(offer.priceCredits * bonus);
          set({
            resources: {
              ...state.resources,
              [offer.resource]: state.resources[offer.resource] - offer.amount,
              credits: state.resources.credits + earned,
            },
          });
          state.pushToast(`已向「${npc.name}」出口物資，入帳 +${earned} 信用幣！`, 'success');
        }
      },

      startTravel: (nationId, nights) => {
        const state = get();
        const npc = state.npcNations.find((n) => n.id === nationId);
        if (!npc) return;
        if (!npc.visaApproved && npc.borderPolicy !== 'open') {
          state.pushToast(`請先使用護照申請「${npc.name}」的入境許可。`, 'warn');
          return;
        }
        const totalCost = npc.hotelNightCost * nights;
        if (state.resources.credits < totalCost) {
          state.pushToast(`旅費不足（${nights} 晚需 ${totalCost} 信用幣）。`, 'warn');
          return;
        }

        const roomCode = `KEY-${npc.id.slice(0, 2).toUpperCase()}-${Math.floor(200 + Math.random() * 799)}`;
        set((s) => ({
          resources: { ...s.resources, credits: s.resources.credits - totalCost },
          travelSession: {
            nationId,
            roomCode,
            checkedInDay: s.day,
            nightsBooked: nights,
            privateLockActive: true,
          },
          activeModal: 'none',
          cameraMode: 'first_person',
          dockOpen: false,
          buildTool: 'select',
          inspectedTile: null,
          guide: { ...s.guide, traveledAbroad: true, visitedFirstPerson: true },
        }));
        state.pushToast(
          `已抵達「${npc.name}」！您的專屬獨立門鎖房號 ${roomCode} 已啟用，享受安心漫步與攝影吧。`,
          'success'
        );
      },

      returnHome: () => {
        const state = get();
        if (!state.travelSession) return;
        set({
          travelSession: null,
          cameraMode: 'orbit',
          photoMode: false,
        });
        state.pushToast(`已平安返回母國「${state.identity.name}」，17,874 m² 領土完好無損。`, 'success');
      },

      addPhoto: (postcard) => {
        const id = `ph-${Date.now()}`;
        set((s) => ({
          photos: [{ ...postcard, id }, ...s.photos].slice(0, 12),
        }));
        get().pushToast(`攝影明信片已收藏至「國家護照相簿」！`, 'success');
      },

      deletePhoto: (id) =>
        set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),

      loadPreset: (preset) => {
        set({
          buildings: preset === 'creator' ? CREATOR_SANCTUARY_LAYOUT : STARTER_HOMESTEAD_LAYOUT,
          travelSession: null,
          inspectedTile: null,
        });
        get().pushToast(
          preset === 'creator'
            ? '已載入「理想創作國（第 13 節示範）」完整領土配置！'
            : '已重置為「開國初始領土」配置。',
          'success'
        );
      },

      resetGame: () => {
        set({
          hasCompletedOnboarding: false,
          identity: DEFAULT_IDENTITY,
          sovereignty: DEFAULT_SOVEREIGNTY,
          resources: DEFAULT_RESOURCES,
          buildings: STARTER_HOMESTEAD_LAYOUT,
          day: 1,
          season: 'spring',
          weather: 'clear',
          simSpeed: 1,
          aiAgents: INITIAL_AI_AGENTS,
          visaApplications: [],
          activeVisitors: [],
          npcNations: INITIAL_NPC_NATIONS,
          travelSession: null,
          photos: [],
          cameraMode: 'orbit',
          photoMode: false,
          activeModal: 'none',
        });
      },
    }),
    {
      name: 'aequa-save-v1',
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        identity: state.identity,
        sovereignty: state.sovereignty,
        resources: state.resources,
        buildings: state.buildings,
        day: state.day,
        season: state.season,
        weather: state.weather,
        aiAgents: state.aiAgents,
        aiMessages: state.aiMessages,
        visaApplications: state.visaApplications,
        activeVisitors: state.activeVisitors,
        npcNations: state.npcNations,
        travelSession: state.travelSession,
        photos: state.photos,
      }),
    }
  )
);
