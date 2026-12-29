import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Check,
  Compass,
  Eye,
  Home,
  Lock,
  Minus,
  Plus,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import { BUILDING_LIST, BUILDINGS, CATEGORY_META } from '../data/buildings';
import { useGameStore } from '../store/useGameStore';
import { TILE_AREA_M2, TILE_AREA_PING, type BuildingCategory } from '../types/game';
import { BuildingThumb } from './BuildingThumb';
import type { TerritoryCanvasHandle } from './TerritoryCanvas';

interface BuildDockProps {
  canvasRef: React.RefObject<TerritoryCanvasHandle | null>;
}

const CATEGORIES: BuildingCategory[] = [
  'residence',
  'agriculture',
  'nature',
  'utility',
  'culture',
  'tourism',
];

export const BuildDock: React.FC<BuildDockProps> = ({ canvasRef }) => {
  const [activeCategory, setActiveCategory] = useState<BuildingCategory>('residence');

  const hasCompletedOnboarding = useGameStore((s) => s.hasCompletedOnboarding);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const photoMode = useGameStore((s) => s.photoMode);
  const buildTool = useGameStore((s) => s.buildTool);
  const dockOpen = useGameStore((s) => s.dockOpen);
  const selectedBuildingType = useGameStore((s) => s.selectedBuildingType);
  const placementRotation = useGameStore((s) => s.placementRotation);
  const inspectedTile = useGameStore((s) => s.inspectedTile);
  const buildings = useGameStore((s) => s.buildings);
  const npcNations = useGameStore((s) => s.npcNations);
  const travelSession = useGameStore((s) => s.travelSession);
  const identity = useGameStore((s) => s.identity);
  const season = useGameStore((s) => s.season);
  const day = useGameStore((s) => s.day);
  const guide = useGameStore((s) => s.guide);
  const activeModal = useGameStore((s) => s.activeModal);

  const setBuildTool = useGameStore((s) => s.setBuildTool);
  const setDockOpen = useGameStore((s) => s.setDockOpen);
  const setSelectedBuildingType = useGameStore((s) => s.setSelectedBuildingType);
  const rotatePlacement = useGameStore((s) => s.rotatePlacement);
  const setInspectedTile = useGameStore((s) => s.setInspectedTile);
  const demolishBuilding = useGameStore((s) => s.demolishBuilding);
  const setCameraMode = useGameStore((s) => s.setCameraMode);
  const setPhotoMode = useGameStore((s) => s.setPhotoMode);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const dismissGuide = useGameStore((s) => s.dismissGuide);
  const addPhoto = useGameStore((s) => s.addPhoto);
  const returnHome = useGameStore((s) => s.returnHome);

  if (!hasCompletedOnboarding) return null;

  const visitedNation = travelSession
    ? npcNations.find((n) => n.id === travelSession.nationId) ?? null
    : null;
  const activeBuildings = visitedNation ? visitedNation.buildings : buildings;
  const inspectedBuilding = inspectedTile
    ? activeBuildings.find((b) => b.x === inspectedTile.x && b.z === inspectedTile.z) ?? null
    : null;

  const filteredBuildings = BUILDING_LIST.filter((b) => b.category === activeCategory);
  const selectedSpec = BUILDINGS[selectedBuildingType];

  const handleCapturePhoto = () => {
    const dataUrl = canvasRef.current?.capturePhoto();
    if (!dataUrl) return;
    const locationName = visitedNation ? visitedNation.name : identity.name;
    addPhoto({
      dataUrl,
      locationName,
      season,
      day,
      caption: visitedNation
        ? `於 ${visitedNation.name} 安心獨旅留影（獨立門鎖 ${travelSession?.roomCode}）`
        : `${identity.name} · 17,874 m² 領土日常紀實`,
    });
  };

  const bindVirtualMove = (dx: number, dz: number) => ({
    onPointerDown: () => canvasRef.current?.setVirtualMove(dx, dz),
    onPointerUp: () => canvasRef.current?.setVirtualMove(0, 0),
    onPointerLeave: () => canvasRef.current?.setVirtualMove(0, 0),
    onPointerCancel: () => canvasRef.current?.setVirtualMove(0, 0),
  });

  // Gentle 4-step interactive onboarding guide so nobody ever feels lost!
  const guideSteps = [
    {
      id: 'build',
      done: guide.placedBuilding,
      label: '在草地上蓋一座新建築',
      action: () => {
        setActiveCategory('residence');
        setSelectedBuildingType('japanese_house');
      },
    },
    {
      id: 'sovereignty',
      done: guide.checkedSovereignty,
      label: '設定你的邊境安全門禁',
      action: () => setActiveModal('sovereignty'),
    },
    {
      id: 'fp',
      done: guide.visitedFirstPerson,
      label: '切換第一人稱散步拍照',
      action: () => setCameraMode('first_person'),
    },
    {
      id: 'travel',
      done: guide.traveledAbroad,
      label: '搭船飛去鄰國體驗安心獨旅',
      action: () => setActiveModal('world'),
    },
  ];
  const doneCount = guideSteps.filter((s) => s.done).length;
  const firstPendingIdx = guideSteps.findIndex((s) => !s.done);
  const showGuide =
    !guide.dismissed &&
    doneCount < guideSteps.length &&
    cameraMode === 'orbit' &&
    !visitedNation &&
    activeModal === 'none' &&
    !photoMode;

  return (
    <>
      {/* 1. CRYSTAL-CLEAR FLOATING CONTEXT BANNER (only shown when actively Building / Demolishing / Visiting) */}
      {visitedNation && travelSession && !photoMode && (
        <div className="context-banner" id="visiting-nation-banner">
          <span>
            正在造訪 <strong>{visitedNation.name}</strong>
          </span>
          <span className="lock-tag">
            <Lock size={12} /> 獨立房門鎖 {travelSession.roomCode}
          </span>
          <button
            id="btn-return-home"
            className="btn btn-terracotta btn-sm"
            onClick={returnHome}
          >
            <Home size={13} /> 平安返回母國
          </button>
        </div>
      )}

      {!visitedNation && cameraMode === 'orbit' && buildTool === 'build' && !photoMode && (
        <div className="context-banner" id="build-mode-banner">
          <span>
            正在建造 <strong>{selectedSpec.name}</strong> — 點擊海島草地即可放置
          </span>
          <button
            id="btn-rotate-building"
            className="btn btn-secondary btn-sm"
            style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.25)' }}
            onClick={rotatePlacement}
          >
            <RotateCw size={13} /> 旋轉 {placementRotation}° (R)
          </button>
          <button
            id="btn-finish-build"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setBuildTool('select');
              setDockOpen(false);
            }}
          >
            <Check size={13} /> 完成
          </button>
        </div>
      )}

      {!visitedNation && cameraMode === 'orbit' && buildTool === 'demolish' && !photoMode && (
        <div className="context-banner" id="demolish-mode-banner">
          <span>
            <strong>拆除模式</strong> — 點擊建築即可拆除並回收部分建材
          </span>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setBuildTool('select')}
          >
            <Check size={13} /> 完成
          </button>
        </div>
      )}

      {/* 2. GENTLE 4-STEP INTERACTIVE GUIDE (Top-Left, auto-completes & dismissible) */}
      {showGuide && (
        <aside className="glass-panel guide-card" id="interactive-guide-card">
          <div className="guide-head">
            <span>開國體驗導覽（{doneCount} / 4）</span>
            <button
              className="mini-icon-btn"
              style={{ width: 22, height: 22 }}
              onClick={dismissGuide}
              title="關閉導覽"
            >
              <X size={13} />
            </button>
          </div>
          {guideSteps.map((step, idx) => {
            const isNext = idx === firstPendingIdx;
            return (
              <div
                key={step.id}
                className={`guide-step-row ${step.done ? 'done' : isNext ? 'next' : ''}`}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {step.done ? (
                    <Check size={13} color="var(--pine)" />
                  ) : (
                    <span
                      style={{
                        width: 15,
                        height: 15,
                        borderRadius: '50%',
                        border: '1.5px solid var(--pine)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.65rem',
                        color: 'var(--pine)',
                        fontWeight: 700,
                      }}
                    >
                      {idx + 1}
                    </span>
                  )}
                  {step.label}
                </span>
                {isNext && (
                  <button className="guide-go-btn" onClick={step.action}>
                    前往
                  </button>
                )}
              </div>
            );
          })}
        </aside>
      )}

      {/* 3. CLICKED BUILDING INSPECTOR CARD (appears cleanly when clicking any building in default Select mode) */}
      {inspectedTile && inspectedBuilding && !photoMode && (
        <aside className="glass-panel tile-inspector" id="tile-inspector-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="section-label">
              {CATEGORY_META[BUILDINGS[inspectedBuilding.type].category].label} · {TILE_AREA_M2.toFixed(0)} m²（{TILE_AREA_PING.toFixed(0)} 坪）
            </span>
            <button className="close-btn" onClick={() => setInspectedTile(null)}>
              <X size={15} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <BuildingThumb type={inspectedBuilding.type} size={50} />
            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 700 }}>
                {BUILDINGS[inspectedBuilding.type].name}
              </h3>
              <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                {BUILDINGS[inspectedBuilding.type].enName}
              </span>
            </div>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
            {BUILDINGS[inspectedBuilding.type].description}
          </p>
          {!visitedNation && (
            <button
              className="btn btn-danger btn-sm"
              onClick={() => demolishBuilding(inspectedTile.x, inspectedTile.z)}
            >
              <Trash2 size={13} /> 拆除建築並回收建材
            </button>
          )}
        </aside>
      )}

      {/* 4. PHOTO VIEWFINDER OVERLAY */}
      {photoMode && (
        <div className="photo-frame-overlay">
          <div className="photo-frame-meta">
            AEQUA CAMERA · {visitedNation ? visitedNation.name : identity.name} · DAY {day} · 17,874 m²
          </div>
        </div>
      )}

      {/* 5. FIRST-PERSON ON-SCREEN D-PAD */}
      {cameraMode === 'first_person' && !photoMode && (
        <div className="fp-dpad" aria-label="散步方向鍵">
          <div />
          <button className="dpad-btn" {...bindVirtualMove(0, 1)} title="前進 (W)">
            <ArrowUp size={18} />
          </button>
          <div />
          <button className="dpad-btn" {...bindVirtualMove(-1, 0)} title="左移 (A)">
            <ArrowLeft size={18} />
          </button>
          <button className="dpad-btn" {...bindVirtualMove(0, -1)} title="後退 (S)">
            <ArrowDown size={18} />
          </button>
          <button className="dpad-btn" {...bindVirtualMove(1, 0)} title="右移 (D)">
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      {/* 6. SUBTLE BOTTOM-LEFT GESTURE LEGEND (Hidden when Build Tray is expanded to prevent overlap) */}
      {!photoMode && !dockOpen && (
        <div className="glass-pill controls-hint">
          {cameraMode === 'first_person'
            ? 'WASD / 方向鍵散步 · 拖曳畫面轉頭 · 點「拍明信片」存至護照相簿'
            : buildTool === 'demolish'
            ? '點擊建築即可拆除 · 右鍵或 ESC 結束'
            : '左鍵拖曳旋轉視角 · 滾輪縮放 · 點擊建築檢視資訊'}
        </div>
      )}

      {/* 7. BOTTOM-RIGHT MINI CAMERA ZOOM / RESET */}
      {cameraMode === 'orbit' && !photoMode && (
        <div className="glass-pill camera-mini-controls" aria-label="視角縮放控制">
          <button
            className="mini-icon-btn"
            onClick={() => canvasRef.current?.zoomBy(-5)}
            title="拉近視角"
          >
            <Plus size={15} />
          </button>
          <button
            className="mini-icon-btn"
            onClick={() => canvasRef.current?.zoomBy(5)}
            title="拉遠視角"
          >
            <Minus size={15} />
          </button>
          <button
            className="mini-icon-btn"
            onClick={() => canvasRef.current?.resetCamera()}
            title="重置海島視角"
          >
            <Compass size={15} />
          </button>
        </div>
      )}

      {/* 8. BOTTOM CENTER SLEEK ACTION PILL / COLLAPSIBLE ARCHITECTURAL BUILD TRAY */}
      <div className="bottom-zone">
        {cameraMode === 'first_person' ? (
          <div className="glass-pill floating-action-pill">
            <button
              id="btn-toggle-photo-mode"
              className={`pill-tool-btn ${photoMode ? 'active' : ''}`}
              onClick={() => setPhotoMode(!photoMode)}
            >
              <Eye size={15} /> {photoMode ? '顯示介面' : '純淨取景框'}
            </button>
            <button
              id="btn-take-photo"
              className="cta-build-btn"
              onClick={handleCapturePhoto}
            >
              <Camera size={16} /> 拍攝明信片
            </button>
            <button
              id="btn-exit-fp"
              className="pill-tool-btn"
              onClick={() => {
                setPhotoMode(false);
                setCameraMode('orbit');
              }}
            >
              返回俯視海島
            </button>
          </div>
        ) : visitedNation ? (
          <div className="glass-pill floating-action-pill">
            <button
              className="cta-build-btn"
              onClick={() => setCameraMode('first_person')}
            >
              <Eye size={16} /> 進入第一人稱散步拍照
            </button>
            <button className="pill-tool-btn" onClick={returnHome}>
              <Home size={15} /> 返回母國
            </button>
          </div>
        ) : !dockOpen ? (
          /* Collapsed minimalist pill — leaves 92% of the sunlit 3D island open! */
          <div className="glass-pill floating-action-pill" id="build-dock-pill">
            <button
              id="btn-open-build-tray"
              className="cta-build-btn"
              onClick={() => setDockOpen(true)}
            >
              <Plus size={16} /> 建造建築
            </button>
            <button
              id="btn-tool-demolish"
              className={`pill-tool-btn danger ${buildTool === 'demolish' ? 'active' : ''}`}
              onClick={() => setBuildTool(buildTool === 'demolish' ? 'select' : 'demolish')}
            >
              <Trash2 size={15} /> 拆除
            </button>
          </div>
        ) : (
          /* Expanded Architectural Build Tray */
          <div className="glass-panel build-tray" id="build-dock">
            <div className="tray-top">
              <div className="cat-pills" role="tablist">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={activeCategory === cat}
                    className={`cat-pill ${activeCategory === cat ? 'active' : ''}`}
                    onClick={() => {
                      setActiveCategory(cat);
                      const first = BUILDING_LIST.find((b) => b.category === cat);
                      if (first) setSelectedBuildingType(first.type);
                    }}
                  >
                    {CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  className="pill-tool-btn"
                  style={{ padding: '6px 11px', fontSize: '0.76rem' }}
                  onClick={rotatePlacement}
                >
                  <RotateCw size={13} /> 旋轉 {placementRotation}°
                </button>
                <button
                  id="btn-close-build-tray"
                  className="close-btn"
                  onClick={() => {
                    setDockOpen(false);
                    setBuildTool('select');
                  }}
                  title="收合建造列 (ESC)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="cards-row">
              {filteredBuildings.map((spec) => {
                const isSelected = buildTool === 'build' && selectedBuildingType === spec.type;
                const gainText = Object.entries(spec.dailyOutput)
                  .map(([k, v]) => {
                    const labels: Record<string, string> = {
                      food: '糧食',
                      water: '水源',
                      energy: '電力',
                      materials: '建材',
                      credits: '幣',
                      research: '科研',
                    };
                    return `+${v} ${labels[k] ?? k}`;
                  })
                  .slice(0, 2)
                  .join(' · ');

                return (
                  <button
                    key={spec.type}
                    id={`btn-build-${spec.type}`}
                    className={`arch-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedBuildingType(spec.type)}
                  >
                    <BuildingThumb type={spec.type} size={42} />
                    <div className="arch-card-info">
                      <span className="arch-name">{spec.name}</span>
                      <span className="arch-sub">
                        材 {spec.cost.materials ?? 0} · 幣 {spec.cost.credits ?? 0}
                      </span>
                      <span className="arch-gain">
                        {gainText || `幸福 +${spec.wellbeing}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="tray-selected-note">
              <span>
                <strong>{selectedSpec.name}</strong>：{selectedSpec.description}
              </span>
              <span style={{ whiteSpace: 'nowrap', color: 'var(--pine)', fontWeight: 600 }}>
                點擊草地放置
              </span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
