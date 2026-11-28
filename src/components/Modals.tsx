import React from 'react';
import {
  Award,
  CheckCircle2,
  Keyboard,
  Music,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sliders,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Waves,
  X,
} from 'lucide-react';
import { AudioSettings, GameResultsSummary, TortoiseEntity } from '../types/game';

interface KeyHelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const KeyHelpModal: React.FC<KeyHelpModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  const shortcuts = [
    { label: 'Hint (Highlight min node)', key: 'H', primary: true },
    { label: 'Pause / Resume Simulation', key: 'ESC' },
    { label: 'Toggle Audio Mute', key: 'M' },
    { label: 'Toggle Fullscreen', key: 'F' },
    { label: 'Toggle Water Caustics Bloom', key: 'B' },
    { label: 'Step Execution (Extract-Min)', key: 'SPACE' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="bg-[#131b2e] border border-[#534434]/50 rounded-2xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-[#222a3d] pb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[#ffc174]" />
            <h3 className="font-display text-xl font-bold text-[#dae2fd]">Tactical Hotkeys</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#d8c3ad] hover:text-[#dae2fd] p-1 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2 font-mono text-xs">
          {shortcuts.map((s) => (
            <div
              key={s.key}
              className="flex items-center justify-between p-2.5 rounded-xl bg-[#222a3d]"
            >
              <span className="text-[#dae2fd]">{s.label}</span>
              <kbd
                className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                  s.primary
                    ? 'bg-[#f59e0b] text-[#2a1700]'
                    : 'bg-[#060e20] text-[#ffc174]'
                }`}
              >
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-[#f59e0b] text-[#2a1700] font-mono text-sm font-bold rounded-full hover:brightness-110 transition-all cursor-pointer"
        >
          Understood
        </button>
      </div>
    </div>
  );
};

interface PauseModalProps {
  open: boolean;
  round: number;
  elapsedTimeFormatted: string;
  score: number;
  audioSettings: AudioSettings;
  onUpdateAudio: (next: Partial<AudioSettings>) => void;
  onResume: () => void;
  onRestart: () => void;
  onGoSetup: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  open,
  round,
  elapsedTimeFormatted,
  score,
  audioSettings,
  onUpdateAudio,
  onResume,
  onRestart,
  onGoSetup,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 select-none">
      <div className="bg-[#131b2e] border border-[#ffc174]/40 rounded-2xl p-6 max-w-lg w-full shadow-2xl flex flex-col gap-4 relative overflow-hidden">
        <div className="flex items-center justify-between pb-3 border-b border-[#222a3d]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#ffc174]/20 flex items-center justify-center text-[#ffc174]">
              <Pause className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl font-bold text-[#dae2fd]">
                  Simulation Paused
                </h3>
                <span className="text-[11px] font-mono text-[#ffc174] uppercase">
                  Round {round} Halted
                </span>
              </div>
              <p className="text-xs text-[#d8c3ad] font-mono">
                Telemetry clock halted. Min-Heap pointer registers preserved.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onResume}
            className="text-[#d8c3ad] hover:text-[#dae2fd] p-1.5 rounded-full hover:bg-[#222a3d] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-[#060e20] border border-[#222a3d] text-xs font-mono">
          <span className="text-[#4fdbc8] font-semibold">Heap Status: Locked</span>
          <span className="text-[#d8c3ad] tabular-nums">
            Elapsed: <strong className="text-[#9fd1ff]">{elapsedTimeFormatted}</strong> · Score:{' '}
            <strong className="text-[#ffc174]">{score.toLocaleString()}</strong>
          </span>
        </div>

        {/* SoundManager Audio Engine */}
        <div className="bg-[#171f33] border border-[#534434]/30 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[#4fdbc8] font-bold uppercase tracking-wider">
              SoundManager Audio Engine
            </span>
            <button
              type="button"
              onClick={() => onUpdateAudio({ muted: !audioSettings.muted })}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono cursor-pointer transition-colors ${
                audioSettings.muted
                  ? 'bg-[#93000a]/40 text-[#ffb4ab]'
                  : 'bg-[#060e20] text-[#dae2fd] hover:bg-[#222a3d]'
              }`}
            >
              {audioSettings.muted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#ffc174]" />
              )}
              <span>{audioSettings.muted ? 'UNMUTE (M)' : 'MUTE ALL (M)'}</span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5 font-mono text-xs">
            <label className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-[#dae2fd]">
                  <Volume2 className="w-3.5 h-3.5 text-[#ffc174]" /> Master Volume
                </span>
                <span className="text-[#ffc174] font-bold tabular-nums">
                  {audioSettings.muted ? 0 : audioSettings.master}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={audioSettings.muted ? 0 : audioSettings.master}
                onChange={(e) =>
                  onUpdateAudio({ master: Number(e.target.value), muted: false })
                }
                className="w-full accent-[#f59e0b] cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-[#dae2fd]">
                  <Music className="w-3.5 h-3.5 text-[#4fdbc8]" /> SFX Synthesizer
                </span>
                <span className="text-[#4fdbc8] font-bold tabular-nums">
                  {audioSettings.sfx}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={audioSettings.sfx}
                onChange={(e) => onUpdateAudio({ sfx: Number(e.target.value) })}
                className="w-full accent-[#4fdbc8] cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5 text-[#dae2fd]">
                  <Waves className="w-3.5 h-3.5 text-[#9fd1ff]" /> Pond Ambience
                </span>
                <span className="text-[#9fd1ff] font-bold tabular-nums">
                  {audioSettings.ambient}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={audioSettings.ambient}
                onChange={(e) => onUpdateAudio({ ambient: Number(e.target.value) })}
                className="w-full accent-[#5bb8fe] cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onResume}
            className="w-full sm:flex-1 py-2.5 px-4 bg-[#f59e0b] text-[#2a1700] font-mono text-sm font-bold rounded-full shadow-[0_0_16px_rgba(245,158,11,0.3)] hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume Mission</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full sm:w-auto py-2.5 px-4 bg-[#2d3449] text-[#dae2fd] hover:bg-[#31394d] font-mono text-xs font-semibold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart</span>
          </button>
          <button
            type="button"
            onClick={onGoSetup}
            className="w-full sm:w-auto py-2.5 px-4 bg-[#222a3d] text-[#d8c3ad] hover:text-[#dae2fd] hover:bg-[#31394d] font-mono text-xs font-semibold rounded-full transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Sliders className="w-4 h-4" />
            <span>Setup</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface ProfileModalProps {
  open: boolean;
  bestScore: number;
  totalExtracts: number;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  bestScore,
  totalExtracts,
  onClose,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="bg-[#131b2e] border border-[#534434]/40 rounded-2xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-[#222a3d] pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#4fdbc8]" />
            <h3 className="font-display text-xl font-bold text-[#dae2fd]">Algorist Dossier</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#d8c3ad] hover:text-[#dae2fd] p-1 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-4 bg-[#060e20] p-3.5 rounded-xl">
          <div className="w-12 h-12 rounded-full bg-[#ffc174] text-[#472a00] flex items-center justify-center shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold text-[#ffc174]">
              Cadet Algorist #09
            </span>
            <span className="text-xs font-mono text-[#4fdbc8]">
              Specialization: Priority Queues &amp; Min-Heaps
            </span>
            <span className="text-[11px] font-mono text-[#d8c3ad] tabular-nums">
              Rank: Level 4 · XP: 3,420 / 5,000
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 font-mono">
          <div className="p-3 rounded-xl bg-[#222a3d] flex flex-col">
            <span className="text-[11px] text-[#d8c3ad]">BEST MISSION SCORE</span>
            <span className="font-display text-2xl font-bold text-[#4fdbc8] tabular-nums">
              {bestScore.toLocaleString()}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[#222a3d] flex flex-col">
            <span className="text-[11px] text-[#d8c3ad]">COMPLEXITY CLASS</span>
            <span className="font-display text-2xl font-bold text-[#ffc174]">O(log N)</span>
          </div>
          <div className="p-3 rounded-xl bg-[#222a3d] flex flex-col">
            <span className="text-[11px] text-[#d8c3ad]">SOLVE ACCURACY</span>
            <span className="font-display text-2xl font-bold text-[#9fd1ff] tabular-nums">
              94.2%
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[#222a3d] flex flex-col">
            <span className="text-[11px] text-[#d8c3ad]">SESSION EXTRACTS</span>
            <span className="font-display text-2xl font-bold text-[#dae2fd] tabular-nums">
              {87 + totalExtracts}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-[#2d3449] text-[#dae2fd] font-mono text-xs font-semibold rounded-full hover:bg-[#31394d] cursor-pointer"
        >
          Close Dossier
        </button>
      </div>
    </div>
  );
};

interface NodeInspectModalProps {
  node: TortoiseEntity | null;
  hideDistance: boolean;
  onClose: () => void;
}

export const NodeInspectModal: React.FC<NodeInspectModalProps> = ({
  node,
  hideDistance,
  onClose,
}) => {
  if (!node) return null;
  const idx = node.heapIndex;
  const parentIdx = idx > 0 ? Math.floor((idx - 1) / 2) : null;
  const leftIdx = idx >= 0 ? 2 * idx + 1 : null;
  const rightIdx = idx >= 0 ? 2 * idx + 2 : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
      <div className="bg-[#131b2e] border border-[#4fdbc8]/40 rounded-2xl p-5 max-w-xs w-full shadow-2xl flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#222a3d] pb-2">
          <span className="font-mono text-sm font-bold text-[#4fdbc8]">
            Node Register #{node.id}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-[#d8c3ad] hover:text-[#dae2fd] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-1.5 font-mono text-xs">
          <div className="flex justify-between p-2 rounded-lg bg-[#222a3d]">
            <span className="text-[#d8c3ad]">Distance Key:</span>
            <span className="text-[#ffc174] font-bold tabular-nums">
              {hideDistance ? 'HIDDEN (Estimate)' : `${node.distanceToHunter} px`}
            </span>
          </div>
          <div className="flex justify-between p-2 rounded-lg bg-[#222a3d]">
            <span className="text-[#d8c3ad]">Array Index:</span>
            <span className="text-[#4fdbc8] font-bold tabular-nums">
              {idx >= 0 ? `i = ${idx}` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between p-2 rounded-lg bg-[#222a3d]">
            <span className="text-[#d8c3ad]">Parent Index:</span>
            <span className="text-[#dae2fd] font-bold tabular-nums">
              {parentIdx !== null ? `floor((${idx}-1)/2) = ${parentIdx}` : 'NONE (ROOT)'}
            </span>
          </div>
          <div className="flex justify-between p-2 rounded-lg bg-[#222a3d]">
            <span className="text-[#d8c3ad]">Left Child (2i+1):</span>
            <span className="text-[#9fd1ff] font-bold tabular-nums">
              {leftIdx !== null ? `i = ${leftIdx}` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between p-2 rounded-lg bg-[#222a3d]">
            <span className="text-[#d8c3ad]">Right Child (2i+2):</span>
            <span className="text-[#9fd1ff] font-bold tabular-nums">
              {rightIdx !== null ? `i = ${rightIdx}` : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between p-2 rounded-lg bg-[#222a3d]">
            <span className="text-[#d8c3ad]">Classification:</span>
            <span className="text-[#71f8e4] font-bold">
              {idx === 0 ? 'ROOT (MIN_VAL)' : node.isSafe ? 'SAFE SHIELDED' : 'QUEUE NODE'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2 bg-[#f59e0b] text-[#2a1700] font-mono text-xs font-bold rounded-full hover:brightness-110 cursor-pointer"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};

interface MissionEndModalProps {
  result: GameResultsSummary | null;
  onViewResults: () => void;
  onNextLevel: () => void;
  onReplay: () => void;
}

export const MissionEndModal: React.FC<MissionEndModalProps> = ({
  result,
  onViewResults,
  onNextLevel,
  onReplay,
}) => {
  if (!result) return null;
  const isVictory = result.status === 'victory';
  const hasNextLevel = isVictory && result.levelNumber < 6;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div
        className={`bg-[#131b2e] border ${
          isVictory ? 'border-[#ffc174]/50' : 'border-[#ffb4ab]/50'
        } rounded-2xl p-6 max-w-lg w-full shadow-2xl flex flex-col items-center gap-4 text-center`}
      >
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center border ${
            isVictory
              ? 'bg-[#04b4a2]/20 border-[#4fdbc8]/40 text-[#ffc174]'
              : 'bg-[#93000a]/30 border-[#ffb4ab]/40 text-[#ffb4ab]'
          }`}
        >
          {isVictory ? <Trophy className="w-8 h-8" /> : <X className="w-8 h-8" />}
        </div>

        <div>
          <div className="text-xs font-mono text-[#4fdbc8] uppercase tracking-widest">
            {isVictory
              ? `Level ${result.levelNumber} · ${result.sectorCode} (${result.levelName}) Cleared`
              : `Level ${result.levelNumber} · Heap Defense Breached`}
          </div>
          <h2
            className={`font-display text-3xl font-bold mt-1 ${
              isVictory ? 'text-[#ffc174]' : 'text-[#ffb4ab]'
            }`}
          >
            {isVictory ? 'Mission Accomplished!' : 'Simulation Terminated'}
          </h2>
          <p className="text-sm text-[#d8c3ad] mt-1">
            {isVictory
              ? `All ${result.totalRounds} Tortoises safely navigated & nested at ${result.levelName}.`
              : result.reason || 'Hunter intercepted the endangered main tortoise.'}
          </p>
        </div>

        <div className="w-full bg-[#060e20] p-4 rounded-xl grid grid-cols-3 gap-2 border border-[#222a3d] font-mono">
          <div className="flex flex-col">
            <span className="text-[10px] text-[#d8c3ad] uppercase">Final Score</span>
            <span className="text-lg font-bold text-[#ffc174] tabular-nums">
              {result.finalScore.toLocaleString()}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-[#d8c3ad] uppercase">Rank</span>
            <span className="text-lg font-bold text-[#4fdbc8]">
              {result.algorithmicRank.split(' ')[0]}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-[#d8c3ad] uppercase">Accuracy</span>
            <span className="text-lg font-bold text-[#ffddb8] tabular-nums">
              {result.accuracyPct}%
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 w-full">
          {hasNextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="w-full py-2.5 bg-[#4fdbc8] text-[#003731] font-mono text-sm font-bold rounded-full shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Next Level (Level {result.levelNumber + 1})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onViewResults}
            className="w-full py-2.5 bg-[#f59e0b] text-[#2a1700] font-mono text-sm font-bold rounded-full shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Trophy className="w-4 h-4" />
            <span>View Full Mission Results &amp; Leaderboard</span>
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="w-full py-2.5 bg-[#2d3449] text-[#dae2fd] font-mono text-xs font-semibold rounded-full hover:bg-[#31394d] active:scale-95 transition-all cursor-pointer"
          >
            Replay Level {result.levelNumber}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ShareCertificateModalProps {
  open: boolean;
  result: GameResultsSummary;
  onClose: () => void;
}

export const ShareCertificateModal: React.FC<ShareCertificateModalProps> = ({
  open,
  result,
  onClose,
}) => {
  const [copied, setCopied] = React.useState(false);
  if (!open) return null;

  const summaryText = `Tortoise Lake: DSA Min-Heap Certificate | Score: ${result.finalScore.toLocaleString()} PTS | Rank: ${result.algorithmicRank} | Accuracy: ${result.accuracyPct}% (${result.roundsCompleted}/${result.totalRounds} Rounds) | Complexity: O(N log K)`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(summaryText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="bg-[#131b2e] border border-[#4fdbc8]/40 rounded-2xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-[#222a3d] pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#4fdbc8]" />
            <h3 className="font-display text-xl font-bold text-[#dae2fd]">
              Scorecard Certificate
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#d8c3ad] hover:text-[#dae2fd] p-1 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-[#060e20] border border-[#f59e0b]/40 rounded-xl p-4 flex flex-col gap-2 font-mono text-xs">
          <div className="text-[#ffc174] font-bold uppercase tracking-wider">
            Tortoise Lake Certified Run · #{result.id}
          </div>
          <div className="text-[#dae2fd] text-sm font-semibold">
            {result.algorithmicRank} — {result.finalScore.toLocaleString()} PTS
          </div>
          <div className="text-[#d8c3ad] tabular-nums">
            Difficulty: {result.difficulty.toUpperCase()} · {result.tortoiseCount} Tortoises ·{' '}
            {result.accuracyPct}% Precision
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="w-full py-2.5 bg-[#f59e0b] text-[#2a1700] font-mono text-xs font-bold rounded-full hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          {copied ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Copied Summary to Clipboard</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4" />
              <span>Copy Shareable Scorecard</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
