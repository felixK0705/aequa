import React, { useMemo, useState } from 'react';
import {
  Camera,
  Download,
  Flag,
  LayoutGrid,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ARCHETYPE_META, BUILDINGS, CATEGORY_META } from '../data/buildings';
import { computeEconomy, useGameStore } from '../store/useGameStore';
import {
  TILE_AREA_M2,
  TILE_AREA_PING,
  TOTAL_AREA_M2,
  TOTAL_AREA_PING,
  TOTAL_TILES,
  type BuildingCategory,
  type FlagEmblem,
  type FlagLayout,
  type NationArchetype,
} from '../types/game';
import { FlagRenderer } from './FlagRenderer';

const COLOR_SWATCHES = [
  '#2B5B44',
  '#254A63',
  '#2E3B4E',
  '#698C45',
  '#C46A47',
  '#B88428',
  '#7D4E57',
  '#F4F1EA',
  '#E6DFD1',
  '#1D2B25',
];

const LAYOUTS: { id: FlagLayout; label: string }[] = [
  { id: 'horizontal', label: '三橫條' },
  { id: 'vertical', label: '三直條' },
  { id: 'nordic', label: '北歐十字' },
  { id: 'circle', label: '日輪同心' },
  { id: 'diagonal', label: '斜帶徽章' },
];

const EMBLEMS: { id: FlagEmblem; label: string }[] = [
  { id: 'sun', label: '太陽' },
  { id: 'leaf', label: '森葉' },
  { id: 'star', label: '星辰' },
  { id: 'mountain', label: '山岳' },
  { id: 'wave', label: '海浪' },
  { id: 'shield', label: '主權盾' },
];

export const NationDrawer: React.FC = () => {
  const [tab, setTab] = useState<'identity' | 'land' | 'album'>('identity');

  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const identity = useGameStore((s) => s.identity);
  const buildings = useGameStore((s) => s.buildings);
  const aiAgents = useGameStore((s) => s.aiAgents);
  const season = useGameStore((s) => s.season);
  const weather = useGameStore((s) => s.weather);
  const sovereignty = useGameStore((s) => s.sovereignty);
  const npcNations = useGameStore((s) => s.npcNations);
  const photos = useGameStore((s) => s.photos);
  const day = useGameStore((s) => s.day);

  const updateIdentity = useGameStore((s) => s.updateIdentity);
  const updateFlag = useGameStore((s) => s.updateFlag);
  const deletePhoto = useGameStore((s) => s.deletePhoto);
  const loadPreset = useGameStore((s) => s.loadPreset);
  const resetGame = useGameStore((s) => s.resetGame);

  const econ = useMemo(
    () => computeEconomy(buildings, aiAgents, season, weather, sovereignty, npcNations),
    [buildings, aiAgents, season, weather, sovereignty, npcNations]
  );

  const landStats = useMemo(() => {
    const counts: Record<BuildingCategory, number> = {
      residence: 0,
      agriculture: 0,
      nature: 0,
      utility: 0,
      culture: 0,
      tourism: 0,
    };
    for (const b of buildings) {
      const cat = BUILDINGS[b.type]?.category;
      if (cat) counts[cat] += 1;
    }
    return counts;
  }, [buildings]);

  if (activeModal !== 'nation') return null;

  const openTiles = TOTAL_TILES - buildings.length;
  const openM2 = Math.round(openTiles * TILE_AREA_M2);

  return (
    <div className="modal-backdrop" onClick={() => setActiveModal('none')}>
      <section
        className="modal-card"
        id="nation-identity-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <FlagRenderer flag={identity.flag} width={44} height={30} />
            <div>
              <h2>{identity.name} — 國家識別、護照與國土規劃</h2>
              <p>永久主權領土：{TOTAL_AREA_M2.toLocaleString()} m²（{TOTAL_AREA_PING.toLocaleString()} 坪）· 護照字號 {identity.passportId}</p>
            </div>
          </div>
          <button className="close-btn" onClick={() => setActiveModal('none')}>
            <X size={18} />
          </button>
        </div>

        <div className="sub-tabs">
          <button
            className={`sub-tab ${tab === 'identity' ? 'active' : ''}`}
            onClick={() => setTab('identity')}
          >
            <Flag size={14} style={{ display: 'inline', marginRight: 5 }} />
            國旗設計與電子護照
          </button>
          <button
            className={`sub-tab ${tab === 'land' ? 'active' : ''}`}
            onClick={() => setTab('land')}
          >
            <LayoutGrid size={14} style={{ display: 'inline', marginRight: 5 }} />
            17,874 m² 土地配比與存檔
          </button>
          <button
            className={`sub-tab ${tab === 'album' ? 'active' : ''}`}
            onClick={() => setTab('album')}
          >
            <Camera size={14} style={{ display: 'inline', marginRight: 5 }} />
            護照攝影相簿（{photos.length}）
          </button>
        </div>

        <div className="modal-body">
          {tab === 'identity' && (
            <div className="grid-2">
              <div className="section-block">
                <span className="section-label">國家基本資料</span>
                <div className="field">
                  <label htmlFor="input-nation-name">國名</label>
                  <input
                    id="input-nation-name"
                    className="text-input"
                    value={identity.name}
                    maxLength={20}
                    onChange={(e) => updateIdentity({ name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="input-nation-motto">建國箴言</label>
                  <input
                    id="input-nation-motto"
                    className="text-input"
                    value={identity.motto}
                    maxLength={48}
                    onChange={(e) => updateIdentity({ motto: e.target.value })}
                  />
                </div>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="select-archetype">國家路線風格</label>
                    <select
                      id="select-archetype"
                      className="select-input"
                      value={identity.archetype}
                      onChange={(e) =>
                        updateIdentity({ archetype: e.target.value as NationArchetype })
                      }
                    >
                      {Object.entries(ARCHETYPE_META).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="input-currency">貨幣名稱</label>
                    <input
                      id="input-currency"
                      className="text-input"
                      value={identity.currencyName}
                      onChange={(e) => updateIdentity({ currencyName: e.target.value })}
                    />
                  </div>
                </div>
                <p style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                  {ARCHETYPE_META[identity.archetype].summary}
                </p>

                <span className="section-label" style={{ marginTop: 4 }}>
                  國旗設計器（即時更新 3D 國境旗幟）
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {LAYOUTS.map((l) => (
                    <button
                      key={l.id}
                      className={`btn btn-sm ${
                        identity.flag.layout === l.id ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => updateFlag({ layout: l.id })}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {EMBLEMS.map((e) => (
                    <button
                      key={e.id}
                      className={`btn btn-sm ${
                        identity.flag.emblem === e.id ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => updateFlag({ emblem: e.id })}
                    >
                      {e.label}
                    </button>
                  ))}
                </div>

                {(['primaryColor', 'secondaryColor', 'accentColor'] as const).map((field, idx) => (
                  <div key={field} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.74rem', width: 52, color: 'var(--ink-secondary)' }}>
                      {idx === 0 ? '主色' : idx === 1 ? '副色' : '國徽色'}
                    </span>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {COLOR_SWATCHES.map((c) => (
                        <button
                          key={c}
                          onClick={() => updateFlag({ [field]: c })}
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 6,
                            background: c,
                            border:
                              identity.flag[field] === c
                                ? '2px solid var(--ink-primary)'
                                : '1px solid rgba(0,0,0,0.16)',
                          }}
                          title={c}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Official Sovereign Passport */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="passport-card">
                  <div className="passport-header">
                    <div>
                      <div style={{ fontSize: '0.68rem', letterSpacing: '0.14em', opacity: 0.72 }}>
                        AEQUA SOVEREIGN PASSPORT
                      </div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: 2 }}>
                        {identity.name}
                      </div>
                    </div>
                    <FlagRenderer flag={identity.flag} width={58} height={38} />
                  </div>

                  <div className="passport-grid">
                    <div>
                      <div className="passport-k">PASSPORT NO.</div>
                      <div className="passport-v" style={{ fontFamily: 'var(--font-mono)' }}>
                        {identity.passportId}
                      </div>
                    </div>
                    <div>
                      <div className="passport-k">SOVEREIGN TERRITORY</div>
                      <div className="passport-v">17,874 m² (5,407 坪)</div>
                    </div>
                    <div>
                      <div className="passport-k">CITIZEN ROLE</div>
                      <div className="passport-v">國主・國民・永久地主</div>
                    </div>
                    <div>
                      <div className="passport-k">NATION STYLE</div>
                      <div className="passport-v">{ARCHETYPE_META[identity.archetype].label}</div>
                    </div>
                    <div>
                      <div className="passport-k">FOUNDED</div>
                      <div className="passport-v">Year 1 · Day {identity.foundedDay}（現第 {day} 日）</div>
                    </div>
                    <div>
                      <div className="passport-k">PRIVACY INDEX</div>
                      <div className="passport-v">{econ.privacyScore} / 100</div>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: '0.76rem',
                      opacity: 0.85,
                      borderTop: '1px solid rgba(255,255,255,0.14)',
                      paddingTop: 10,
                      fontStyle: 'italic',
                    }}
                  >
                    「{identity.motto}」
                  </div>
                </div>

                <div className="guarantee-banner">
                  <Shield size={18} style={{ flexShrink: 0, marginTop: 2 }} color="var(--pine)" />
                  <div>
                    <strong>永久不可掠奪條款</strong>：AEQUA 世界憲章於底層保證您的領土所有權。不論您選擇隱居、開放觀光或加入自願聯邦，無人能以武力或商業手段奪取您的國家。
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'land' && (
            <>
              <div className="grid-3">
                <div className="section-block">
                  <span className="section-label">生活滿意度</span>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--pine)' }}>
                    {econ.wellbeing}%
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${econ.wellbeing}%`, background: 'var(--pine)' }} />
                  </div>
                </div>
                <div className="section-block">
                  <span className="section-label">自給自足指數</span>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--slate-blue)' }}>
                    {econ.selfSufficiency}%
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${econ.selfSufficiency}%`, background: 'var(--slate-blue)' }}
                    />
                  </div>
                </div>
                <div className="section-block">
                  <span className="section-label">主權隱私保障</span>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--terracotta)' }}>
                    {econ.privacyScore}%
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${econ.privacyScore}%`, background: 'var(--terracotta)' }}
                    />
                  </div>
                </div>
              </div>

              <div className="section-block">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="section-label">17,874 m²（5,407 坪）分區面積明細</span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                    已規劃 {buildings.length} / {TOTAL_TILES} 格 · 留白自然草地 {openM2.toLocaleString()} m²
                  </span>
                </div>
                <div className="grid-2">
                  {(Object.keys(CATEGORY_META) as BuildingCategory[]).map((cat) => {
                    const count = landStats[cat];
                    const m2 = Math.round(count * TILE_AREA_M2);
                    const ping = Math.round(count * TILE_AREA_PING);
                    const pct = Math.round((count / TOTAL_TILES) * 100);
                    return (
                      <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                          <span style={{ fontWeight: 600 }}>{CATEGORY_META[cat].label}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-secondary)' }}>
                            {m2.toLocaleString()} m² ({ping} 坪 · {pct}%)
                          </span>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${Math.min(100, Math.max(pct * 2.5, count > 0 ? 6 : 0))}%`,
                              background: CATEGORY_META[cat].color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="section-block">
                <span className="section-label">快速範本切換與進度管理</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      loadPreset('creator');
                      setActiveModal('none');
                    }}
                  >
                    <Sparkles size={14} /> 載入「理想創作國（第 13 節示範）」
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      loadPreset('starter');
                      setActiveModal('none');
                    }}
                  >
                    <RefreshCw size={14} /> 還原開國初始領土
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      if (window.confirm('確定要重新開始建國儀式嗎？（將重置目前存檔）')) {
                        resetGame();
                      }
                    }}
                  >
                    重新進行建國儀式
                  </button>
                </div>
              </div>
            </>
          )}

          {tab === 'album' && (
            <div className="section-block">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="section-label">AEQUA 第一人稱攝影明信片集</span>
                <span style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                  切換至「第一人稱」模式並點擊「拍攝明信片」即可收藏風景
                </span>
              </div>
              {photos.length === 0 ? (
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', padding: '24px 0', textAlign: 'center' }}>
                  尚無攝影作品。試著切換至第一人稱散步，在自己的國家或海外溫泉島拍下第一張風景吧！
                </p>
              ) : (
                <div className="grid-2">
                  {photos.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        border: '1px solid var(--border-hairline)',
                        borderRadius: 12,
                        overflow: 'hidden',
                        background: 'var(--surface-paper-solid)',
                      }}
                    >
                      <img
                        src={p.dataUrl}
                        alt={p.caption}
                        style={{ width: '100%', height: 155, objectFit: 'cover', display: 'block' }}
                      />
                      <div style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div>
                          <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{p.locationName}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>
                            Day {p.day} · {p.caption}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <a
                            href={p.dataUrl}
                            download={`aequa-day${p.day}.jpg`}
                            className="icon-pill-btn"
                            title="下載照片"
                          >
                            <Download size={14} />
                          </a>
                          <button
                            className="icon-pill-btn"
                            onClick={() => deletePhoto(p.id)}
                            title="刪除"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
