import React, { useState, useEffect } from 'react';
import { WelcomeScreen } from './components/onboarding/WelcomeScreen.tsx';
import { CalibrationBlock } from './components/calibration/CalibrationBlock.tsx';
import { TrialContainer } from './components/trial/TrialContainer.tsx';
import { SessionWrapUp } from './components/wrapup/SessionWrapUp.tsx';
import { LiveAnnouncer } from './components/common/LiveAnnouncer.tsx';
import { storageService } from './services/storageService.ts';
import { speechService } from './services/speechService.ts';
import {
  calculateSessionCT,
  calculateSmoothedCT,
} from './services/scoring.ts';
import { computeSessionDifficultyUpdate } from './services/difficulty.ts';
import { DEFAULT_ROUTINES } from './config/defaultRoutines.ts';
import { DIFFICULTY_CONFIG } from './config/difficultyConfig.ts';
import type { CaregiverSettings, SessionSummary } from './types/session.ts';
import type { TrialResult, TrialEvent } from './types/trial.ts';

type AppScreen = 'welcome' | 'calibration' | 'trials' | 'wrapup';

function mapPortalFontToMrb(portalFont: string | null): 'normal' | 'large' | 'extralarge' {
  if (portalFont === 'font-large') return 'large';
  if (portalFont === 'font-xl') return 'extralarge';
  return 'normal';
}

function syncWithParentPortal() {
  let theme: 'warm' | 'dark' = 'warm';
  let fontSize: 'normal' | 'large' | 'extralarge' = mapPortalFontToMrb(
    localStorage.getItem('ca_font_size')
  );
  let speechEnabled = true;

  try {
    const parentWin = window.parent as Window & { audioNarrationEnabled?: boolean };
    if (parentWin && parentWin !== window && parentWin.document?.body) {
      const parentBody = parentWin.document.body;
      theme = parentBody.classList.contains('dark-theme') ? 'dark' : 'warm';
      if (parentBody.classList.contains('font-xl')) fontSize = 'extralarge';
      else if (parentBody.classList.contains('font-large')) fontSize = 'large';
      else if (parentBody.classList.contains('font-standard')) fontSize = 'normal';

      if (typeof parentWin.audioNarrationEnabled === 'boolean') {
        speechEnabled = parentWin.audioNarrationEnabled;
      }
    }
  } catch {
    // Standalone / cross-origin fallback
  }

  document.documentElement.setAttribute('data-font-size', fontSize);
  document.body.setAttribute('data-font-size', fontSize);
  document.body.setAttribute('data-theme', theme);
  speechService.setEnabled(speechEnabled);
}

export const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>('welcome');
  const [settings, setSettings] = useState<CaregiverSettings>({
    pin: DIFFICULTY_CONFIG.DEFAULT_CAREGIVER_PIN,
    nickname: 'Participant',
    fontSize: 'normal',
    contrastTheme: 'warm',
    speechEnabled: true,
    sessionLength: DIFFICULTY_CONFIG.DEFAULT_SESSION_TRIALS,
    activeRoutineIds: DEFAULT_ROUTINES.map((r) => r.id),
    locale: 'en',
  });

  const [currentDelta, setCurrentDelta] = useState<number>(DIFFICULTY_CONFIG.INITIAL_DELTA);
  const [lambdaRef, setLambdaRef] = useState<number>(1400);

  // Active Session state
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [sessionStartTime, setSessionStartTime] = useState<number>(Date.now());
  const [completedTrialsCount, setCompletedTrialsCount] = useState<number>(0);

  // Initialize from local storage & stay synced with CognitiveAssist portal settings
  useEffect(() => {
    const initApp = async () => {
      const storedSettings = await storageService.getCaregiverSettings();
      const storedDelta = await storageService.getCurrentDelta();
      const storedCalibration = await storageService.getCalibration();

      setSettings(storedSettings);
      setCurrentDelta(storedDelta);
      if (storedCalibration) {
        setLambdaRef(storedCalibration.lambda_ref);
      }

      syncWithParentPortal();
    };

    initApp();

    // Observe parent portal theme/font/voice changes live while embedded in iframe
    let observer: MutationObserver | null = null;
    let pollId: number | null = null;
    try {
      const parentWin = window.parent as Window & { audioNarrationEnabled?: boolean };
      if (parentWin && parentWin !== window && parentWin.document?.body) {
        observer = new MutationObserver(() => syncWithParentPortal());
        observer.observe(parentWin.document.body, {
          attributes: true,
          attributeFilter: ['class'],
        });
        pollId = window.setInterval(syncWithParentPortal, 1200);
      }
    } catch {
      // Ignore cross-origin
    }

    return () => {
      if (observer) observer.disconnect();
      if (pollId !== null) window.clearInterval(pollId);
    };
  }, []);

  const handleStartCalibration = () => {
    setScreen('calibration');
  };

  const handleCalibrationComplete = (measuredLambdaRef: number) => {
    setLambdaRef(measuredLambdaRef);
    const newSessionId = `sess_${Date.now()}`;
    setActiveSessionId(newSessionId);
    setSessionStartTime(Date.now());
    setScreen('trials');
  };

  const handleSessionComplete = async (
    trialResults: TrialResult[],
    trialEvents: TrialEvent[]
  ) => {
    setCompletedTrialsCount(trialResults.length);

    const trialScores = trialResults.map((r) => r.s_i);
    const CT_k = calculateSessionCT(trialScores);

    const previousSessions = await storageService.getAllSessions();
    const prevSmoothedCT =
      previousSessions.length > 0 ? previousSessions[0].smoothed_CT_k : null;

    const smoothed_CT_k = calculateSmoothedCT(CT_k, prevSmoothedCT);

    const distressCount = trialResults.filter((r) => r.distressTriggered).length;
    const distressRate = trialResults.length > 0 ? distressCount / trialResults.length : 0;

    const updateResult = computeSessionDifficultyUpdate(
      currentDelta,
      smoothed_CT_k,
      distressRate
    );

    await storageService.saveCurrentDelta(updateResult.delta_next);
    setCurrentDelta(updateResult.delta_next);

    const durationSeconds = Math.max(1, Math.round((Date.now() - sessionStartTime) / 1000));
    const sessionSummary: SessionSummary = {
      session_id: activeSessionId,
      timestamp: Date.now(),
      nickname: settings.nickname,
      CT_k: Number(CT_k.toFixed(4)),
      smoothed_CT_k: Number(smoothed_CT_k.toFixed(4)),
      delta_k: Number(currentDelta.toFixed(4)),
      delta_next: updateResult.delta_next,
      distress_k: updateResult.distress_k,
      total_trials: trialResults.length,
      duration_seconds: durationSeconds,
      trial_events: trialEvents,
    };

    await storageService.saveSessionSummary(sessionSummary);
    setScreen('wrapup');
  };

  const activeRoutines = DEFAULT_ROUTINES.filter((r) =>
    settings.activeRoutineIds.includes(r.id)
  );
  const selectedRoutines = activeRoutines.length > 0 ? activeRoutines : DEFAULT_ROUTINES;

  return (
    <div className="app-container">
      {/* Top Speech Caption Banner */}
      <div style={{ maxWidth: '920px', width: '100%', margin: '0 auto', padding: '0 var(--space-md)' }}>
        <LiveAnnouncer />
      </div>

      {screen === 'welcome' && (
        <WelcomeScreen
          sessionLength={settings.sessionLength}
          onStartCalibration={handleStartCalibration}
        />
      )}

      {screen === 'calibration' && (
        <CalibrationBlock onComplete={handleCalibrationComplete} />
      )}

      {screen === 'trials' && (
        <TrialContainer
          sessionId={activeSessionId}
          totalTrials={settings.sessionLength}
          activeRoutines={selectedRoutines}
          initialDelta={currentDelta}
          lambdaRef={lambdaRef}
          onSessionComplete={handleSessionComplete}
        />
      )}

      {screen === 'wrapup' && (
        <SessionWrapUp
          completedTrialsCount={completedTrialsCount}
          totalTrialsCount={settings.sessionLength}
          onRestart={handleStartCalibration}
          onReturnHome={() => setScreen('welcome')}
        />
      )}
    </div>
  );
};

export default App;
