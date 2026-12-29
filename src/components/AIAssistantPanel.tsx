import React, { useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

const QUICK_COMMANDS = [
  '幫我規劃一個可以自給自足的農場',
  '幫我設計一座簡約日式住宅',
  '幫我重新規劃國家能源消耗',
  '幫我尋找可以交易太陽能設備的國家',
  '幫我安排其他國家的七天安心旅遊行程',
  '幫我多栽種一片四季森林隔音林',
];

export const AIAssistantPanel: React.FC = () => {
  const [input, setInput] = useState('');

  const activeModal = useGameStore((s) => s.activeModal);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const aiAgents = useGameStore((s) => s.aiAgents);
  const aiMessages = useGameStore((s) => s.aiMessages);
  const toggleAIAgent = useGameStore((s) => s.toggleAIAgent);
  const sendAICommand = useGameStore((s) => s.sendAICommand);

  if (activeModal !== 'ai') return null;

  const activeCount = aiAgents.filter((a) => a.enabled).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAICommand(input);
    setInput('');
  };

  return (
    <div className="modal-backdrop" onClick={() => setActiveModal('none')}>
      <section className="modal-card" id="ai-assistant-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <Bot size={24} color="var(--pine)" />
            <div>
              <h2>AI 自治系統與自然語言指揮台</h2>
              <p>
                一人如何經營整座國家？目前已有 <strong>{activeCount} / 6</strong> 組自治 AI 與巡航機器人運作中
              </p>
            </div>
          </div>
          <button className="close-btn" onClick={() => setActiveModal('none')}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* 6 AI Agents Grid */}
          <div className="section-block">
            <span className="section-label">一、六大職能自治 AI（啟用後對應機器人會於 3D 領土巡航）</span>
            <div className="grid-2">
              {aiAgents.map((agent) => (
                <div key={agent.role} className="toggle-row">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: '0.84rem' }}>{agent.name}</strong>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: agent.enabled ? 'var(--pine-soft)' : 'var(--surface-subtle)',
                          color: agent.enabled ? 'var(--pine)' : 'var(--ink-muted)',
                          fontWeight: 600,
                        }}
                      >
                        {agent.bonusLabel}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                      {agent.title} — {agent.description}
                    </div>
                  </div>
                  <button
                    role="switch"
                    aria-checked={agent.enabled}
                    className={`switch ${agent.enabled ? 'on' : ''}`}
                    onClick={() => toggleAIAgent(agent.role)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Natural Language Command Console */}
          <div className="section-block">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="section-label">二、自然語言國家指令（直接執行選址建造、能源健檢與外交檢索）</span>
              <Sparkles size={14} color="var(--pine)" />
            </div>

            <div className="quick-chips">
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  className="quick-chip"
                  onClick={() => sendAICommand(cmd)}
                >
                  {cmd}
                </button>
              ))}
            </div>

            <div className="ai-log" id="ai-command-log">
              {aiMessages.map((m) => (
                <div key={m.id} className={`ai-msg ${m.sender}`} style={{ whiteSpace: 'pre-line' }}>
                  <div style={{ fontSize: '0.67rem', opacity: 0.65, marginBottom: 3 }}>
                    {m.sender === 'user' ? '國主指令' : 'AEQUA AI 總控'} · {m.timestamp}
                  </div>
                  {m.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
              <input
                id="input-ai-command"
                className="text-input"
                placeholder="輸入指令，例如：幫我規劃自給自足農場、檢查國家能源消耗、推薦安心旅遊..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button id="btn-send-ai-command" type="submit" className="btn btn-primary">
                <Send size={14} /> 下達
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
