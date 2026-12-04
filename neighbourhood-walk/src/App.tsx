/**
 * Neighbourhood Walk - Main Application Container
 * Matched to CognitiveAssist Warm Retro-Flat Design System
 */

import React, { useState, useEffect, useRef } from 'react';
import type { CaregiverSettings, CalibrationData, SessionSummary } from './types/session';
import type { Route, ShortcutProblem, TaskType, TrialScoreResult } from './types/trial';
import type { TownGraph } from './types/graph';
import type { EmotionMetrics } from './types/emotion';
import { DIFFICULTY_CONFIG } from './config/difficultyConfig';
import { ACCESSIBILITY_CONFIG } from './config/accessibilityConfig';
import { createPRNG } from './engine/prng';
import { generateTownGraph } from './engine/townGenerator';
import { generateLearnedRoute, generateRouteWithGuaranteedShortcut } from './engine/routeGenerator';
import { calculateSessionCT, calculateSmoothedCT } from './engine/scoring';
import { updateDifficultyBetweenSessions } from './services/difficultyService';
import { storageService } from './services/storageService';
import { speechService } from './services/speechService';

// UI Components
import { WelcomeScreen } from './components/onboarding/WelcomeScreen';
import { CalibrationBlock } from './components/onboarding/CalibrationBlock';
import { TrialContainer } from './components/trial/TrialContainer';
import { SessionWrapUp } from './components/wrapup/SessionWrapUp';
import { LiveAnnouncer } from './components/common/LiveAnnouncer';
import { ArrowLeft, Home } from 'lucide-react';

type ScreenState = 'welcome' | 'calibration' | 'trial' | 'wrapup';

export const App: React.FC = () => {
  const [settings, setSettings] = useState<CaregiverSettings>({
    pin: '1234',
    nickname: 'Walker',
    accessibility: ACCESSIBILITY_CONFIG.DEFAULT_SETTINGS,
    sessionTrials: 5,
    baselineLambda: null,
  });

  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(
    () => localStorage.getItem('ca_theme') === 'dark'
  );

  // Session State
  const [screen, setScreen] = useState<ScreenState>('welcome');
  const [sessionId, setSessionId] = useState<string>('');
  const [delta, setDelta] = useState<number>(DIFFICULTY_CONFIG.INITIAL_DELTA);
  const [prevSmoothedCT, setPrevSmoothedCT] = useState<number | null>(null);

  // Calibration Baseline
  const [calibrationData, setCalibrationData] = useState<CalibrationData>({
    samples: [600, 650, 700],
    lambda_ref: 650,
    sigma_ref: 150,
  });

  // Trials Loop State
  const [currentTrialIdx, setCurrentTrialIdx] = useState<number>(0);
  const [trialScores, setTrialScores] = useState<TrialScoreResult[]>([]);
  const [supportRulesFiredCount, setSupportRulesFiredCount] = useState<number>(0);

  // Current Generated Trial Data
  const [currentGraph, setCurrentGraph] = useState<TownGraph | null>(null);
  const [currentRoute, setCurrentRoute] = useState<Route | null>(null);
  const [currentShortcut, setCurrentShortcut] = useState<ShortcutProblem | null>(null);
  const [currentTaskType, setCurrentTaskType] = useState<TaskType>('retrace');

  // Live Announcer Text
  const [announcement, setAnnouncement] = useState<string>('');
  const sessionStartTimeRef = useRef<number>(Date.now());

  // Sync font size & theme with CognitiveAssist portal preferences
  useEffect(() => {
    const portalFont = localStorage.getItem('ca_font_size') || 'font-standard';
    document.documentElement.classList.remove('font-standard', 'font-large', 'font-xl');
    document.documentElement.classList.add(portalFont);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('dark-theme', isDarkTheme);
    localStorage.setItem('ca_theme', isDarkTheme ? 'dark' : 'light');
  }, [isDarkTheme]);

  // Load Initial Settings & Difficulty from IndexedDB
  useEffect(() => {
    const initialize = async () => {
      const storedSettings = await storageService.getSettings();
      setSettings(storedSettings);
      speechService.setEnabled(storedSettings.accessibility.speechEnabled);

      const latestSession = await storageService.getLatestSession();
      if (latestSession) {
        setDelta(latestSession.delta_next);
        setPrevSmoothedCT(latestSession.smoothed_CT_k);
      }
    };
    initialize();
  }, []);

  useEffect(() => {
    speechService.setEnabled(settings.accessibility.speechEnabled);
  }, [settings.accessibility.speechEnabled]);

  const handleStartSession = () => {
    const newSessionId = `session_${Date.now()}`;
    setSessionId(newSessionId);
    setTrialScores([]);
    setSupportRulesFiredCount(0);
    setCurrentTrialIdx(0);
    sessionStartTimeRef.current = Date.now();

    if (!settings.baselineLambda) {
      setScreen('calibration');
    } else {
      setCalibrationData({
        samples: [settings.baselineLambda],
        lambda_ref: settings.baselineLambda,
        sigma_ref: Math.round(settings.baselineLambda * 0.35),
      });
      prepareAndStartTrial(0, delta, newSessionId);
    }
  };

  const handleCalibrationComplete = (data: CalibrationData) => {
    setCalibrationData(data);
    const updatedSettings = { ...settings, baselineLambda: data.lambda_ref };
    setSettings(updatedSettings);
    storageService.saveSettings(updatedSettings);

    prepareAndStartTrial(0, delta, sessionId);
  };

  const prepareAndStartTrial = (trialIndex: number, currentDelta: number, activeSessionId: string) => {
    const totalSessionTrials = settings.sessionTrials || 5;
    const isFinalTrial = trialIndex === totalSessionTrials - 1;
    const effectiveDelta = isFinalTrial ? 0.15 : currentDelta;

    const seed = Math.abs(
      (activeSessionId.split('').reduce((a, b) => a + b.charCodeAt(0), 0) * 10007 + trialIndex * 7919) %
        2147483647
    );
    const rng = createPRNG(seed);

    const dim = DIFFICULTY_CONFIG.getGridDimension(effectiveDelta);
    const townGraph = generateTownGraph(dim, seed);
    const decisionPointsL = DIFFICULTY_CONFIG.getDecisionPoints(effectiveDelta);

    const isShortcutTrial =
      !isFinalTrial &&
      effectiveDelta >= 0.50 &&
      rng() < DIFFICULTY_CONFIG.getShortcutProbability(effectiveDelta);

    if (isShortcutTrial) {
      const { route, shortcut } = generateRouteWithGuaranteedShortcut(townGraph, decisionPointsL, rng);
      setCurrentGraph(townGraph);
      setCurrentRoute(route);
      setCurrentShortcut(shortcut);
      setCurrentTaskType('shortcut');
    } else {
      const route = generateLearnedRoute(townGraph, decisionPointsL, rng);
      setCurrentGraph(townGraph);
      setCurrentRoute(route);
      setCurrentShortcut(null);
      setCurrentTaskType('retrace');
    }

    setCurrentTrialIdx(trialIndex);
    setAnnouncement(`Starting Walk ${trialIndex + 1} of ${totalSessionTrials}`);
    setScreen('trial');
  };

  const handleTrialComplete = (scoreResult: TrialScoreResult, emotion: EmotionMetrics) => {
    const updatedScores = [...trialScores, scoreResult];
    setTrialScores(updatedScores);

    if (scoreResult.max_hint_level > 0 || emotion.state === 'anxious' || emotion.state === 'frustrated') {
      setSupportRulesFiredCount((prev) => prev + 1);
    }

    const totalSessionTrials = settings.sessionTrials || 5;
    const nextTrialIndex = currentTrialIdx + 1;

    if (nextTrialIndex < totalSessionTrials) {
      prepareAndStartTrial(nextTrialIndex, delta, sessionId);
    } else {
      finishSession(updatedScores);
    }
  };

  const finishSession = async (allTrialScores: TrialScoreResult[]) => {
    const numericScores = allTrialScores.map((s) => s.score_s_i);
    const CT_k = calculateSessionCT(numericScores);
    const smoothed_CT_k = calculateSmoothedCT(CT_k, prevSmoothedCT);

    const diffResult = updateDifficultyBetweenSessions({
      delta_k: delta,
      smoothed_CT_k,
      supportRuleFiredTrialCount: supportRulesFiredCount,
      totalTrials: allTrialScores.length,
    });

    const summary: SessionSummary = {
      session_id: sessionId,
      timestamp: Date.now(),
      CT_k,
      smoothed_CT_k,
      delta_k: delta,
      delta_next: diffResult.delta_next,
      distress_k: diffResult.distress_k,
      trial_count: allTrialScores.length,
      completed: true,
    };

    await storageService.saveSessionSummary(summary);
    setDelta(diffResult.delta_next);
    setPrevSmoothedCT(smoothed_CT_k);
    setScreen('wrapup');
  };

  const handleSpeechToggle = () => {
    const updated = {
      ...settings,
      accessibility: {
        ...settings.accessibility,
        speechEnabled: !settings.accessibility.speechEnabled,
      },
    };
    setSettings(updated);
    storageService.saveSettings(updated);
  };

  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
  const themeClass = isDarkTheme ? 'theme-high-contrast-dark' : 'theme-warm-light';

  return (
    <div className={`min-h-screen flex flex-col ${themeClass} ca-app-shell`}>
      {/* CognitiveAssist-Unified Sticky Header */}
      <header className="ca-app-header" role="banner">
        <div className="ca-header-left">
          {!isEmbedded && (
            <a href="/app" className="ca-back-hub-btn" title="Back to CognitiveAssist Games Hub">
              <ArrowLeft size={18} />
              <span>Back to Games Hub</span>
            </a>
          )}

          <div className="ca-brand-wrap">
            <div className="ca-logo-badge" aria-hidden="true">🧭</div>
            <div>
              <span className="ca-brand-title">Neighbourhood Walk</span>
              {screen === 'trial' && (
                <span className="ca-walk-pill">
                  Walk {currentTrialIdx + 1} of {settings.sessionTrials || 5}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="ca-header-actions">
          <button
            type="button"
            className="ca-theme-toggle"
            role="switch"
            aria-checked={isDarkTheme}
            aria-label="Toggle dark and light theme"
            onClick={() => setIsDarkTheme((prev) => !prev)}
          >
            <span className="ca-toggle-track">
              <span aria-hidden="true">☀️</span>
              <span aria-hidden="true">🌙</span>
              <span className="ca-toggle-thumb" aria-hidden="true">
                {isDarkTheme ? '🌙' : '☀️'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={handleSpeechToggle}
            className={`ca-icon-btn ${settings.accessibility.speechEnabled ? 'active' : ''}`}
            aria-label={settings.accessibility.speechEnabled ? 'Mute spoken voice' : 'Enable spoken voice'}
          >
            <span>{settings.accessibility.speechEnabled ? 'Voice: ON' : 'Voice: OFF'}</span>
          </button>

          {screen !== 'welcome' && (
            <button
              type="button"
              onClick={() => setScreen('welcome')}
              className="ca-icon-btn"
              aria-label="Return to Walk Start"
              title="Walk Start"
            >
              <Home size={18} />
            </button>
          )}
        </div>
      </header>

      {/* Main Dynamic Stage */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 flex flex-col justify-center" role="main">
        <LiveAnnouncer announcement={announcement} />

        {screen === 'welcome' && (
          <WelcomeScreen
            totalTrials={settings.sessionTrials || 5}
            onStartSession={handleStartSession}
          />
        )}

        {screen === 'calibration' && (
          <CalibrationBlock onComplete={handleCalibrationComplete} />
        )}

        {screen === 'trial' && currentGraph && currentRoute && (
          <TrialContainer
            sessionId={sessionId}
            trialId={currentTrialIdx + 1}
            taskType={currentTaskType}
            delta={delta}
            graph={currentGraph}
            route={currentRoute}
            shortcutProblem={currentShortcut}
            lambdaRef={calibrationData.lambda_ref}
            sigmaRef={calibrationData.sigma_ref}
            encodingView={settings.accessibility.encodingView}
            speechEnabled={settings.accessibility.speechEnabled}
            sessionElapsedSeconds={Math.round((Date.now() - sessionStartTimeRef.current) / 1000)}
            onTrialComplete={handleTrialComplete}
          />
        )}

        {screen === 'wrapup' && (
          <SessionWrapUp
            totalTrials={settings.sessionTrials || 5}
            speechEnabled={settings.accessibility.speechEnabled}
            onRestart={() => setScreen('welcome')}
          />
        )}
      </main>
    </div>
  );
};

export default App;
