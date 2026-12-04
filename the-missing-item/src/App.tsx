import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Home, Lock } from 'lucide-react';
import { DIFFICULTY_CONFIG } from './config/difficultyConfig.ts';
import { generateMysteryPuzzle } from './engine/puzzleGenerator.ts';
import { calculateSessionCT, calculateSmoothedCT } from './engine/scoring.ts';
import { microAdjustTrialDelta, updateSessionDifficulty } from './services/difficultyService.ts';
import { speechService } from './services/speechService.ts';
import { DEFAULT_SETTINGS, storageService } from './services/storageService.ts';
import type { MysteryPuzzle } from './types/puzzle.ts';
import type { CalibrationData, CaregiverSettings, SessionSummary } from './types/session.ts';
import { CaregiverPINModal } from './components/caregiver/CaregiverPINModal.tsx';
import { CaregiverPortal } from './components/caregiver/CaregiverPortal.tsx';
import { LiveAnnouncer } from './components/common/LiveAnnouncer.tsx';
import { CalibrationBlock } from './components/onboarding/CalibrationBlock.tsx';
import { WelcomeScreen } from './components/onboarding/WelcomeScreen.tsx';
import { ItemIconSvg } from './components/svg/ItemIconSvg.tsx';
import { TrialContainer, type CompletedMysteryMetrics } from './components/trial/TrialContainer.tsx';
import { SessionWrapUp } from './components/wrapup/SessionWrapUp.tsx';

type AppScreen = 'welcome' | 'calibration' | 'trial' | 'wrapup';

export const App: React.FC = () => {
  const [settings, setSettings] = useState<CaregiverSettings>(DEFAULT_SETTINGS);
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(
    () => localStorage.getItem('ca_theme') === 'dark'
  );
  const [screen, setScreen] = useState<AppScreen>('welcome');

  const [delta, setDelta] = useState<number>(DIFFICULTY_CONFIG.INITIAL_DELTA);
  const [prevSmoothedCT, setPrevSmoothedCT] = useState<number | null>(null);
  const [calibration, setCalibration] = useState<CalibrationData>({
    samples: [950, 1000, 1050],
    lambda_ref: 1000,
    sigma_ref: 250,
    completedAt: Date.now(),
  });

  const [sessionId, setSessionId] = useState<string>('');
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [activeDelta, setActiveDelta] = useState<number>(DIFFICULTY_CONFIG.INITIAL_DELTA);
  const [currentPuzzle, setCurrentPuzzle] = useState<MysteryPuzzle | null>(null);
  const [completedMetrics, setCompletedMetrics] = useState<CompletedMysteryMetrics[]>([]);
  const sessionStartRef = useRef<number>(Date.now());

  const [isPinOpen, setIsPinOpen] = useState(false);
  const [isPortalOpen, setIsPortalOpen] = useState(false);

  // Sync CognitiveAssist font size & theme
  useEffect(() => {
    const fontClass = localStorage.getItem('ca_font_size') || 'font-standard';
    document.documentElement.classList.remove('font-standard', 'font-large', 'font-xl');
    document.documentElement.classList.add(fontClass);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('dark-theme', isDarkTheme);
    localStorage.setItem('ca_theme', isDarkTheme ? 'dark' : 'light');
  }, [isDarkTheme]);

  useEffect(() => {
    const loadState = async () => {
      const [storedSettings, storedDelta, storedCal, sessions] = await Promise.all([
        storageService.getSettings(),
        storageService.getCurrentDelta(),
        storageService.getCalibration(),
        storageService.getAllSessions(),
      ]);

      setSettings(storedSettings);
      setDelta(storedDelta);
      setActiveDelta(storedDelta);
      speechService.setEnabled(storedSettings.speechEnabled);

      if (storedCal) setCalibration(storedCal);
      if (sessions.length > 0) {
        setPrevSmoothedCT(sessions[0]!.smoothed_CT_k);
      }
    };
    void loadState();
  }, []);

  const buildPuzzleForTrial = (
    idx: number,
    trialDelta: number,
    activeSessId: string,
    prevItemId?: string
  ) => {
    const seed =
      Math.abs(
        activeSessId.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7) +
          idx * 7919
      ) || 101 + idx;

    return generateMysteryPuzzle({
      seed,
      delta: trialDelta,
      forgetfulNpc: settings.forgetfulNpc,
      excludeItemId: prevItemId,
    });
  };

  const handleStartSession = () => {
    const newSessionId = `tmi_${Date.now()}`;
    setSessionId(newSessionId);
    setCompletedMetrics([]);
    setTrialIndex(0);
    setActiveDelta(delta);
    sessionStartRef.current = Date.now();
    setScreen('calibration');
  };

  const handleCalibrationComplete = (calData: CalibrationData) => {
    setCalibration(calData);
    void storageService.saveCalibration(calData);

    const firstPuzzle = buildPuzzleForTrial(0, delta, sessionId);
    setCurrentPuzzle(firstPuzzle);
    setScreen('trial');
  };

  const finalizeSession = async (allMetrics: CompletedMysteryMetrics[]) => {
    const count = allMetrics.length;
    const trialScores = allMetrics.map((m) => m.s_i);
    const CT_k = calculateSessionCT(trialScores);
    const smoothed_CT_k = calculateSmoothedCT(CT_k, prevSmoothedCT);

    const meanS =
      count > 0 ? allMetrics.reduce((acc, m) => acc + m.S, 0) / count : 1;
    const meanC =
      count > 0 ? allMetrics.reduce((acc, m) => acc + m.C, 0) / count : 1;
    const meanIntrusion =
      count > 0 ? allMetrics.reduce((acc, m) => acc + m.intrusion_rate, 0) / count : 0;

    const supportCount = allMetrics.filter((m) => m.supportTriggered).length;
    const diffUpdate = updateSessionDifficulty({
      delta_k: delta,
      smoothed_CT_k,
      supportTriggeredTrialCount: supportCount,
      totalTrials: count,
    });

    const durationSeconds = Math.max(1, Math.round((Date.now() - sessionStartRef.current) / 1000));
    const summary: SessionSummary = {
      session_id: sessionId,
      timestamp: Date.now(),
      nickname: settings.nickname,
      CT_k: Number(CT_k.toFixed(4)),
      smoothed_CT_k: Number(smoothed_CT_k.toFixed(4)),
      mean_source_accuracy_S: Number(meanS.toFixed(4)),
      mean_recognition_accuracy_C: Number(meanC.toFixed(4)),
      mean_intrusion_rate: Number(meanIntrusion.toFixed(4)),
      delta_k: Number(delta.toFixed(4)),
      delta_next: diffUpdate.delta_next,
      distress_k: diffUpdate.distress_k,
      total_trials: count,
      duration_seconds: durationSeconds,
    };

    await storageService.saveSessionSummary(summary);
    await storageService.saveCurrentDelta(diffUpdate.delta_next);
    setDelta(diffUpdate.delta_next);
    setPrevSmoothedCT(smoothed_CT_k);
    setScreen('wrapup');
  };

  const handleTrialComplete = (metrics: CompletedMysteryMetrics) => {
    const updated = [...completedMetrics, metrics];
    setCompletedMetrics(updated);

    const total = settings.sessionLength;
    const nextIdx = trialIndex + 1;

    if (nextIdx >= total) {
      void finalizeSession(updated);
      return;
    }

    const isFinalTrial = nextIdx === total - 1;
    const nextTrialDelta = microAdjustTrialDelta({
      currentDelta: activeDelta,
      recentTrialScores: updated.map((m) => m.s_i),
      distressTriggeredLast: metrics.supportTriggered,
      isFinalTrial,
    });

    setActiveDelta(nextTrialDelta);
    setTrialIndex(nextIdx);
    setCurrentPuzzle(
      buildPuzzleForTrial(nextIdx, nextTrialDelta, sessionId, currentPuzzle?.item.id)
    );
  };

  const handleOfferEasierMystery = () => {
    const easierDelta = Math.max(0, Number((activeDelta - 0.15).toFixed(2)));
    setActiveDelta(easierDelta);
    setCurrentPuzzle(
      buildPuzzleForTrial(trialIndex + 100, easierDelta, sessionId, currentPuzzle?.item.id)
    );
  };

  const handleToggleSpeech = async () => {
    const nextVal = !settings.speechEnabled;
    speechService.setEnabled(nextVal);
    const updated = await storageService.saveSettings({ speechEnabled: nextVal });
    setSettings(updated);
  };

  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;

  return (
    <div className="tmi-shell">
      <header className="tmi-header" role="banner">
        <div className="tmi-header-left">
          {!isEmbedded && (
            <a href="/app" className="tmi-back-btn" title="Back to CognitiveAssist Games Hub">
              <ArrowLeft size={18} />
              <span>Back to Games Hub</span>
            </a>
          )}

          <div className="tmi-brand-wrap">
            <div className="tmi-logo-badge" aria-hidden="true">
              <ItemIconSvg iconKey="magnifier" size={26} />
            </div>
            <span className="tmi-brand-title">The Missing Item</span>
          </div>
        </div>

        <div className="tmi-header-actions">
          <button
            type="button"
            className="tmi-theme-toggle"
            role="switch"
            aria-checked={isDarkTheme}
            aria-label="Toggle dark and light theme"
            onClick={() => setIsDarkTheme((prev) => !prev)}
          >
            <span className="tmi-toggle-track">
              <span aria-hidden="true">☀️</span>
              <span aria-hidden="true">🌙</span>
              <span className="tmi-toggle-thumb" aria-hidden="true">
                {isDarkTheme ? '🌙' : '☀️'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleSpeech()}
            className={`tmi-icon-btn ${settings.speechEnabled ? 'active' : ''}`}
            aria-label={settings.speechEnabled ? 'Mute voice read-aloud' : 'Enable voice read-aloud'}
          >
            <span>{settings.speechEnabled ? 'Voice: ON' : 'Voice: OFF'}</span>
          </button>

          {screen !== 'welcome' && (
            <button
              type="button"
              onClick={() => setScreen('welcome')}
              className="tmi-icon-btn"
              aria-label="Return to Start"
              title="Return to Start"
            >
              <Home size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsPinOpen(true)}
            className="tmi-icon-btn"
            aria-label="Caregiver and clinician panel"
            title="Caregiver & Research Panel"
          >
            <Lock size={16} />
          </button>
        </div>
      </header>

      <main className="tmi-main" role="main">
        <LiveAnnouncer />

        {screen === 'welcome' && (
          <WelcomeScreen
            sessionLength={settings.sessionLength}
            onStartSession={handleStartSession}
          />
        )}

        {screen === 'calibration' && (
          <CalibrationBlock onComplete={handleCalibrationComplete} />
        )}

        {screen === 'trial' && currentPuzzle && (
          <TrialContainer
            sessionId={sessionId}
            trialIndex={trialIndex}
            totalTrials={settings.sessionLength}
            puzzle={currentPuzzle}
            lambdaRef={calibration.lambda_ref}
            sigmaRef={calibration.sigma_ref}
            recentTrialScores={completedMetrics.map((m) => m.s_i)}
            sessionStartTime={sessionStartRef.current}
            onTrialComplete={handleTrialComplete}
            onFinishEarly={() => void finalizeSession(completedMetrics)}
            onOfferEasierMystery={handleOfferEasierMystery}
          />
        )}

        {screen === 'wrapup' && (
          <SessionWrapUp
            solvedCount={completedMetrics.length || settings.sessionLength}
            totalTrials={settings.sessionLength}
            onRestart={handleStartSession}
          />
        )}
      </main>

      <CaregiverPINModal
        isOpen={isPinOpen}
        correctPin={settings.pin}
        onClose={() => setIsPinOpen(false)}
        onAuthenticated={() => setIsPortalOpen(true)}
      />

      <CaregiverPortal
        isOpen={isPortalOpen}
        settings={settings}
        onClose={() => setIsPortalOpen(false)}
        onSettingsUpdated={(updated) => {
          setSettings(updated);
          speechService.setEnabled(updated.speechEnabled);
        }}
      />

      <footer className="tmi-footer" role="contentinfo">
        Research prototype. Not a medical device. Not for diagnosis or treatment.
      </footer>
    </div>
  );
};

export default App;
