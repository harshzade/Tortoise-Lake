import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  Cpu,
  Crosshair,
  GitBranch,
  History,
  Layers,
  Radar,
  RotateCcw,
  Share2,
  Shield,
  Sliders,
  Sparkles,
  Star,
  Terminal,
  Timer,
  TrendingUp,
  Trophy,
  User,
  XCircle,
} from 'lucide-react';
import { soundManager } from '../engine/SoundManager';
import { Difficulty, GameResultsSummary, LeaderboardEntry } from '../types/game';

interface ResultsLeaderboardViewProps {
  result: GameResultsSummary | null;
  leaderboard: LeaderboardEntry[];
  onReplayLevel: () => void;
  onReviewInLab: () => void;
  onShareCertificate: (res: GameResultsSummary) => void;
  onPlayNextMission: () => void;
}

const FALLBACK_SAMPLE_RESULT: GameResultsSummary = {
  id: 'HEAP-8842',
  levelNumber: 1,
  levelName: 'Shallow Cove',
  sectorCode: 'Sector 01-A',
  status: 'victory',
  finalScore: 4620,
  baseDefenseScore: 2520,
  noHintBonus: 1000,
  speedMultiplierBonus: 1100,
  roundsCompleted: 6,
  totalRounds: 6,
  livesRemaining: 3,
  maxLives: 3,
  difficulty: 'intermediate',
  tortoiseCount: 6,
  telemetry: {
    inserts: 21,
    extracts: 6,
    compares: 22,
    swaps: 8,
  },
  accuracyPct: 100,
  algorithmicRank: 'S+ Grandmaster',
  efficiencyPct: 96,
  hunterInterceptLeftPct: 18.5,
  auditLog: [
    {
      round: 1,
      extractedId: 1,
      minDistance: 142,
      comparedIds: [3, 5],
      swappedWithId: 3,
      timeSpentSec: 4,
      pointsEarned: 580,
      siftDescription: 'Target #3 (dist 142px) -> Min Root',
    },
    {
      round: 2,
      extractedId: 3,
      minDistance: 189,
      comparedIds: [5, 7],
      swappedWithId: 5,
      timeSpentSec: 5,
      pointsEarned: 690,
      siftDescription: 'Target #5 (dist 189px) -> Sift-up',
    },
    {
      round: 3,
      extractedId: 5,
      minDistance: 210,
      comparedIds: [4, 2],
      swappedWithId: 4,
      timeSpentSec: 6,
      pointsEarned: 780,
      siftDescription: 'Target #4 (dist 210px) -> Sift-down (2 lvl)',
    },
    {
      round: 4,
      extractedId: 2,
      minDistance: 245,
      comparedIds: [6],
      swappedWithId: 6,
      timeSpentSec: 4,
      pointsEarned: 860,
      siftDescription: 'Target #6 (dist 245px) -> Single swap',
    },
    {
      round: 5,
      extractedId: 4,
      minDistance: 312,
      comparedIds: [6],
      swappedWithId: 6,
      timeSpentSec: 3,
      pointsEarned: 855,
      siftDescription: 'Promoted #6 -> Heap size 1',
    },
    {
      round: 6,
      extractedId: 6,
      minDistance: 380,
      comparedIds: [],
      swappedWithId: 1,
      timeSpentSec: 3,
      pointsEarned: 855,
      siftDescription: 'Final Target #6 extracted in O(1)',
    },
  ],
  finalHeapDistances: [142, 189, 210, 245, 312, 380],
  elapsedSeconds: 161,
  timestamp: Date.now() - 60_000,
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const ResultsLeaderboardView: React.FC<ResultsLeaderboardViewProps> = ({
  result,
  leaderboard,
  onReplayLevel,
  onReviewInLab,
  onShareCertificate,
  onPlayNextMission,
}) => {
  const [bracketFilter, setBracketFilter] = useState<'all' | Difficulty>('all');
  const [showFullBoard, setShowFullBoard] = useState(false);

  const activeResult = result ?? FALLBACK_SAMPLE_RESULT;
  const isFallbackPreview = result === null;
  const isVictory = activeResult.status === 'victory';

  const starCount = useMemo(() => {
    if (!isVictory) return 1;
    if (activeResult.accuracyPct >= 95 && activeResult.livesRemaining === activeResult.maxLives) {
      return 3;
    }
    if (activeResult.accuracyPct >= 75) return 2;
    return 1;
  }, [isVictory, activeResult.accuracyPct, activeResult.livesRemaining, activeResult.maxLives]);

  const filteredLeaderboard = useMemo(() => {
    const base =
      bracketFilter === 'all'
        ? leaderboard
        : leaderboard.filter((e) => e.difficulty === bracketFilter);
    const sorted = [...base].sort((a, b) => b.score - a.score);
    return showFullBoard ? sorted : sorted.slice(0, 6);
  }, [leaderboard, bracketFilter, showFullBoard]);

  const optimalCompares = Math.max(
    6,
    activeResult.roundsCompleted * Math.max(2, Math.ceil(Math.log2(activeResult.tortoiseCount)))
  );
  const rankShort = activeResult.algorithmicRank.split(' ')[0];
  const rankSubtitle = activeResult.algorithmicRank.split(' ').slice(1).join(' ');

  return (
    <div className="w-full max-w-[1720px] mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      {isFallbackPreview && (
        <div className="w-full bg-[#171f33] border border-[#ffc174]/30 rounded-xl px-4 py-2.5 flex items-center justify-between flex-wrap gap-2 font-mono text-xs">
          <span className="text-[#ffc174]">
            ARCHIVE PREVIEW: Showing benchmark Sector 04-B debrief. Complete a run in Game Arena to
            record your own scorecard.
          </span>
          <button
            type="button"
            onClick={onReplayLevel}
            className="text-[#4fdbc8] hover:underline font-bold cursor-pointer"
          >
            Launch Live Arena →
          </button>
        </div>
      )}

      {/* Top Mission Debrief Hero / Victory Banner */}
      <div className="relative w-full rounded-2xl bg-[#131b2e] border border-[#222a3d] p-6 shadow-xl overflow-hidden">
        <div
          className={`absolute top-0 left-0 right-0 h-1 ${
            isVictory
              ? 'bg-gradient-to-r from-[#4fdbc8] via-[#f59e0b] to-[#4fdbc8]'
              : 'bg-gradient-to-r from-[#ffb4ab] via-[#f59e0b] to-[#ffb4ab]'
          }`}
        />

        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Badge & Mission Text */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="relative w-26 h-26 rounded-full bg-[#2d3449] flex items-center justify-center shadow-lg shrink-0">
              <div className="w-22 h-22 rounded-full bg-[#060e20] flex items-center justify-center border border-[#222a3d]">
                {isVictory ? (
                  <Shield className="w-11 h-11 text-[#ffc174]" />
                ) : (
                  <XCircle className="w-11 h-11 text-[#ffb4ab]" />
                )}
              </div>
              <span
                className={`absolute -bottom-1 font-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                  isVictory
                    ? 'bg-[#4fdbc8] text-[#003f38]'
                    : 'bg-[#ffb4ab] text-[#690005]'
                }`}
              >
                {activeResult.accuracyPct}% OK
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-3 py-0.5 rounded-full bg-[#04b4a2]/20 text-[#4fdbc8] font-mono text-[11px] tracking-widest uppercase">
                  LVL {activeResult.levelNumber} · {activeResult.sectorCode} ({activeResult.levelName})
                </span>
                <span className="px-3 py-0.5 rounded-full bg-[#171f33] text-[#d8c3ad] font-mono text-[11px]">
                  MISSION ID: #{activeResult.id}
                </span>
              </div>

              <h1
                className={`font-display text-3xl lg:text-4xl font-bold tracking-tight ${
                  isVictory ? 'text-[#dae2fd]' : 'text-[#ffb4ab]'
                }`}
              >
                {isVictory ? 'MISSION ACCOMPLISHED!' : 'MISSION TERMINATED'}
              </h1>

              <p className="text-sm text-[#71f8e4]">
                {isVictory
                  ? `All ${activeResult.totalRounds} Tortoises safely navigated & nested at Tortoise Lake.`
                  : activeResult.reason ||
                    `Completed ${activeResult.roundsCompleted}/${activeResult.totalRounds} rounds before heap breach.`}
              </p>

              {/* Star Rating */}
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((idx) => (
                    <Star
                      key={idx}
                      className={`w-6 h-6 ${
                        idx <= starCount
                          ? 'text-[#ffc174] fill-[#ffc174]'
                          : 'text-[#2d3449]'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs text-[#ffddb8] uppercase tracking-wider">
                  {isVictory ? 'Perfect Heap Integrity' : 'Partial Extraction Record'}
                </span>
              </div>
            </div>
          </div>

          {/* Telemetry Score Box */}
          <div className="w-full lg:w-auto flex flex-col sm:flex-row items-center gap-5 bg-[#060e20] border border-[#222a3d] p-4 rounded-2xl shadow-md">
            <div className="flex flex-col text-center sm:text-left pr-0 sm:pr-3">
              <span className="font-mono text-[10px] text-[#d8c3ad] tracking-widest uppercase">
                Computed Score
              </span>
              <div className="font-display text-4xl lg:text-5xl font-bold text-[#ffc174] tracking-tight tabular-nums">
                {activeResult.finalScore.toLocaleString()}
                <span className="text-lg text-[#ffddb8] ml-1.5">PTS</span>
              </div>
              <span className="font-mono text-[11px] text-[#4fdbc8] flex items-center gap-1 justify-center sm:justify-start mt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                {activeResult.finalScore >= 4000
                  ? 'Top 5% Algorist Bracket'
                  : 'Verified Run Telemetry'}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 w-full sm:w-56 font-mono text-xs">
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#222a3d]/70">
                <span className="text-[#d8c3ad]">Base Defense</span>
                <span className="text-[#dae2fd] font-semibold tabular-nums">
                  +{activeResult.baseDefenseScore.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#222a3d]/70">
                <span className="text-[#d8c3ad]">No-Hint Bonus</span>
                <span className="text-[#4fdbc8] font-semibold tabular-nums">
                  +{activeResult.noHintBonus.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#222a3d]/70">
                <span className="text-[#d8c3ad]">Speed Multiplier</span>
                <span className="text-[#ffc174] font-semibold tabular-nums">
                  +{activeResult.speedMultiplierBonus.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Metrics Strip */}
        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#171f33] border border-[#222a3d] p-3 rounded-xl">
          <div className="flex items-center gap-2.5 px-2 py-1">
            <Timer className="w-5 h-5 text-[#4fdbc8] shrink-0" />
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-[#d8c3ad] uppercase">Time</span>
              <span className="font-mono text-sm font-bold text-[#dae2fd] tabular-nums">
                {formatDuration(activeResult.elapsedSeconds)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-2 py-1">
            <Sliders className="w-5 h-5 text-[#ffc174] shrink-0" />
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-[#d8c3ad] uppercase">Difficulty</span>
              <span className="font-mono text-sm font-bold text-[#ffc174] capitalize">
                {activeResult.difficulty}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-2 py-1">
            <Crosshair className="w-5 h-5 text-[#71f8e4] shrink-0" />
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-[#d8c3ad] uppercase">Precision</span>
              <span className="font-mono text-sm font-bold text-[#71f8e4] tabular-nums">
                {activeResult.accuracyPct}% ({activeResult.roundsCompleted}/{activeResult.totalRounds}{' '}
                Picks)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-2 py-1">
            <Terminal className="w-5 h-5 text-[#9fd1ff] shrink-0" />
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-[#d8c3ad] uppercase">Complexity</span>
              <span className="font-mono text-sm font-bold text-[#9fd1ff]">O(N log K)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Statistical & Educational Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
        {/* Column 1: Algorithmic Efficiency */}
        <div className="rounded-2xl bg-[#131b2e] border border-[#222a3d] p-6 flex flex-col justify-between gap-5 shadow-xl">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#ffc174]" />
                <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                  Algorithmic Efficiency
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#2d3449] font-mono text-[10px] text-[#ffc174]">
                ANALYSIS
              </span>
            </div>
            <p className="text-xs text-[#d8c3ad]">
              Telemetry metrics recorded during Min-Heap operations, swaps, and pointer validations.
            </p>
          </div>

          {/* Grade Callout Badge */}
          <div className="bg-[#060e20] border border-[#222a3d] p-4 rounded-xl flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-[#d8c3ad] uppercase tracking-wider">
                Algorithmic Rank
              </span>
              <span className="font-display text-3xl font-bold text-[#4fdbc8]">{rankShort}</span>
              <span className="font-mono text-xs text-[#71f8e4]">{rankSubtitle} Rank</span>
            </div>

            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[#2d3449]"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <path
                  className="text-[#4fdbc8]"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${activeResult.efficiencyPct}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-xs font-bold text-[#dae2fd] tabular-nums">
                  {activeResult.efficiencyPct}%
                </span>
                <span className="font-mono text-[8px] text-[#d8c3ad]">OPTIMAL</span>
              </div>
            </div>
          </div>

          {/* Metric Bars */}
          <div className="flex flex-col gap-3 font-mono text-xs">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[#d8c3ad] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#ffc174]" /> Total Heap Swaps
                </span>
                <span className="text-[#dae2fd] font-bold tabular-nums">
                  {activeResult.telemetry.swaps} swaps
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#2d3449] overflow-hidden">
                <div
                  className="h-full bg-[#f59e0b] rounded-full"
                  style={{ width: `${Math.min(100, Math.max(18, activeResult.telemetry.swaps * 4))}%` }}
                />
              </div>
              <span className="text-[10px] text-[#a08e7a]">
                Sift-up &amp; sift-down pointer exchanges recorded
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[#d8c3ad] flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#4fdbc8]" /> Key Comparisons
                </span>
                <span className="text-[#dae2fd] font-bold tabular-nums">
                  {activeResult.telemetry.compares}{' '}
                  <span className="text-[#a08e7a] font-normal">(Bound: {optimalCompares})</span>
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#2d3449] overflow-hidden">
                <div className="h-full bg-[#04b4a2] rounded-full w-4/5" />
              </div>
              <span className="text-[10px] text-[#71f8e4]">
                O(log N) comparison ceiling honored
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[#d8c3ad] flex items-center gap-1.5">
                  <Radar className="w-3.5 h-3.5 text-[#ffb4ab]" /> Hunter Threat Intercept
                </span>
                <span className="text-[#ffb4ab] font-bold tabular-nums">
                  {activeResult.hunterInterceptLeftPct}% gap left
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#2d3449] overflow-hidden">
                <div
                  className="h-full bg-[#ffb4ab] rounded-full"
                  style={{ width: `${Math.max(10, 100 - activeResult.hunterInterceptLeftPct)}%` }}
                />
              </div>
              <span className="text-[10px] text-[#a08e7a]">
                Predator containment boundary telemetry
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#171f33] border border-[#222a3d] flex items-start gap-2 text-xs text-[#d8c3ad]">
            <CheckCircle2 className="w-4 h-4 text-[#ffc174] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#dae2fd]">Heap-Property Upheld:</strong> Parent nodes
              maintained condition <code className="text-[#4fdbc8]">A[parent(i)] &le; A[i]</code>{' '}
              across all sift operations.
            </span>
          </div>
        </div>

        {/* Column 2: Mission Trace */}
        <div className="rounded-2xl bg-[#131b2e] border border-[#222a3d] p-6 flex flex-col justify-between gap-4 shadow-xl">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-[#4fdbc8]" />
                <h2 className="font-display text-xl font-bold text-[#dae2fd]">Mission Trace</h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#04b4a2]/20 font-mono text-[10px] text-[#4fdbc8] tabular-nums">
                {activeResult.roundsCompleted}/{activeResult.totalRounds} COMPLETE
              </span>
            </div>
            <p className="text-xs text-[#d8c3ad]">
              Execution history of extraction sequences and heap tree balance mutations.
            </p>
          </div>

          <div className="flex flex-col gap-2 font-mono text-xs max-h-[340px] overflow-y-auto pr-1">
            {activeResult.auditLog.length > 0 ? (
              activeResult.auditLog.map((step) => (
                <div
                  key={step.round}
                  className="p-2.5 rounded-xl bg-[#060e20] border border-[#222a3d] flex items-center justify-between gap-2 hover:bg-[#171f33] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded-full bg-[#4fdbc8]/20 text-[#4fdbc8] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[#dae2fd] font-semibold truncate">
                        Step {step.round}: ExtractMin #{step.extractedId}
                      </span>
                      <span className="text-[11px] text-[#d8c3ad] truncate">
                        {step.siftDescription}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#222a3d] text-[#71f8e4] shrink-0 text-[10px] font-bold tabular-nums">
                    +{step.pointsEarned}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-[#060e20] text-center text-[#d8c3ad]">
                No successful extractions recorded in this run.
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              onReviewInLab();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-[#171f33] hover:bg-[#222a3d] border border-[#222a3d] text-[#4fdbc8] font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <GitBranch className="w-4 h-4" />
            <span>Inspect Step-by-Step State Vectors</span>
          </button>
        </div>

        {/* Column 3: Global Rankings */}
        <div className="rounded-2xl bg-[#131b2e] border border-[#222a3d] p-6 flex flex-col justify-between gap-4 shadow-xl">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#ffc174]" />
                <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                  Global Rankings
                </h2>
              </div>
              <span className="font-mono text-[10px] text-[#4fdbc8] uppercase tracking-wider">
                SECTOR 04-B
              </span>
            </div>

            <div className="flex items-center gap-1 bg-[#060e20] p-1 rounded-full border border-[#222a3d] text-[10px] font-mono">
              {(['all', 'beginner', 'intermediate', 'expert'] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBracketFilter(b)}
                  className={`flex-1 py-1 px-2 rounded-full capitalize cursor-pointer transition-colors ${
                    bracketFilter === b
                      ? 'bg-[#f59e0b] text-[#2a1700] font-bold'
                      : 'text-[#d8c3ad] hover:text-[#dae2fd]'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 font-mono text-xs">
            {filteredLeaderboard.map((entry, idx) => {
              const rankNum = idx + 1;
              const isHighlighted = entry.isLatestRun || entry.isUser;
              return (
                <div
                  key={entry.id}
                  className={`p-2.5 rounded-xl flex items-center justify-between gap-2 transition-all ${
                    entry.isLatestRun
                      ? 'bg-[#f59e0b] text-[#2a1700] shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                      : isHighlighted
                        ? 'bg-[#222a3d] border border-[#ffc174]/50 text-[#dae2fd]'
                        : 'bg-[#060e20] border border-[#222a3d] text-[#dae2fd]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 text-center font-bold tabular-nums ${
                        entry.isLatestRun
                          ? 'text-[#2a1700]'
                          : rankNum === 1
                            ? 'text-[#ffc174]'
                            : 'text-[#d8c3ad]'
                      }`}
                    >
                      #{rankNum}
                    </span>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        entry.isLatestRun
                          ? 'bg-[#2a1700] text-[#ffc174] font-bold text-[10px]'
                          : rankNum === 1
                            ? 'bg-[#ffc174]/20 text-[#ffc174]'
                            : 'bg-[#171f33] text-[#d8c3ad]'
                      }`}
                    >
                      {entry.isLatestRun ? (
                        'YOU'
                      ) : rankNum === 1 ? (
                        <Award className="w-3.5 h-3.5" />
                      ) : (
                        <User className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold truncate">{entry.name}</span>
                      <span
                        className={`text-[10px] truncate capitalize ${
                          entry.isLatestRun ? 'text-[#472a00]' : 'text-[#d8c3ad]'
                        }`}
                      >
                        {entry.difficulty} • {entry.tortoiseCount} Tortoises
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <span
                      className={`font-bold tabular-nums ${
                        entry.isLatestRun
                          ? 'text-[#2a1700]'
                          : rankNum === 1
                            ? 'text-[#ffc174]'
                            : 'text-[#dae2fd]'
                      }`}
                    >
                      {entry.score.toLocaleString()}{' '}
                      <span className="font-normal text-[10px]">pts</span>
                    </span>
                    {entry.isLatestRun && (
                      <span className="text-[9px] uppercase tracking-wider bg-[#2a1700] text-[#ffc174] px-1.5 rounded">
                        LATEST
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] text-[#d8c3ad] pt-1">
            <span className="tabular-nums">Recorded runs: {leaderboard.length}</span>
            <button
              type="button"
              onClick={() => setShowFullBoard((p) => !p)}
              className="text-[#4fdbc8] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{showFullBoard ? 'Compact View' : 'Full Board'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Supplementary Memory State Visualizer Bar */}
      <div className="rounded-2xl bg-[#131b2e] border border-[#222a3d] p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <Cpu className="w-6 h-6 text-[#4fdbc8] shrink-0" />
          <div className="flex flex-col">
            <span className="font-mono text-xs text-[#dae2fd] font-semibold">
              Min-Heap Final Register Array Representation
            </span>
            <span className="font-mono text-[11px] text-[#d8c3ad]">
              Zero-indexed continuous array mapping: parent(i)=⌊(i-1)/2⌋, left=2i+1, right=2i+2
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
          {activeResult.finalHeapDistances.map((dist, idx) => (
            <div key={`${dist}-${idx}`} className="flex flex-col items-center shrink-0">
              <span className="w-11 h-11 rounded-full bg-[#2d3449] border border-[#4fdbc8]/30 text-[#4fdbc8] font-mono text-xs font-bold flex items-center justify-center shadow-sm tabular-nums">
                {dist}
              </span>
              <span className="font-mono text-[10px] text-[#d8c3ad] mt-1 tabular-nums">
                [{idx}]
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Execution Deck */}
      <div className="rounded-2xl bg-[#222a3d] border border-[#31394d] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              onReplayLevel();
            }}
            className="px-4 py-2.5 rounded-full bg-[#060e20] text-[#dae2fd] hover:bg-[#171f33] font-mono text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay Level</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              onReviewInLab();
            }}
            className="px-4 py-2.5 rounded-full bg-[#04b4a2]/20 text-[#71f8e4] hover:bg-[#04b4a2]/30 font-mono text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            <GitBranch className="w-4 h-4" />
            <span>Review Heap Tree Playback in Lab</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.play('click');
              onShareCertificate(activeResult);
            }}
            className="px-4 py-2.5 rounded-full bg-[#060e20] text-[#d8c3ad] hover:text-[#dae2fd] hover:bg-[#171f33] font-mono text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Scorecard / Certificate</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            soundManager.play('click');
            onPlayNextMission();
          }}
          className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#f59e0b] text-[#2a1700] font-mono text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>
            {activeResult.levelNumber < 6
              ? `Play Next Level (LVL ${activeResult.levelNumber + 1})`
              : 'Replay from Level 1'}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-black/20 text-[10px]">ENTER ↵</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
