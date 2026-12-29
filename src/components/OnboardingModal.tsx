import React, { useState } from 'react';
import { Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import type { FlagConfig } from '../types/game';
import { FlagRenderer } from './FlagRenderer';

const STARTER_FLAGS: { label: string; flag: FlagConfig }[] = [
  {
    label: '森境晨曦',
    flag: {
      layout: 'horizontal',
      primaryColor: '#255740',
      secondaryColor: '#F6F2E9',
      accentColor: '#C25F3D',
      emblem: 'sun',
    },
  },
  {
    label: '海藍北歐',
    flag: {
      layout: 'nordic',
      primaryColor: '#254A63',
      secondaryColor: '#F6F2E9',
      accentColor: '#D99B38',
      emblem: 'star',
    },
  },
  {
    label: '白砂靜波',
    flag: {
      layout: 'circle',
      primaryColor: '#F6F2E9',
      secondaryColor: '#355A4D',
      accentColor: '#D98962',
      emblem: 'wave',
    },
  },
  {
    label: '翠林山岳',
    flag: {
      layout: 'diagonal',
      primaryColor: '#36583E',
      secondaryColor: '#EFEADF',
      accentColor: '#B88224',
      emblem: 'mountain',
    },
  },
];

export const OnboardingModal: React.FC = () => {
  const hasCompletedOnboarding = useGameStore((s) => s.hasCompletedOnboarding);
  const completeOnboarding = useGameStore((s) => s.completeOnboarding);

  const [name, setName] = useState('晴森微國');
  const [motto, setMotto] = useState('不必征服世界，也能安住理想之地');
  const [flagIdx, setFlagIdx] = useState(0);
  const [preset, setPreset] = useState<'starter' | 'creator'>('creator');

  if (hasCompletedOnboarding) return null;

  return (
    <div className="onboarding-backdrop">
      <section className="onboarding-card" id="onboarding-charter-modal">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'var(--pine)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Compass size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', letterSpacing: '0.14em', color: 'var(--pine)', fontWeight: 700 }}>
              AEQUA · ONE PERSON, ONE NATION
            </div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              一人一國・領土授予
            </h1>
          </div>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
          地球陸地平均分給世上每一個人，您已永久獲得這座 <strong style={{ color: 'var(--ink-primary)' }}>17,874 m²（5,407 坪）</strong> 獨立主權海島。沒有搶劫與入侵，只有自由規劃、安心獨居與受尊重的跨國旅行。
        </p>

        <div className="field">
          <label htmlFor="onboard-name">為您的海島國家命名</label>
          <input
            id="onboard-name"
            className="text-input"
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="onboard-motto">國家箴言</label>
          <input
            id="onboard-motto"
            className="text-input"
            value={motto}
            maxLength={48}
            onChange={(e) => setMotto(e.target.value)}
          />
        </div>

        <div className="field">
          <label>選擇國旗風格（進島後可隨時自訂）</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {STARTER_FLAGS.map((item, idx) => (
              <button
                key={item.label}
                className={`policy-card ${flagIdx === idx ? 'active' : ''}`}
                style={{ padding: 8, alignItems: 'center' }}
                onClick={() => setFlagIdx(idx)}
              >
                <FlagRenderer flag={item.flag} width={46} height={30} />
                <span style={{ fontSize: '0.68rem', fontWeight: 600, marginTop: 4 }}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>開國起點</label>
          <div className="grid-2">
            <button
              id="btn-preset-creator"
              className={`policy-card ${preset === 'creator' ? 'active' : ''}`}
              onClick={() => setPreset('creator')}
            >
              <strong style={{ fontSize: '0.82rem' }}>
                <Sparkles size={13} style={{ display: 'inline', marginRight: 4 }} />
                理想創作國（推薦）
              </strong>
              <span style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                已建好日式住宅、AI 中心、美術館、溫室與秘境溫泉，馬上開始體驗！
              </span>
            </button>

            <button
              id="btn-preset-starter"
              className={`policy-card ${preset === 'starter' ? 'active' : ''}`}
              onClick={() => setPreset('starter')}
            >
              <strong style={{ fontSize: '0.82rem' }}>從零開拓初始島</strong>
              <span style={{ fontSize: '0.72rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                保留 85% 原始草地，從第一座住宅與太陽能板親手規劃。
              </span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.74rem', color: 'var(--pine)' }}>
          <ShieldCheck size={15} />
          底層憲章保證：永久所有權、零侵略、支援晨曦／暖陽／暮色三段光影
        </div>

        <button
          id="btn-start-nation"
          className="btn btn-primary"
          style={{ width: '100%', padding: '12px 18px', fontSize: '0.94rem' }}
          onClick={() => completeOnboarding(name, motto, STARTER_FLAGS[flagIdx].flag, preset)}
        >
          登陸我的 17,874 m² 主權海島
        </button>
      </section>
    </div>
  );
};
