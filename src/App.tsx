import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameArenaView } from './components/GameArenaView';
import { LearningLabView } from './components/LearningLabView';
import { MissionSetupView } from './components/MissionSetupView';
import {
  KeyHelpModal,
  MissionEndModal,
  NodeInspectModal,
  PauseModal,
  ProfileModal,
  ShareCertificateModal,
} from './components/Modals';
import { ResultsLeaderboardView } from './components/ResultsLeaderboardView';
import { TopNav } from './components/TopNav';
import {
  CAMPAIGN_LEVELS,
  PondSimulationState,
  buildMissionResultsSummary,
  createInitialPondSimulation,
  getLevelDefinition,
  processTortoiseSelection,
} from './engine/MinHeapEngine';
import { soundManager } from './engine/SoundManager';
import {
  AudioSettings,
  GameResultsSummary,
  LeaderboardEntry,
  LogEntry,
  MissionConfig,
  TortoiseEntity,
  ViewId,
} from './types/game';

const LEADERBOARD_STORAGE_KEY = 'tortoise_lake_leaderboard_v1';

const SEEDED_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'seed-1',
    name: 'Algorist_Ada',
    score: 5420,
    difficulty: 'expert',
    tortoiseCount: 10,
    accuracyPct: 100,
    timestamp: Date.now() - 86400_000 * 3,
  },
  {
    id: 'seed-2',
    name: 'TuringTurtle',
    score: 4890,
    difficulty: 'expert',
    tortoiseCount: 8,
    accuracyPct: 100,
    timestamp: Date.now() - 86400_000 * 2,
  },
  {
    id: 'seed-3',
    name: 'HeapMaster99',
    score: 4310,
    difficulty: 'intermediate',
    tortoiseCount: 6,
    accuracyPct: 95,
    timestamp: Date.now() - 86400_000,
  },
  {
    id: 'seed-4',
    name: 'BinaryBro_42',
    score: 4195,
    difficulty: 'intermediate',
    tortoiseCount: 6,
    accuracyPct: 92,
    timestamp: Date.now() - 43200_000,
  },
  {
    id: 'seed-5',
    name: 'PondCadet_07',
    score: 3640,
    difficulty: 'beginner',
    tortoiseCount: 6,
    accuracyPct: 100,
    timestamp: Date.now() - 21600_000,
  },
];

function loadInitialLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return SEEDED_LEADERBOARD;
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEEDED_LEADERBOARD;
    return parsed;
  } catch {
    return SEEDED_LEADERBOARD;
  }
}

function nowTimeTag(): string {
  const d = new Date();
  return [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => n.toString().padStart(2, '0'))
    .join(':');
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('game-arena');
  const [missionConfig, setMissionConfig] = useState<MissionConfig>({
    levelNumber: 1,
    tortoiseCount: 4,
    difficulty: 'beginner',
    modifiers: {
      bloom: true,
      audio: true,
      heapLogs: true,
      speedrunTimer: false,
    },
  });

  const [sim, setSim] = useState<PondSimulationState>(() =>
    createInitialPondSimulation(4, 'beginner', 1)
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hintedNodeId, setHintedNodeId] = useState<number | null>(null);
  const [ripplePulseCount, setRipplePulseCount] = useState<number>(0);
  const [totalSessionExtracts, setTotalSessionExtracts] = useState<number>(0);

  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    soundManager.getSettings()
  );

  const [bannerFeedback, setBannerFeedback] = useState<{
    type: 'alert' | 'success' | 'error';
    title: string;
    text: string;
  }>(() => ({
    type: 'alert',
    title: 'HUNTER ALERT',
    text: 'Hunter approaching Main Tortoise #1. Click the closest candidate tortoise (Min-Heap Root) to intercept!',
  }));

  const [logs, setLogs] = useState<LogEntry[]>(() => [
    {
      id: 'init-1',
      time: nowTimeTag(),
      message: 'Initialized Level 1 (Shallow Cove) Binary Min-Heap with 4 candidate tortoises.',
      type: 'sys',
    },
    {
      id: 'init-2',
      time: nowTimeTag(),
      message: 'Hunter radar locked onto Main Target #1. Awaiting ExtractMin().',
      type: 'warn',
    },
  ]);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(loadInitialLeaderboard);
  const [latestResult, setLatestResult] = useState<GameResultsSummary | null>(null);
  const [endModalResult, setEndModalResult] = useState<GameResultsSummary | null>(null);

  // Modals & UI toggles
  const [keyHelpOpen, setKeyHelpOpen] = useState<boolean>(false);
  const [profileOpen, setProfileOpen] = useState<boolean>(false);
  const [inspectedNode, setInspectedNode] = useState<TortoiseEntity | null>(null);
  const [shareCertResult, setShareCertResult] = useState<GameResultsSummary | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Auto-complete timer ref
  const autoRunRef = useRef<number | null>(null);
  const simRef = useRef(sim);
  simRef.current = sim;
  const elapsedRef = useRef(elapsedSeconds);
  elapsedRef.current = elapsedSeconds;

  const stopAutoRun = useCallback(() => {
    if (autoRunRef.current !== null) {
      window.clearInterval(autoRunRef.current);
      autoRunRef.current = null;
    }
  }, []);

  const appendLog = useCallback((message: string, type: LogEntry['type']) => {
    setLogs((prev) => [
      ...prev.slice(-39),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: nowTimeTag(),
        message,
        type,
      },
    ]);
  }, []);

  // Unlock Web Audio ambient hum gently on first user gesture
  useEffect(() => {
    const unlockAudio = () => {
      if (missionConfig.modifiers.audio && !audioSettings.muted) {
        soundManager.startAmbient();
      }
      window.removeEventListener('pointerdown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, [missionConfig.modifiers.audio, audioSettings.muted]);

  // Persist leaderboard changes
  useEffect(() => {
    try {
      window.localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(leaderboard));
    } catch {
      // Ignore storage quota errors
    }
  }, [leaderboard]);

  // Sync fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Simulation 1-second timer
  useEffect(() => {
    if (activeView !== 'game-arena' || isPaused || endModalResult) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeView, isPaused, endModalResult]);

  // Clean up auto-run if leaving arena or pausing
  useEffect(() => {
    if (activeView !== 'game-arena' || isPaused || endModalResult) {
      stopAutoRun();
    }
  }, [activeView, isPaused, endModalResult, stopAutoRun]);

  const handleUpdateAudio = useCallback((next: Partial<AudioSettings>) => {
    const updated = soundManager.updateSettings(next);
    setAudioSettings(updated);
    if (!updated.muted) {
      soundManager.startAmbient();
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    handleUpdateAudio({ muted: !audioSettings.muted });
  }, [audioSettings.muted, handleUpdateAudio]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const startNewMission = useCallback(
    (cfg: MissionConfig = missionConfig) => {
      stopAutoRun();
      const freshSim = createInitialPondSimulation(
        cfg.tortoiseCount,
        cfg.difficulty,
        cfg.levelNumber
      );
      setSim(freshSim);
      setElapsedSeconds(0);
      setIsPaused(false);
      setHintedNodeId(null);
      setEndModalResult(null);
      setRipplePulseCount((p) => p + 1);
      setActiveView('game-arena');
      soundManager.play('splash');

      const root = freshSim.minHeap[0];
      setBannerFeedback({
        type: 'alert',
        title: `LVL ${freshSim.levelNumber} LIVE`,
        text:
          cfg.difficulty === 'beginner' && root
            ? `${freshSim.levelName}: Click Tortoise #${root.id} (${root.distanceToHunter}px) to extract Min-Heap root & shield #1!`
            : `${freshSim.levelName}: Estimate the nearest tortoise to the Hunter across ${cfg.tortoiseCount} active nodes!`,
      });
      setLogs([
        {
          id: `start-${Date.now()}`,
          time: nowTimeTag(),
          message: `Level ${freshSim.levelNumber} (${freshSim.levelName}) initialized: ${cfg.tortoiseCount} nodes · ${cfg.difficulty.toUpperCase()} protocol.`,
          type: 'sys',
        },
      ]);
    },
    [missionConfig, stopAutoRun]
  );

  const handleSelectLevel = useCallback(
    (levelNum: number) => {
      const lvl = getLevelDefinition(levelNum);
      const nextConfig: MissionConfig = {
        ...missionConfig,
        levelNumber: lvl.levelNumber,
        tortoiseCount: lvl.tortoiseCount,
        difficulty: lvl.difficulty,
      };
      setMissionConfig(nextConfig);
      startNewMission(nextConfig);
    },
    [missionConfig, startNewMission]
  );

  const handlePlayNextLevel = useCallback(() => {
    const currentLvl = endModalResult?.levelNumber ?? latestResult?.levelNumber ?? missionConfig.levelNumber;
    const nextLvl = currentLvl < CAMPAIGN_LEVELS.length ? currentLvl + 1 : 1;
    handleSelectLevel(nextLvl);
  }, [endModalResult?.levelNumber, latestResult?.levelNumber, missionConfig.levelNumber, handleSelectLevel]);

  const finalizeMission = useCallback(
    (finalSim: PondSimulationState, outcome: 'victory' | 'game_over', reason: string) => {
      stopAutoRun();
      const summary = buildMissionResultsSummary(
        finalSim,
        outcome,
        elapsedRef.current,
        reason
      );
      setLatestResult(summary);
      setEndModalResult(summary);
      soundManager.play(outcome === 'victory' ? 'victory' : 'gameOver');

      setLeaderboard((prev) => {
        const cleared = prev.map((e) => ({ ...e, isLatestRun: false }));
        const newEntry: LeaderboardEntry = {
          id: summary.id,
          name: 'YOU (Algorist)',
          score: summary.finalScore,
          difficulty: summary.difficulty,
          tortoiseCount: summary.tortoiseCount,
          accuracyPct: summary.accuracyPct,
          isUser: true,
          isLatestRun: true,
          timestamp: summary.timestamp,
        };
        return [...cleared, newEntry].sort((a, b) => b.score - a.score).slice(0, 20);
      });
    },
    [stopAutoRun]
  );

  const handleSelectTortoise = useCallback(
    (selectedId: number) => {
      if (isPaused || endModalResult) return;

      const current = simRef.current;
      const result = processTortoiseSelection(current, selectedId);

      if (result.outcome === 'ignored') {
        soundManager.play('click');
        setBannerFeedback({
          type: 'alert',
          title: 'INSPECT',
          text: result.message,
        });
        return;
      }

      setSim(result.nextSim);
      simRef.current = result.nextSim;
      setHintedNodeId(null);
      setRipplePulseCount((p) => p + 1);

      if (result.outcome === 'correct') {
        soundManager.play('extract');
        setTotalSessionExtracts((c) => c + 1);
        setBannerFeedback({
          type: 'success',
          title: 'EXTRACT-MIN OK',
          text: result.message,
        });
        appendLog(
          `Round ${current.round}: Extracted #${result.extractedNodeId} (+${result.pointsEarned} pts).`,
          'success'
        );
      } else if (result.outcome === 'victory') {
        setTotalSessionExtracts((c) => c + 1);
        setBannerFeedback({
          type: 'success',
          title: 'VICTORY',
          text: result.message,
        });
        appendLog(
          `Final Round ${current.round}: Extracted #${result.extractedNodeId}. All tortoises safe!`,
          'success'
        );
        finalizeMission(result.nextSim, 'victory', result.message);
      } else if (result.outcome === 'wrong') {
        soundManager.play('error');
        setBannerFeedback({
          type: 'error',
          title: 'INVARIANT VIOLATION',
          text: result.message,
        });
        appendLog(result.message, 'error');
      } else if (result.outcome === 'game_over') {
        setBannerFeedback({
          type: 'error',
          title: 'DEFENSE BREACHED',
          text: result.message,
        });
        appendLog(result.message, 'error');
        finalizeMission(result.nextSim, 'game_over', result.message);
      }
    },
    [isPaused, endModalResult, appendLog, finalizeMission]
  );

  const handleStepExecution = useCallback(() => {
    const root = simRef.current.minHeap[0];
    if (!root || isPaused || endModalResult) return;
    handleSelectTortoise(root.id);
  }, [handleSelectTortoise, isPaused, endModalResult]);

  const handleAutoCompleteRun = useCallback(() => {
    if (isPaused || endModalResult) return;
    if (autoRunRef.current !== null) {
      stopAutoRun();
      return;
    }
    // Step immediately once, then interval through remaining rounds
    const firstRoot = simRef.current.minHeap[0];
    if (firstRoot) {
      handleSelectTortoise(firstRoot.id);
    }
    autoRunRef.current = window.setInterval(() => {
      const nextRoot = simRef.current.minHeap[0];
      if (!nextRoot) {
        stopAutoRun();
        return;
      }
      handleSelectTortoise(nextRoot.id);
    }, 520);
  }, [isPaused, endModalResult, handleSelectTortoise, stopAutoRun]);

  const handleRequestHint = useCallback(() => {
    if (activeView !== 'game-arena') {
      setActiveView('game-arena');
    }
    if (missionConfig.difficulty === 'expert') {
      soundManager.play('error');
      setBannerFeedback({
        type: 'error',
        title: 'HINTS DISABLED',
        text: 'Expert protocol enforces sudden-death telemetry without algorithmic hints.',
      });
      return;
    }
    const root = simRef.current.minHeap[0];
    if (!root) return;

    soundManager.play('hint');
    setHintedNodeId(root.id);

    if (missionConfig.difficulty === 'intermediate') {
      setSim((prev) => ({
        ...prev,
        score: Math.max(0, prev.score - 25),
        hintsUsed: prev.hintsUsed + 1,
      }));
      appendLog(`Hint invoked (-25 pts): Min-Heap root is #${root.id}.`, 'warn');
    } else {
      setSim((prev) => ({
        ...prev,
        hintsUsed: prev.hintsUsed + 1,
      }));
      appendLog(`Free Hint: Min-Heap root is #${root.id} (${root.distanceToHunter}px).`, 'info');
    }

    setBannerFeedback({
      type: 'alert',
      title: 'ROOT HINT ACTIVE',
      text: `Min-Heap root [i=0] points to Tortoise #${root.id} (${root.distanceToHunter}px). Click it to swap!`,
    });
  }, [activeView, missionConfig.difficulty, appendLog]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.key === 'Escape') {
        if (shareCertResult) {
          setShareCertResult(null);
          return;
        }
        if (inspectedNode) {
          setInspectedNode(null);
          return;
        }
        if (keyHelpOpen) {
          setKeyHelpOpen(false);
          return;
        }
        if (profileOpen) {
          setProfileOpen(false);
          return;
        }
        if (activeView === 'game-arena' && !endModalResult) {
          setIsPaused((p) => !p);
        }
        return;
      }

      if (isInputFocused) return;

      const k = e.key.toLowerCase();
      if (k === 'm') {
        handleToggleMute();
      } else if (k === 'h') {
        handleRequestHint();
      } else if (k === 'f') {
        handleToggleFullscreen();
      } else if (k === 'b') {
        setMissionConfig((prev) => ({
          ...prev,
          modifiers: { ...prev.modifiers, bloom: !prev.modifiers.bloom },
        }));
      } else if (e.code === 'Space' && activeView === 'game-arena') {
        if (!isPaused && !endModalResult && !keyHelpOpen && !profileOpen && !inspectedNode) {
          e.preventDefault();
          handleStepExecution();
        }
      } else if (e.key === 'Enter') {
        if (activeView === 'mission-setup') {
          startNewMission(missionConfig);
        } else if (activeView === 'leaderboard-and-records' && !shareCertResult) {
          handlePlayNextLevel();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeView,
    endModalResult,
    handlePlayNextLevel,
    handleRequestHint,
    handleStepExecution,
    handleToggleFullscreen,
    handleToggleMute,
    inspectedNode,
    isPaused,
    keyHelpOpen,
    missionConfig,
    profileOpen,
    shareCertResult,
    startNewMission,
  ]);

  const bestLeaderboardEntry = useMemo(() => {
    const sorted = [...leaderboard].sort((a, b) => b.score - a.score);
    return sorted[0] ?? { score: 4620, difficulty: 'intermediate', tortoiseCount: 6 };
  }, [leaderboard]);

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] flex flex-col">
      <TopNav
        activeView={activeView}
        onNavigate={(view) => {
          soundManager.play('click');
          setActiveView(view);
        }}
        isMuted={audioSettings.muted}
        onToggleMute={handleToggleMute}
        onTriggerHint={handleRequestHint}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onOpenKeyHelp={() => setKeyHelpOpen(true)}
        onOpenProfile={() => setProfileOpen(true)}
      />

      {/* Main Content Area (pt-28 on <xl due to mobile nav strip, pt-16 on xl+) */}
      <main className="flex-1 w-full pt-28 xl:pt-16">
        {activeView === 'game-arena' && (
          <GameArenaView
            sim={sim}
            config={missionConfig}
            elapsedSeconds={elapsedSeconds}
            isPaused={isPaused}
            hintedNodeId={hintedNodeId}
            bannerFeedback={bannerFeedback}
            logs={logs}
            ripplePulseCount={ripplePulseCount}
            onSelectTortoise={handleSelectTortoise}
            onStepExecution={handleStepExecution}
            onAutoCompleteRun={handleAutoCompleteRun}
            onRequestHint={handleRequestHint}
            onTogglePause={() => setIsPaused((p) => !p)}
            onClearLogs={() => setLogs([])}
            onInspectNode={(node) => {
              soundManager.play('click');
              setInspectedNode(node);
            }}
            onSelectLevel={handleSelectLevel}
          />
        )}

        {activeView === 'mission-setup' && (
          <MissionSetupView
            config={missionConfig}
            audioSettings={audioSettings}
            bestScore={bestLeaderboardEntry.score}
            bestLabel={`(${bestLeaderboardEntry.difficulty} · ${bestLeaderboardEntry.tortoiseCount} Tortoises)`}
            onChangeConfig={(next) => {
              setMissionConfig(next);
            }}
            onUpdateAudio={handleUpdateAudio}
            onStartMission={() => startNewMission(missionConfig)}
            onOpenLab={() => {
              soundManager.play('click');
              setActiveView('dsa-learning-lab');
            }}
          />
        )}

        {activeView === 'dsa-learning-lab' && (
          <LearningLabView
            missionResult={latestResult}
            onBackToArena={() => {
              soundManager.play('click');
              setActiveView('game-arena');
            }}
          />
        )}

        {activeView === 'leaderboard-and-records' && (
          <ResultsLeaderboardView
            result={latestResult}
            leaderboard={leaderboard}
            onReplayLevel={() => startNewMission(missionConfig)}
            onReviewInLab={() => setActiveView('dsa-learning-lab')}
            onShareCertificate={(res) => setShareCertResult(res)}
            onPlayNextMission={handlePlayNextLevel}
          />
        )}
      </main>

      {/* Modals */}
      <KeyHelpModal open={keyHelpOpen} onClose={() => setKeyHelpOpen(false)} />

      <PauseModal
        open={isPaused && activeView === 'game-arena' && !endModalResult}
        round={sim.round}
        elapsedTimeFormatted={formatClock(elapsedSeconds)}
        score={sim.score}
        audioSettings={audioSettings}
        onUpdateAudio={handleUpdateAudio}
        onResume={() => setIsPaused(false)}
        onRestart={() => startNewMission(missionConfig)}
        onGoSetup={() => {
          setIsPaused(false);
          setActiveView('mission-setup');
        }}
      />

      <ProfileModal
        open={profileOpen}
        bestScore={bestLeaderboardEntry.score}
        totalExtracts={totalSessionExtracts}
        onClose={() => setProfileOpen(false)}
      />

      <NodeInspectModal
        node={inspectedNode}
        hideDistance={missionConfig.difficulty !== 'beginner'}
        onClose={() => setInspectedNode(null)}
      />

      <MissionEndModal
        result={endModalResult}
        onViewResults={() => {
          setEndModalResult(null);
          setActiveView('leaderboard-and-records');
        }}
        onNextLevel={handlePlayNextLevel}
        onReplay={() => startNewMission(missionConfig)}
      />

      {shareCertResult && (
        <ShareCertificateModal
          open={true}
          result={shareCertResult}
          onClose={() => setShareCertResult(null)}
        />
      )}

      {/* Persistent Telemetry Footer */}
      <footer className="w-full bg-[#060e20]/95 border-t border-[#222a3d] py-3.5 px-4 lg:px-8 mt-6">
        <div className="max-w-[1720px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2 text-xs font-mono text-[#d8c3ad]">
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <span className="text-[#4fdbc8] font-semibold">STATUS: HEAP_OK</span>
            <span className="text-[#534434]">|</span>
            <span>POND TELEMETRY: ACTIVE (O(log n) SIFT-DOWN ENGINE)</span>
          </div>
          <div className="text-[#a08e7a]">
            Tortoise Lake Systems · Min-Heap &amp; Priority Queue Interactive Simulator
          </div>
        </div>
      </footer>
    </div>
  );
}
