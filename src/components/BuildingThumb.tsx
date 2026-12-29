import React from 'react';
import type { BuildingType } from '../types/game';

interface BuildingThumbProps {
  type: BuildingType;
  size?: number;
}

/**
 * Handcrafted miniature isometric architectural SVG illustrations
 * so every building card feels like a collectible tabletop piece.
 */
export const BuildingThumb: React.FC<BuildingThumbProps> = ({ type, size = 44 }) => {
  const renderArt = () => {
    switch (type) {
      case 'japanese_house':
        return (
          <>
            <polygon points="32,46 54,35 32,24 10,35" fill="#D8C3A3" />
            <polygon points="18,34 32,41 32,29 18,22" fill="#F5EFE4" />
            <polygon points="32,41 46,34 46,22 32,29" fill="#E8DFCE" />
            <rect x="22" y="29" width="7" height="7" fill="#FFD88A" rx="1" />
            <polygon points="32,12 52,24 32,33 12,24" fill="#3B4D52" />
            <line x1="20" y1="18" x2="44" y2="18" stroke="#6E4E37" strokeWidth="2" />
          </>
        );
      case 'glass_villa':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#D5D3C9" />
            <polygon points="35,43 50,36 42,32 27,39" fill="#6BB6C8" />
            <polygon points="16,35 32,42 32,27 16,20" fill="#EAE6DC" />
            <polygon points="32,42 44,36 44,24 32,30" fill="#9BD0E0" />
            <polygon points="22,22 48,22 48,14 22,14" fill="#F6F3EC" stroke="#3C484C" strokeWidth="1" />
            <rect x="25" y="16" width="19" height="4" fill="#FFD98B" />
          </>
        );
      case 'forest_cabin':
        return (
          <>
            <polygon points="32,47 52,37 32,27 12,37" fill="#8FB375" />
            <polygon points="32,12 48,37 16,37" fill="#8C5D3F" />
            <polygon points="32,12 42,37 22,37" fill="#A97452" />
            <rect x="28" y="27" width="8" height="9" fill="#FFD88A" rx="1" />
            <circle cx="15" cy="28" r="6" fill="#467C54" />
          </>
        );
      case 'auto_greenhouse':
        return (
          <>
            <polygon points="32,47 54,36 32,25 10,36" fill="#D5D3C9" />
            <path d="M16,35 C16,18 48,18 48,35 Z" fill="#B9E3DF" fillOpacity="0.82" stroke="#3D635B" strokeWidth="1.6" />
            <ellipse cx="32" cy="35" rx="13" ry="5" fill="#69A553" />
            <path d="M24,35 C24,21 40,21 40,35" fill="none" stroke="#3D635B" strokeWidth="1.2" />
          </>
        );
      case 'rice_terrace':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#77A353" />
            <polygon points="32,41 50,32 32,23 14,32" fill="#8BB860" />
            <polygon points="32,34 46,27 32,20 18,27" fill="#68B2C2" />
            <polygon points="32,28 42,23 32,18 22,23" fill="#A1CB6F" />
          </>
        );
      case 'sakura_forest':
        return (
          <>
            <polygon points="32,48 52,38 32,28 12,38" fill="#8AB273" />
            <rect x="24" y="29" width="3" height="10" fill="#6E4E37" />
            <rect x="38" y="31" width="3" height="9" fill="#6E4E37" />
            <circle cx="25" cy="24" r="9" fill="#F0B1C2" />
            <circle cx="39" cy="27" r="8" fill="#5D9465" />
            <circle cx="32" cy="20" r="7" fill="#F6C8D4" />
          </>
        );
      case 'zen_pond':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#DCD6C6" />
            <ellipse cx="32" cy="37" rx="15" ry="7.5" fill="#63AFC0" />
            <path d="M20,37 Q32,29 44,37" fill="none" stroke="#C46642" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="20" cy="26" r="5" fill="#5D9465" />
          </>
        );
      case 'stone_path':
        return (
          <>
            <polygon points="32,46 54,35 32,24 10,35" fill="#8CA676" />
            <ellipse cx="26" cy="34" rx="6" ry="3.5" fill="#E3DEC8" />
            <ellipse cx="38" cy="37" rx="6" ry="3.5" fill="#D6D1BC" />
            <ellipse cx="33" cy="29" rx="5" ry="3" fill="#E3DEC8" />
          </>
        );
      case 'solar_array':
        return (
          <>
            <polygon points="32,47 54,36 32,25 10,36" fill="#D2D0C7" />
            <polygon points="16,32 38,22 48,28 26,38" fill="#1D4463" stroke="#9BD3EC" strokeWidth="1.2" />
            <line x1="27" y1="27" x2="37" y2="33" stroke="#9BD3EC" strokeWidth="1" />
            <line x1="22" y1="35" x2="43" y2="25" stroke="#9BD3EC" strokeWidth="1" />
          </>
        );
      case 'wind_turbine':
        return (
          <>
            <ellipse cx="32" cy="46" rx="12" ry="5" fill="#D2D0C7" />
            <line x1="32" y1="45" x2="32" y2="22" stroke="#EEF2F0" strokeWidth="3" strokeLinecap="round" />
            <line x1="32" y1="22" x2="32" y2="10" stroke="#F8FAF9" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="32" y1="22" x2="43" y2="28" stroke="#F8FAF9" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="32" y1="22" x2="21" y2="28" stroke="#F8FAF9" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="32" cy="22" r="2.6" fill="#2B5B44" />
          </>
        );
      case 'water_purifier':
        return (
          <>
            <polygon points="32,47 52,37 32,27 12,37" fill="#D2D0C7" />
            <rect x="20" y="18" width="14" height="20" rx="5" fill="#EDF3F5" stroke="#4D8BA3" strokeWidth="1.4" />
            <ellipse cx="27" cy="18" rx="7" ry="3" fill="#4D8BA3" />
            <rect x="36" y="30" width="10" height="8" rx="2" fill="#67B5C7" />
          </>
        );
      case 'battery_hub':
        return (
          <>
            <polygon points="32,47 52,37 32,27 12,37" fill="#D2D0C7" />
            <rect x="17" y="21" width="9" height="17" rx="2" fill="#324B57" />
            <rect x="28" y="21" width="9" height="17" rx="2" fill="#324B57" />
            <rect x="39" y="21" width="9" height="17" rx="2" fill="#324B57" />
            <rect x="19" y="24" width="5" height="2.5" fill="#6AE099" />
            <rect x="30" y="24" width="5" height="2.5" fill="#6AE099" />
            <rect x="41" y="24" width="5" height="2.5" fill="#6AE099" />
          </>
        );
      case 'border_gate':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#D8D2C3" />
            <rect x="19" y="21" width="4" height="19" fill="#213A30" />
            <rect x="39" y="21" width="4" height="19" fill="#213A30" />
            <rect x="15" y="18" width="32" height="4.5" rx="1" fill="#1C3027" />
            <line x1="47" y1="11" x2="47" y2="38" stroke="#9AA39E" strokeWidth="1.8" />
            <rect x="47" y="12" width="10" height="7" fill="#C46A47" rx="1" />
          </>
        );
      case 'ai_lab':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#D2D0C7" />
            <rect x="18" y="21" width="28" height="17" rx="3" fill="#F2F4F7" stroke="#4F5A6E" strokeWidth="1.2" />
            <rect x="20" y="25" width="24" height="7" fill="#82CBE0" />
            <path d="M36,19 Q41,11 46,16" fill="none" stroke="#4F5A6E" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="40" y1="21" x2="40" y2="15" stroke="#4F5A6E" strokeWidth="1.6" />
          </>
        );
      case 'design_studio':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#D6D3C9" />
            <polygon points="18,38 46,38 46,20 18,24" fill="#F6F2E9" stroke="#535A6E" strokeWidth="1.2" />
            <rect x="22" y="26" width="20" height="9" fill="#FFD98C" rx="1" />
            <line x1="16" y1="24" x2="48" y2="19" stroke="#3A474F" strokeWidth="3.2" strokeLinecap="round" />
          </>
        );
      case 'photo_gallery':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#DDD8CB" />
            <rect x="16" y="21" width="24" height="17" fill="#D8D7D0" stroke="#7E7D77" strokeWidth="1.1" />
            <rect x="20" y="26" width="12" height="8" fill="#FFD98C" />
            <circle cx="44" cy="33" r="4.5" fill="none" stroke="#C46642" strokeWidth="2.4" />
          </>
        );
      case 'music_workshop':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#C49A6E" />
            <path d="M18,37 L18,26 C18,17 46,17 46,26 L46,37 Z" fill="#8C5D3F" />
            <rect x="23" y="27" width="18" height="8" rx="1" fill="#FFD88A" />
          </>
        );
      case 'personal_library':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#DCD6C6" />
            <rect x="18" y="22" width="28" height="17" fill="#5D4B3E" />
            <rect x="21" y="25" width="5" height="11" fill="#FFD88A" />
            <rect x="29.5" y="25" width="5" height="11" fill="#FFD88A" />
            <rect x="38" y="25" width="5" height="11" fill="#FFD88A" />
            <polygon points="15,22 32,13 49,22" fill="#3B4D52" />
          </>
        );
      case 'onsen_ryokan':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#C49A6E" />
            <rect x="18" y="22" width="28" height="13" fill="#F5EFE4" />
            <polygon points="15,22 32,12 49,22" fill="#37484D" />
            <rect x="23" y="26" width="18" height="6" fill="#FFD88A" />
            <ellipse cx="32" cy="40" rx="12" ry="4.5" fill="#6CC6D2" />
            <path d="M28,37 Q27,33 29,31 M35,37 Q34,33 36,31" stroke="#FFFFFF" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </>
        );
      case 'boutique_stay':
        return (
          <>
            <polygon points="32,48 54,37 32,26 10,37" fill="#DCD6C6" />
            <rect x="18" y="23" width="28" height="16" fill="#F7F3EA" />
            <polygon points="15,23 32,14 49,23" fill="#C46642" />
            <rect x="22" y="27" width="8" height="9" fill="#FFD88A" rx="1" />
            <rect x="34" y="27" width="8" height="9" fill="#FFD88A" rx="1" />
            <circle cx="32" cy="20" r="2.2" fill="#6AE099" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 64 54"
      width={size}
      height={Math.round(size * 0.84)}
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {renderArt()}
    </svg>
  );
};
