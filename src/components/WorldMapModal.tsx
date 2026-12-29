import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Globe,
  Handshake,
  KeyRound,
  Plane,
  Shield,
  Star,
  X,
} from 'lucide-react';
import { ARCHETYPE_META } from '../data/buildings';
import { useGameStore } from '../store/useGameStore';
import type { TreatyType } from '../types/game';
import { FlagRenderer } from './FlagRenderer';

const TREATY_OPTIONS: { id: TreatyType; label: string; benefit: string }[] = [
  { id: 'friendly', label: '友好國', benefit: '建立信任並開放互訪申請' },
  { id: 'visa_free', label: '互免簽證', benefit: '免審查直接持護照入境旅遊' },
  { id: 'free_trade', label: '自由貿易區', benefit: '貿易享 10% 優惠，每日 +5 幣' },
  { id: 'research_pact', label: '國際研究組織', benefit: '共享綠能與 AI 研究，每日 +3 科研' },
  { id: 'federation', label: '自願主權聯邦', benefit: '每日 +6 幣 +3 科研 +3 幸福（永久保留領土與隨時退出權）' },
];

export const WorldMapModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const identity = useGameStore((s) => s.identity);
  const npcNations = useGameStore((s) => s.npcNations);
  const travelSession = useGameStore((s) => s.travelSession);
  const applyForVisa = useGameStore((s) => s.applyForVisa);
  const toggleTreaty = useGameStore((s) => s.toggleTreaty);
  const executeTrade = useGameStore((s) => s.executeTrade);
  const startTravel = useGameStore((s) => s.startTravel);
  const returnHome = useGameStore((s) => s.returnHome);

  const [selectedId, setSelectedId] = useState<string>(npcNations[0]?.id ?? 'shirasuna-onsen');
  const [nights, setNights] = useState<number>(2);
  const [subTab, setSubTab] = useState<'travel' | 'diplomacy' | 'trade'>('travel');

  if (activeModal !== 'world') return null;

  const selected = npcNations.find((n) => n.id === selectedId) ?? npcNations[0];
  const canEnter = selected.visaApproved || selected.borderPolicy === 'open';

  return (
    <div className="modal-backdrop" onClick={() => setActiveModal('none')}>
      <section className="modal-card" id="world-map-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <Globe size={24} color="var(--pine)" />
            <div>
              <h2>AEQUA 世界主權地圖・國際旅遊・外交貿易</h2>
              <p>每座國家皆由 17,874 m² 平等土地構成 · 探索彼此生活方式，並隨時安心返國</p>
            </div>
          </div>
          <button className="close-btn" onClick={() => setActiveModal('none')}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Interactive Constellation World Map */}
          <div className="world-map-board" aria-label="AEQUA 世界領土地圖">
            {/* Subtle connecting SVG lines */}
            <svg
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            >
              {npcNations.map((n) => {
                const allied = n.treaties.length > 0;
                return (
                  <line
                    key={n.id}
                    x1="50%"
                    y1="50%"
                    x2={`${n.mapX}%`}
                    y2={`${n.mapY}%`}
                    stroke={allied ? '#2b5b44' : 'rgba(26,38,33,0.18)'}
                    strokeWidth={allied ? 2 : 1}
                    strokeDasharray={allied ? undefined : '4 4'}
                  />
                );
              })}
            </svg>

            {/* Player's Home Nation in center */}
            <div className="world-node player" style={{ left: '50%', top: '50%' }}>
              <FlagRenderer flag={identity.flag} width={28} height={19} />
              <span style={{ fontSize: '0.72rem', fontWeight: 700 }}>{identity.name}（母國）</span>
            </div>

            {/* 6 NPC Sovereign Nations */}
            {npcNations.map((n) => (
              <button
                key={n.id}
                id={`world-node-${n.id}`}
                className={`world-node ${selected.id === n.id ? 'selected' : ''}`}
                style={{ left: `${n.mapX}%`, top: `${n.mapY}%` }}
                onClick={() => setSelectedId(n.id)}
              >
                <FlagRenderer flag={n.flag} width={28} height={19} />
                <span style={{ fontSize: '0.72rem', fontWeight: 700 }}>{n.name}</span>
              </button>
            ))}
          </div>

          {/* Selected Nation Detail */}
          {selected && (
            <div className="section-block">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <FlagRenderer flag={selected.flag} width={54} height={36} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <h3 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{selected.name}</h3>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: 'var(--pine-soft)',
                          color: 'var(--pine)',
                          fontWeight: 600,
                        }}
                      >
                        {ARCHETYPE_META[selected.archetype].label}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                      {selected.tagline}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, fontSize: '0.76rem' }}>
                  <span className="quick-chip">
                    <Shield size={12} style={{ display: 'inline', marginRight: 3 }} />
                    安全評分 {selected.safetyScore}
                  </span>
                  <span className="quick-chip">
                    <Star size={12} style={{ display: 'inline', marginRight: 3 }} />
                    旅遊評價 {selected.tourismRating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div
                style={{
                  fontSize: '0.76rem',
                  color: 'var(--ink-secondary)',
                  background: 'var(--surface-paper-solid)',
                  padding: '8px 11px',
                  borderRadius: 8,
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <strong>國家公約：</strong>
                {selected.constitution}
              </div>

              {/* Sub-mode tabs for this nation */}
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className={`btn btn-sm ${subTab === 'travel' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSubTab('travel')}
                >
                  <Plane size={13} /> 安心國際旅遊（進入 3D 實景）
                </button>
                <button
                  className={`btn btn-sm ${subTab === 'diplomacy' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSubTab('diplomacy')}
                >
                  <Handshake size={13} /> 外交與自願聯邦
                </button>
                <button
                  className={`btn btn-sm ${subTab === 'trade' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSubTab('trade')}
                >
                  <ArrowLeftRight size={13} /> 公平國際貿易
                </button>
              </div>

              {subTab === 'travel' && (
                <div className="grid-2">
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--surface-paper-solid)',
                      border: '1px solid var(--border-hairline)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <span className="section-label">步驟 1 · 電子護照與入境許可</span>
                    <div style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>
                      持照國：<strong>{identity.name}</strong>（{identity.passportId}）
                      <br />
                      目的地政策：{selected.borderPolicy === 'open' ? '開放國境（免簽）' : '簽證核准制'}
                    </div>
                    {canEnter ? (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', color: 'var(--pine)', fontWeight: 600 }}>
                        <Check size={15} /> 已取得入境資格，隨時可以出發
                      </div>
                    ) : (
                      <button
                        id="btn-apply-visa"
                        className="btn btn-primary btn-sm"
                        onClick={() => applyForVisa(selected.id)}
                      >
                        遞交電子護照申請入境許可
                      </button>
                    )}
                  </div>

                  <div
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--surface-paper-solid)',
                      border: '1px solid var(--border-hairline)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <span className="section-label">步驟 2 · 預訂獨立門禁旅宿並出發</span>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{selected.hotelName}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.74rem', color: 'var(--pine)' }}>
                      <KeyRound size={13} /> 房門具獨立權限：入住期間僅限您本人解鎖，屋主無法擅入
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                      <label style={{ fontSize: '0.76rem' }}>入住天數：</label>
                      {[1, 2, 3].map((d) => (
                        <button
                          key={d}
                          className={`btn btn-sm ${nights === d ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => setNights(d)}
                        >
                          {d} 晚
                        </button>
                      ))}
                      <span style={{ fontSize: '0.76rem', fontFamily: 'var(--font-mono)', marginLeft: 'auto' }}>
                        {selected.hotelNightCost * nights} 幣
                      </span>
                    </div>
                    {travelSession?.nationId === selected.id ? (
                      <button className="btn btn-terracotta btn-sm" onClick={returnHome}>
                        您目前正位於此國 · 點此安全返回母國
                      </button>
                    ) : (
                      <button
                        id="btn-depart-travel"
                        className="btn btn-primary btn-sm"
                        disabled={!canEnter}
                        onClick={() => startTravel(selected.id, nights)}
                      >
                        <Plane size={14} /> 立即出發：進入「{selected.name}」3D 第一人稱漫步
                      </button>
                    )}
                  </div>
                </div>
              )}

              {subTab === 'diplomacy' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <p style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                    在 AEQUA 世界中，所有合作皆為自願且不讓渡主權。即使加入聯邦，您的 17,874 m² 領土仍永久歸您所有，並可隨時無條件退出。
                  </p>
                  <div className="grid-2">
                    {TREATY_OPTIONS.map((t) => {
                      const active = selected.treaties.includes(t.id);
                      return (
                        <div key={t.id} className="toggle-row">
                          <div>
                            <div style={{ fontSize: '0.83rem', fontWeight: 600 }}>{t.label}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>
                              {t.benefit}
                            </div>
                          </div>
                          <button
                            className={`btn btn-sm ${active ? 'btn-danger' : 'btn-primary'}`}
                            onClick={() => toggleTreaty(selected.id, t.id)}
                          >
                            {active ? '和平退出' : '締結協定'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {subTab === 'trade' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selected.tradeOffers.map((offer) => (
                    <div key={offer.id} className="toggle-row">
                      <div>
                        <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{offer.label}</div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)' }}>
                          {offer.direction === 'buy' ? '進口採購' : '出口貿易'} · 基準價格 {offer.priceCredits} 信用幣
                          {selected.treaties.includes('free_trade') ? '（已享自由貿易優惠）' : ''}
                        </div>
                      </div>
                      <button
                        className={`btn btn-sm ${offer.direction === 'buy' ? 'btn-primary' : 'btn-terracotta'}`}
                        onClick={() => executeTrade(selected.id, offer.id)}
                      >
                        {offer.direction === 'buy' ? '確認採購' : '確認出口'}
                      </button>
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
