import React, { useMemo } from 'react';
import {
  Bot,
  Camera,
  Coins,
  Droplets,
  Globe,
  Moon,
  Package,
  Pause,
  Play,
  ShieldCheck,
  Sun,
  Sunset,
  Wheat,
  Zap,
} from 'lucide-react';
import { computeEconomy, useGameStore } from '../store/useGameStore';
import type { Season } from '../types/game';
import { FlagRenderer } from './FlagRenderer';

const SEASON_LABELS: Record<Season, string> = {
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
};

function fmtSigned(v: number) {
  return v > 0 ? `+${v}` : `${v}`;
}

export const TopBar: React.FC = () => {
  const hasCompletedOnboarding = useGameStore((s) => s.hasCompletedOnboarding);
  const identity = useGameStore((s) => s.identity);
  const resources = useGameStore((s) => s.resources);
  const buildings = useGameStore((s) => s.buildings);
  const aiAgents = useGameStore((s) => s.aiAgents);
  const season = useGameStore((s) => s.season);
  const weather = useGameStore((s) => s.weather);
  const day = useGameStore((s) => s.day);
  const simSpeed = useGameStore((s) => s.simSpeed);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const sovereignty = useGameStore((s) => s.sovereignty);
  const npcNations = useGameStore((s) => s.npcNations);
  const visaApplications = useGameStore((s) => s.visaApplications);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const activeModal = useGameStore((s) => s.activeModal);
  const photoMode = useGameStore((s) => s.photoMode);

  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const setCameraMode = useGameStore((s) => s.setCameraMode);
  const setSimSpeed = useGameStore((s) => s.setSimSpeed);
  const setTimeOfDay = useGameStore((s) => s.setTimeOfDay);

  const econ = useMemo(
    () => computeEconomy(buildings, aiAgents, season, weather, sovereignty, npcNations),
    [buildings, aiAgents, season, weather, sovereignty, npcNations]
  );

  if (!hasCompletedOnboarding || photoMode) return null;

  return (
    <header className="top-hud">
      {/* Left: Nation Crest & Essential Resources */}
      <div className="hud-cluster">
        <button
          id="btn-open-nation-panel"
          className="glass-pill nation-pill"
          onClick={() => setActiveModal('nation')}
          title="開啟國家護照、國旗設計與 17,874 m² 土地配比"
        >
          <FlagRenderer flag={identity.flag} width={34} height={23} />
          <div>
            <div className="nation-name">{identity.name}</div>
            <div className="nation-area">17,874 m² · 滿意 {econ.wellbeing}%</div>
          </div>
        </button>

        <div className="glass-pill resource-pill" aria-label="國家資源">
          <div className="res-item" title={`糧食（每日 ${fmtSigned(econ.dailyNet.food)}）`}>
            <Wheat size={14} color="#6d9646" />
            <span>{resources.food}</span>
          </div>
          <div className="res-item" title={`水源（每日 ${fmtSigned(econ.dailyNet.water)}）`}>
            <Droplets size={14} color="#4588a3" />
            <span>{resources.water}</span>
          </div>
          <div className="res-item" title={`電力（每日 ${fmtSigned(econ.dailyNet.energy)}）`}>
            <Zap size={14} color="#c28527" />
            <span>{resources.energy}</span>
          </div>
          <div className="res-item" title={`建材（每日 ${fmtSigned(econ.dailyNet.materials)}）`}>
            <Package size={14} color="#8c694a" />
            <span>{resources.materials}</span>
          </div>
          <div className="res-item" title={`信用幣（每日 ${fmtSigned(econ.dailyNet.credits)}）`}>
            <Coins size={14} color="#b88224" />
            <span>{resources.credits}</span>
            <span className={`res-delta ${econ.dailyNet.credits >= 0 ? 'res-pos' : 'res-neg'}`}>
              {fmtSigned(econ.dailyNet.credits)}
            </span>
          </div>
        </div>
      </div>

      {/* Center: Season + Lighting Mood Switcher */}
      <div className="hud-cluster">
        <div className="glass-pill mood-pill">
          <span className="mood-date">
            {SEASON_LABELS[season]} · 第 {day} 日
          </span>
          <button
            className={`mini-icon-btn ${timeOfDay === 'morning' ? 'active' : ''}`}
            onClick={() => setTimeOfDay('morning')}
            title="晨曦晴空"
          >
            <Sun size={14} />
          </button>
          <button
            className={`mini-icon-btn ${timeOfDay === 'golden' ? 'active' : ''}`}
            onClick={() => setTimeOfDay('golden')}
            title="暖陽金光"
          >
            <Sunset size={14} />
          </button>
          <button
            id="btn-mood-dusk"
            className={`mini-icon-btn ${timeOfDay === 'dusk' ? 'active' : ''}`}
            onClick={() => setTimeOfDay('dusk')}
            title="暮色點燈"
          >
            <Moon size={14} />
          </button>
          <button
            className="mini-icon-btn"
            onClick={() => setSimSpeed(simSpeed === 0 ? 1 : 0)}
            title={simSpeed === 0 ? '繼續時間流動' : '暫停時間流動'}
          >
            {simSpeed === 0 ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </div>
      </div>

      {/* Right: 4 Crystal-Clear Core Destinations */}
      <nav className="hud-cluster" aria-label="核心功能">
        <div className="glass-pill action-rail">
          <button
            id="btn-open-sovereignty"
            className={`nav-action-btn ${activeModal === 'sovereignty' ? 'active' : ''}`}
            onClick={() => setActiveModal(activeModal === 'sovereignty' ? 'none' : 'sovereignty')}
          >
            <ShieldCheck size={15} />
            <span className="lbl">主權安全</span>
            {visaApplications.length > 0 && (
              <span className="badge-dot">{visaApplications.length}</span>
            )}
          </button>

          <button
            id="btn-open-ai"
            className={`nav-action-btn ${activeModal === 'ai' ? 'active' : ''}`}
            onClick={() => setActiveModal(activeModal === 'ai' ? 'none' : 'ai')}
          >
            <Bot size={15} />
            <span className="lbl">AI 助手</span>
          </button>

          <button
            id="btn-open-world"
            className={`nav-action-btn ${activeModal === 'world' ? 'active' : ''}`}
            onClick={() => setActiveModal(activeModal === 'world' ? 'none' : 'world')}
          >
            <Globe size={15} />
            <span className="lbl">世界旅遊</span>
          </button>

          <button
            id="btn-mode-fp"
            className={`nav-action-btn ${cameraMode === 'first_person' ? 'highlight' : ''}`}
            onClick={() => {
              setActiveModal('none');
              setCameraMode(cameraMode === 'first_person' ? 'orbit' : 'first_person');
            }}
          >
            <Camera size={15} />
            <span className="lbl">{cameraMode === 'first_person' ? '返回俯視' : '散步拍照'}</span>
          </button>
        </div>
      </nav>
    </header>
  );
};
