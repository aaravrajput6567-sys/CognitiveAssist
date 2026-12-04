import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Home, Lock } from 'lucide-react';
import { DIFFICULTY_CONFIG } from './config/difficultyConfig.ts';
import { microAdjustTrialDelta, updateSessionDifficulty } from './engine/difficultyService.ts';
import { calculateSessionCT, calculateSmoothedCT } from './engine/scoring.ts';
import { generateStoryTrial } from './engine/storyGenerator.ts';
import { speechService } from './services/speechService.ts';
import { DEFAULT_SETTINGS, storageService } from './services/storageService.ts';
import type { CalibrationData, CaregiverSettings, SessionSummary, StoredRecallPrompt } from './types/session.ts';
import type { InstantiatedStory } from './types/story.ts';
import { CaregiverPINModal } from './components/caregiver/CaregiverPINModal.tsx';
import { CaregiverPortal } from './components/caregiver/CaregiverPortal.tsx';
import { LiveAnnouncer } from './components/common/LiveAnnouncer.tsx';
import { CalibrationBlock } from './components/onboarding/CalibrationBlock.tsx';
import { NextSessionRecallStep } from './components/onboarding/NextSessionRecallStep.tsx';
import { WelcomeScreen } from './components/onboarding/WelcomeScreen.tsx';
import { TrialContainer, type CompletedStoryMetrics } from './components/trial/TrialContainer.tsx';
import { SessionWrapUp } from './components/wrapup/SessionWrapUp.tsx';

type AppScreen = 'welcome' | 'prev_recall' | 'calibration' | 'trial' | 'wrapup';

function avgNullable(vals: Array<number | null>): number | null {
  const present = vals.filter((v): v is number => v !== null);
  if (present.length === 0) return null;
  return Number((present.reduce((a, b) => a + b, 0) / present.length).toFixed(4));
}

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
  const [pendingRecallPrompts, setPendingRecallPrompts] = useState<StoredRecallPrompt[]>([]);

  const [sessionId, setSessionId] = useState<string>('');
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [activeDelta, setActiveDelta] = useState<number>(DIFFICULTY_CONFIG.INITIAL_DELTA);
  const [currentStory, setCurrentStory] = useState<InstantiatedStory | null>(null);
  const [completedMetrics, setCompletedMetrics] = useState<CompletedStoryMetrics[]>([]);
  const sessionStartRef = useRef<number>(Date.now());

  const [isPinOpen, setIsPinOpen] = useState(false);
  const [isPortalOpen, setIsPortalOpen] = useState(false);

  // Sync CognitiveAssist font scale & theme automatically (no intrusive startup wizard)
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
      const [storedSettings, storedDelta, storedCal, sessions, storedRecall] = await Promise.all([
        storageService.getSettings(),
        storageService.getCurrentDelta(),
        storageService.getCalibration(),
        storageService.getAllSessions(),
        storageService.getPendingNextSessionRecall(),
      ]);

      setSettings(storedSettings);
      setDelta(storedDelta);
      setActiveDelta(storedDelta);
      speechService.setEnabled(storedSettings.speechEnabled);

      if (storedCal) setCalibration(storedCal);
      if (sessions.length > 0) {
        setPrevSmoothedCT(sessions[0]!.smoothed_CT_k);
      }
      setPendingRecallPrompts(storedRecall);
    };
    void loadState();
  }, []);

  const buildStoryForTrial = (
    idx: number,
    trialDelta: number,
    activeSessId: string,
    excludeSkeletonId?: string
  ) => {
    const seed =
      Math.abs(
        activeSessId.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 11) +
          idx * 7919
      ) || 202 + idx;

    return generateStoryTrial({
      seed,
      delta: trialDelta,
      locale: settings.locale,
      excludeSkeletonId,
    });
  };

  const handleStartSession = () => {
    const newSessionId = `sw_${Date.now()}`;
    setSessionId(newSessionId);
    setCompletedMetrics([]);
    setTrialIndex(0);
    setActiveDelta(delta);
    sessionStartRef.current = Date.now();

    if (settings.nextSessionRecall && pendingRecallPrompts.length > 0) {
      setScreen('prev_recall');
    } else {
      setScreen('calibration');
    }
  };

  const handleCalibrationComplete = (calData: CalibrationData) => {
    setCalibration(calData);
    void storageService.saveCalibration(calData);

    const firstStory = buildStoryForTrial(0, delta, sessionId);
    setCurrentStory(firstStory);
    setScreen('trial');
  };

  const finalizeSession = async (allMetrics: CompletedStoryMetrics[]) => {
    const count = allMetrics.length;
    const trialScores = allMetrics.map((m) => m.s_i);
    const CT_k = calculateSessionCT(trialScores);
    const smoothed_CT_k = calculateSmoothedCT(CT_k, prevSmoothedCT);

    const meanD = count > 0 ? allMetrics.reduce((acc, m) => acc + m.D, 0) / count : 1;
    const meanO = avgNullable(allMetrics.map((m) => m.O));
    const meanPatientAcc = avgNullable(allMetrics.map((m) => m.patient_origin_accuracy));
    const meanStorytellerAcc = avgNullable(allMetrics.map((m) => m.storyteller_origin_accuracy));
    const meanIntrusion =
      count > 0 ? allMetrics.reduce((acc, m) => acc + m.intrusion_rate, 0) / count : 0;
    const llmUsedTrials = allMetrics.filter((m) => m.realisation_mode === 'llm').length;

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
      mean_recognition_D: Number(meanD.toFixed(4)),
      mean_order_O: meanO,
      patient_origin_accuracy: meanPatientAcc,
      storyteller_origin_accuracy: meanStorytellerAcc,
      mean_intrusion_rate: Number(meanIntrusion.toFixed(4)),
      delta_k: Number(delta.toFixed(4)),
      delta_next: diffUpdate.delta_next,
      distress_k: diffUpdate.distress_k,
      total_trials: count,
      duration_seconds: durationSeconds,
      llm_used_trials: llmUsedTrials,
    };

    await storageService.saveSessionSummary(summary);
    await storageService.saveCurrentDelta(diffUpdate.delta_next);

    const lastPrompts = allMetrics[allMetrics.length - 1]?.recallPrompts ?? [];
    await storageService.saveNextSessionRecall(lastPrompts);
    setPendingRecallPrompts(lastPrompts);

    setDelta(diffUpdate.delta_next);
    setPrevSmoothedCT(smoothed_CT_k);
    setScreen('wrapup');
  };

  const handleTrialComplete = (metrics: CompletedStoryMetrics) => {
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
    setCurrentStory(
      buildStoryForTrial(nextIdx, nextTrialDelta, sessionId, currentStory?.skeletonId)
    );
  };

  const handleOfferEasierStory = () => {
    const easierDelta = Math.max(0, Number((activeDelta - 0.15).toFixed(2)));
    setActiveDelta(easierDelta);
    setCurrentStory(
      buildStoryForTrial(trialIndex + 100, easierDelta, sessionId, currentStory?.skeletonId)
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
    <div className="sw-shell">
      <header className="sw-header" role="banner">
        <div className="sw-header-left">
          {!isEmbedded && (
            <a href="/app" className="sw-back-btn" title="Back to CognitiveAssist Games Hub">
              <ArrowLeft size={18} />
              <span>Back to Games Hub</span>
            </a>
          )}

          <div className="sw-brand-wrap">
            <div className="sw-logo-badge" aria-hidden="true">📖</div>
            <span className="sw-brand-title">Story Weaver</span>
          </div>
        </div>

        <div className="sw-header-actions">
          <button
            type="button"
            className="sw-theme-toggle"
            role="switch"
            aria-checked={isDarkTheme}
            aria-label="Toggle dark and light theme"
            onClick={() => setIsDarkTheme((prev) => !prev)}
          >
            <span className="sw-toggle-track">
              <span aria-hidden="true">☀️</span>
              <span aria-hidden="true">🌙</span>
              <span className="sw-toggle-thumb" aria-hidden="true">
                {isDarkTheme ? '🌙' : '☀️'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleSpeech()}
            className={`sw-icon-btn ${settings.speechEnabled ? 'active' : ''}`}
            aria-label={settings.speechEnabled ? 'Mute voice read-aloud' : 'Enable voice read-aloud'}
          >
            <span>{settings.speechEnabled ? 'Voice: ON' : 'Voice: OFF'}</span>
          </button>

          {screen !== 'welcome' && (
            <button
              type="button"
              onClick={() => setScreen('welcome')}
              className="sw-icon-btn"
              aria-label="Return to Start"
              title="Return to Start"
            >
              <Home size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsPinOpen(true)}
            className="sw-icon-btn"
            aria-label="Caregiver and clinician panel"
            title="Caregiver & Research Panel"
          >
            <Lock size={16} />
          </button>
        </div>
      </header>

      <main className="sw-main" role="main">
        <LiveAnnouncer />

        {screen === 'welcome' && (
          <WelcomeScreen
            sessionLength={settings.sessionLength}
            onStartSession={handleStartSession}
          />
        )}

        {screen === 'prev_recall' && (
          <NextSessionRecallStep
            prompts={pendingRecallPrompts}
            onFinish={() => setScreen('calibration')}
          />
        )}

        {screen === 'calibration' && (
          <CalibrationBlock onComplete={handleCalibrationComplete} />
        )}

        {screen === 'trial' && currentStory && (
          <TrialContainer
            sessionId={sessionId}
            trialIndex={trialIndex}
            totalTrials={settings.sessionLength}
            initialStory={currentStory}
            llmEnabled={settings.llmMode}
            sourceQuestionsEnabled={settings.sourceQuestions}
            lambdaRef={calibration.lambda_ref}
            sigmaRef={calibration.sigma_ref}
            recentTrialScores={completedMetrics.map((m) => m.s_i)}
            sessionStartTime={sessionStartRef.current}
            onTrialComplete={handleTrialComplete}
            onFinishEarly={() => void finalizeSession(completedMetrics)}
            onOfferEasierStory={handleOfferEasierStory}
          />
        )}

        {screen === 'wrapup' && (
          <SessionWrapUp
            storiesToldCount={completedMetrics.length || settings.sessionLength}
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

      <footer className="sw-footer" role="contentinfo">
        Research prototype. Not a medical device. Not for diagnosis or treatment.
      </footer>
    </div>
  );
};

export default App;
