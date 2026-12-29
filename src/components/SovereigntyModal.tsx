import React from 'react';
import {
  Check,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import type { BorderPolicy, PrivateProtections } from '../types/game';

const BORDER_POLICIES: { id: BorderPolicy; title: string; desc: string }[] = [
  {
    id: 'closed',
    title: '完全封閉',
    desc: '僅限您本人進入。享受絕對靜謐，不會收到任何打擾。',
  },
  {
    id: 'allies',
    title: '友好國限定',
    desc: '僅限已締結「友好國協定」的領土公民可提出拜訪申請。',
  },
  {
    id: 'visa',
    title: '簽證制度',
    desc: '所有國際旅人須提交電子護照與目的，經您親自核准方能入境。',
  },
  {
    id: 'open',
    title: '開放國境',
    desc: '歡迎通過護照驗證的旅人參觀公共展館與入住旅宿，私人區依然受保護。',
  },
];

const PROTECTION_ITEMS: { key: keyof PrivateProtections; title: string; desc: string }[] = [
  {
    key: 'noPrivateResidenceEntry',
    title: '禁止訪客進入私人住宅',
    desc: '日式住宅、玻璃別墅、木屋與個人圖書館設有電子結界，訪客無法靠近門口。',
  },
  {
    key: 'noPrivateDeviceUse',
    title: '禁止訪客操作私人設備',
    desc: '工作室、AI 研究中心與微電網控制台僅承認您的主權生物金鑰。',
  },
  {
    key: 'noUnauthorizedItemTake',
    title: '禁止未經授權的物品取用',
    desc: '領土內所有資源、農作與收藏品受底層規則保護，絕無偷竊或搶奪可能。',
  },
  {
    key: 'noBuildingDestruction',
    title: '禁止訪客破壞建築',
    desc: '訪客僅能觀賞與攝影，無法變更或損壞您 17,874 m² 領土中的任何地塊。',
  },
  {
    key: 'instantRevokeEnabled',
    title: '允許國主立即撤銷訪問權限',
    desc: '只要感到一絲不適，單鍵即可立即終止簽證並禮貌傳送訪客返回其母國。',
  },
];

export const SovereigntyModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const sovereignty = useGameStore((s) => s.sovereignty);
  const visaApplications = useGameStore((s) => s.visaApplications);
  const activeVisitors = useGameStore((s) => s.activeVisitors);

  const updateBorderPolicy = useGameStore((s) => s.updateBorderPolicy);
  const toggleProtection = useGameStore((s) => s.toggleProtection);
  const updateConstitution = useGameStore((s) => s.updateConstitution);
  const approveVisa = useGameStore((s) => s.approveVisa);
  const denyVisa = useGameStore((s) => s.denyVisa);
  const revokeVisitor = useGameStore((s) => s.revokeVisitor);

  if (activeModal !== 'sovereignty') return null;

  const enabledCount = Object.values(sovereignty.protections).filter(Boolean).length;
  const policyLabel = BORDER_POLICIES.find((p) => p.id === sovereignty.borderPolicy)?.title ?? '';

  return (
    <div className="modal-backdrop" onClick={() => setActiveModal('none')}>
      <section
        className="modal-card"
        id="sovereignty-center-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <ShieldCheck size={24} color="var(--pine)" />
            <div>
              <h2>國家主權與邊境安全中心</h2>
              <p>
                目前國境：<strong>{policyLabel}</strong> · 已啟用 {enabledCount} / 5 項私人區域保護
              </p>
            </div>
          </div>
          <button className="close-btn" onClick={() => setActiveModal('none')}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="guarantee-banner">
            <Lock size={18} style={{ flexShrink: 0, marginTop: 2 }} color="var(--pine)" />
            <div>
              <strong>AEQUA 不可侵犯底層保障</strong>：您的 17,874 m² 主權領土永久屬於您，即使離線也不會被侵占，且無需花費金錢購買軍事防禦設施。旅宿客房亦採<strong>雙向獨立門禁權限</strong>——入住期間連屋主皆無法未經授權闖入，徹底實現安心獨旅。
            </div>
          </div>

          {/* Border Policy */}
          <div className="section-block">
            <span className="section-label">一、國境開放政策</span>
            <div className="grid-2">
              {BORDER_POLICIES.map((p) => {
                const active = sovereignty.borderPolicy === p.id;
                return (
                  <button
                    key={p.id}
                    id={`btn-border-${p.id}`}
                    className={`policy-card ${active ? 'active' : ''}`}
                    onClick={() => updateBorderPolicy(p.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.88rem' }}>{p.title}</strong>
                      {active && <Check size={15} color="var(--pine)" />}
                    </div>
                    <span style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                      {p.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5 Private Area Protections */}
          <div className="section-block">
            <span className="section-label">二、私人領域保護設定（{enabledCount} / 5 已啟用）</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {PROTECTION_ITEMS.map((item) => {
                const on = sovereignty.protections[item.key];
                return (
                  <div key={item.key} className="toggle-row">
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{item.title}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                        {item.desc}
                      </div>
                    </div>
                    <button
                      role="switch"
                      aria-checked={on}
                      className={`switch ${on ? 'on' : ''}`}
                      onClick={() => toggleProtection(item.key)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Visa Applications & Active Visitors */}
          <div className="grid-2">
            <div className="section-block">
              <span className="section-label">
                三、待審核入境簽證（{visaApplications.length}）
              </span>
              {visaApplications.length === 0 ? (
                <p style={{ fontSize: '0.79rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                  目前沒有待審核申請。{sovereignty.borderPolicy === 'closed' ? '（因國境完全封閉，系統已自動婉拒外部請求。）' : '系統將隨時間接收國際旅人的護照申請。'}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {visaApplications.map((app) => (
                    <div
                      key={app.id}
                      style={{
                        padding: 10,
                        borderRadius: 10,
                        background: 'var(--surface-paper-solid)',
                        border: '1px solid var(--border-hairline)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                        <strong>{app.applicantName}</strong>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>
                          {app.passportCode}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                        來自 {app.fromNationName} · 停留 {app.requestedDays} 天
                        <br />
                        目的：{app.purpose}
                      </div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => approveVisa(app.id)}
                        >
                          <UserCheck size={13} /> 核准入境 (+{sovereignty.visitorFee} 幣)
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => denyVisa(app.id)}
                        >
                          婉拒
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="section-block">
              <span className="section-label">
                四、境內訪客與獨立房門權限監控（{activeVisitors.length}）
              </span>
              {activeVisitors.length === 0 ? (
                <p style={{ fontSize: '0.79rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                  目前領土內無外部訪客，整座 5,407 坪國家完全屬於您獨享。
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {activeVisitors.map((v) => (
                    <div
                      key={v.id}
                      style={{
                        padding: 10,
                        borderRadius: 10,
                        background: 'var(--surface-paper-solid)',
                        border: '1px solid var(--border-hairline)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                        <strong>{v.name}（{v.fromNationName}）</strong>
                        <span style={{ fontSize: '0.73rem', color: 'var(--pine)' }}>
                          剩餘 {v.daysLeft} 天
                        </span>
                      </div>
                      {v.roomCode && (
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            fontSize: '0.72rem',
                            color: 'var(--pine)',
                            background: 'var(--pine-soft)',
                            padding: '4px 8px',
                            borderRadius: 6,
                          }}
                        >
                          <KeyRound size={12} /> 獨立客房 {v.roomCode}：房客專屬金鑰已上鎖
                        </div>
                      )}
                      {sovereignty.protections.instantRevokeEnabled && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => revokeVisitor(v.id)}
                        >
                          <UserX size={13} /> 立即撤銷訪問權限
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Constitution note */}
          <div className="section-block">
            <span className="section-label">五、國家憲法與入境公約</span>
            <textarea
              className="text-input"
              rows={2}
              value={sovereignty.constitutionNote}
              onChange={(e) => updateConstitution(e.target.value)}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
