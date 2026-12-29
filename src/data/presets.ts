import type { PlacedBuilding } from '../types/game';

function makeBuilding(
  type: PlacedBuilding['type'],
  x: number,
  z: number,
  rotation: 0 | 90 | 180 | 270 = 0
): PlacedBuilding {
  return {
    id: `init-${type}-${x}-${z}`,
    type,
    x,
    z,
    rotation,
    builtDay: 1,
  };
}

/**
 * 乾淨開國初始領土：保留超過 85% 空白土地，方便玩家從零自由規劃 17,874 m²
 */
export const STARTER_HOMESTEAD_LAYOUT: PlacedBuilding[] = [
  makeBuilding('border_gate', 8, 14, 0),
  makeBuilding('stone_path', 8, 13, 0),
  makeBuilding('stone_path', 8, 12, 0),
  makeBuilding('stone_path', 8, 11, 0),
  makeBuilding('stone_path', 8, 10, 0),
  makeBuilding('stone_path', 7, 10, 0),
  makeBuilding('japanese_house', 6, 9, 90),
  makeBuilding('zen_pond', 7, 9, 0),
  makeBuilding('auto_greenhouse', 10, 10, 0),
  makeBuilding('solar_array', 11, 12, 0),
  makeBuilding('water_purifier', 12, 11, 0),
  makeBuilding('sakura_forest', 3, 4, 0),
  makeBuilding('sakura_forest', 4, 4, 90),
  makeBuilding('sakura_forest', 3, 5, 180),
  makeBuilding('sakura_forest', 5, 3, 270),
  makeBuilding('sakura_forest', 12, 3, 0),
  makeBuilding('sakura_forest', 13, 4, 90),
  makeBuilding('sakura_forest', 2, 11, 180),
];

/**
 * 構思第 13 節「理想創作國」完整示範領土
 */
export const CREATOR_SANCTUARY_LAYOUT: PlacedBuilding[] = [
  // Border & main avenue
  makeBuilding('border_gate', 8, 15, 0),
  makeBuilding('stone_path', 8, 14, 0),
  makeBuilding('stone_path', 8, 13, 0),
  makeBuilding('stone_path', 8, 12, 0),
  makeBuilding('stone_path', 8, 11, 0),
  makeBuilding('stone_path', 8, 10, 0),
  makeBuilding('stone_path', 8, 9, 0),
  makeBuilding('stone_path', 7, 9, 0),
  makeBuilding('stone_path', 6, 9, 0),
  makeBuilding('stone_path', 9, 11, 0),
  makeBuilding('stone_path', 10, 11, 0),
  makeBuilding('stone_path', 7, 12, 0),
  makeBuilding('stone_path', 6, 12, 0),

  // Private Residence & Sanctuary (Northwest)
  makeBuilding('japanese_house', 5, 8, 90),
  makeBuilding('zen_pond', 6, 8, 0),
  makeBuilding('personal_library', 4, 8, 90),
  makeBuilding('music_workshop', 5, 10, 0),

  // Creative & Tech Hub (Central/West)
  makeBuilding('ai_lab', 5, 12, 90),
  makeBuilding('design_studio', 6, 11, 0),
  makeBuilding('photo_gallery', 9, 12, 270),

  // Safe Boutique Hospitality near Border (Southeast)
  makeBuilding('onsen_ryokan', 11, 13, 270),
  makeBuilding('boutique_stay', 10, 13, 0),

  // Automated Self-Sufficient Farm (East)
  makeBuilding('auto_greenhouse', 11, 9, 0),
  makeBuilding('auto_greenhouse', 12, 9, 0),
  makeBuilding('rice_terrace', 11, 8, 0),
  makeBuilding('rice_terrace', 12, 8, 0),

  // Independent Clean Energy & Water (Northeast)
  makeBuilding('solar_array', 12, 5, 0),
  makeBuilding('solar_array', 13, 5, 0),
  makeBuilding('wind_turbine', 13, 4, 0),
  makeBuilding('water_purifier', 11, 6, 0),
  makeBuilding('water_purifier', 11, 5, 0),
  makeBuilding('battery_hub', 12, 6, 0),

  // Lush Forest Walking Zone (North & West perimeter)
  makeBuilding('sakura_forest', 2, 3, 0),
  makeBuilding('sakura_forest', 3, 3, 90),
  makeBuilding('sakura_forest', 4, 3, 180),
  makeBuilding('sakura_forest', 5, 3, 270),
  makeBuilding('sakura_forest', 6, 3, 0),
  makeBuilding('sakura_forest', 3, 4, 90),
  makeBuilding('sakura_forest', 4, 4, 0),
  makeBuilding('sakura_forest', 7, 4, 180),
  makeBuilding('sakura_forest', 8, 4, 90),
  makeBuilding('sakura_forest', 2, 6, 0),
  makeBuilding('sakura_forest', 3, 6, 270),
  makeBuilding('sakura_forest', 2, 9, 90),
  makeBuilding('sakura_forest', 2, 10, 0),
  makeBuilding('sakura_forest', 9, 5, 180),
  makeBuilding('sakura_forest', 10, 4, 90),
];
