import { useEffect, useRef } from 'react';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { AIAssistantPanel } from './components/AIAssistantPanel';
import { BuildDock } from './components/BuildDock';
import { NationDrawer } from './components/NationDrawer';
import { OnboardingModal } from './components/OnboardingModal';
import { SovereigntyModal } from './components/SovereigntyModal';
import {
  TerritoryCanvas,
  WebGLErrorBoundary,
  type TerritoryCanvasHandle,
} from './components/TerritoryCanvas';
import { TopBar } from './components/TopBar';
import { WorldMapModal } from './components/WorldMapModal';
import { useGameStore } from './store/useGameStore';

export function App() {
  const canvasRef = useRef<TerritoryCanvasHandle | null>(null);
  const simSpeed = useGameStore((s) => s.simSpeed);
  const hasCompletedOnboarding = useGameStore((s) => s.hasCompletedOnboarding);
  const tickDay = useGameStore((s) => s.tickDay);
  const toasts = useGameStore((s) => s.toasts);
  const dismissToast = useGameStore((s) => s.dismissToast);

  // Simulation heartbeat loop (1x = 1 game day per 6 seconds, 2x = per 2.5 seconds)
  useEffect(() => {
    if (!hasCompletedOnboarding || simSpeed === 0) return;
    const ms = simSpeed === 2 ? 2500 : 6000;
    const timer = window.setInterval(() => {
      tickDay();
    }, ms);
    return () => window.clearInterval(timer);
  }, [hasCompletedOnboarding, simSpeed, tickDay]);

  return (
    <main className="app-shell">
      <WebGLErrorBoundary>
        <TerritoryCanvas ref={canvasRef} />
      </WebGLErrorBoundary>

      <TopBar />
      <BuildDock canvasRef={canvasRef} />

      {/* Modals */}
      <NationDrawer />
      <SovereigntyModal />
      <AIAssistantPanel />
      <WorldMapModal />
      <OnboardingModal />

      {/* Toast Notification Stack */}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast-item"
            onClick={() => dismissToast(t.id)}
            style={{ cursor: 'pointer' }}
          >
            {t.tone === 'success' ? (
              <CheckCircle2 size={16} color="#82d49a" style={{ flexShrink: 0, marginTop: 1 }} />
            ) : t.tone === 'warn' ? (
              <AlertTriangle size={16} color="#f0b662" style={{ flexShrink: 0, marginTop: 1 }} />
            ) : (
              <Info size={16} color="#9bc7d9" style={{ flexShrink: 0, marginTop: 1 }} />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </main>
  );
}

export default App;
