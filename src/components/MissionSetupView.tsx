import React from 'react';
import {
  Award,
  Check,
  Cpu,
  FlaskConical,
  HelpCircle,
  Leaf,
  Music,
  Play,
  Shield,
  Sliders,
  Trophy,
  Volume2,
  Waves,
} from 'lucide-react';
import { CAMPAIGN_LEVELS } from '../engine/MinHeapEngine';
import {
  AudioSettings,
  Difficulty,
  MissionConfig,
  SPRITE_ASSETS,
} from '../types/game';

interface MissionSetupViewProps {
  config: MissionConfig;
  audioSettings: AudioSettings;
  bestScore: number;
  bestLabel: string;
  onChangeConfig: (next: MissionConfig) => void;
  onUpdateAudio: (next: Partial<AudioSettings>) => void;
  onStartMission: () => void;
  onOpenLab: () => void;
}

const DIFFICULTIES: Array<{
  id: Difficulty;
  title: string;
  distances: string;
  distancesTone: string;
  hints: string;
  hintsTone: string;
  penalty: string;
  penaltyTone: string;
  note: string;
  icon: 'leaf' | 'cpu' | 'award';
}> = [
  {
    id: 'beginner',
    title: 'Beginner',
    distances: 'VISIBLE',
    distancesTone: 'text-[#4fdbc8]',
    hints: 'ALLOWED (FREE)',
    hintsTone: 'text-[#4fdbc8]',
    penalty: '1 Life (3 Lives)',
    penaltyTone: 'text-[#dae2fd]',
    note: 'Perfect for learning Min-Heap basics and index math',
    icon: 'leaf',
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    distances: 'HIDDEN',
    distancesTone: 'text-[#ffb4ab]',
    hints: 'YES (-25 pts)',
    hintsTone: 'text-[#ffc174]',
    penalty: '1 Life (3 Lives)',
    penaltyTone: 'text-[#dae2fd]',
    note: 'Recommended: Visual estimate & heap validation',
    icon: 'cpu',
  },
  {
    id: 'expert',
    title: 'Expert',
    distances: 'HIDDEN',
    distancesTone: 'text-[#ffb4ab]',
    hints: 'DISABLED',
    hintsTone: 'text-[#ffb4ab]',
    penalty: 'SUDDEN DEATH',
    penaltyTone: 'text-[#ffb4ab]',
    note: 'Instant fail on wrong answer. True leaderboard mode.',
    icon: 'award',
  },
];

export const MissionSetupView: React.FC<MissionSetupViewProps> = ({
  config,
  audioSettings,
  bestScore,
  bestLabel,
  onChangeConfig,
  onUpdateAudio,
  onStartMission,
  onOpenLab,
}) => {
  const treeDepth = Math.floor(Math.log2(config.tortoiseCount));

  const toggleModifier = (key: keyof MissionConfig['modifiers']) => {
    const nextVal = !config.modifiers[key];
    onChangeConfig({
      ...config,
      modifiers: {
        ...config.modifiers,
        [key]: nextVal,
      },
    });
    if (key === 'audio') {
      onUpdateAudio({ muted: !nextVal });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      {/* Top Mission Header Card */}
      <div className="relative w-full rounded-2xl bg-[#171f33] border border-[#222a3d] overflow-hidden p-6 shadow-xl">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="text-xs font-mono text-[#ffc174] tracking-wider uppercase">
              Game 4: Heap Algorithms &amp; Greedy Selection · Tactical Pond Engine
            </div>
            <h1 className="font-display text-4xl lg:text-5xl font-bold text-[#dae2fd] tracking-tight text-balance">
              Tortoise Lake: <span className="text-[#ffc174]">DSA Adventure</span>
            </h1>
            <p className="text-base text-[#d8c3ad] max-w-2xl leading-relaxed">
              Master Priority Queues &amp; Binary Min-Heaps through Tactical Defense. Identify the
              nearest safe tortoise in real time using Euclidean distance metrics and extract the
              root element under computational pressure.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#dae2fd] pt-1">
              <span className="bg-[#131b2e] px-3 py-1.5 rounded-lg border border-[#222a3d]">
                d = √((x₂ - x₁)² + (y₂ - y₁)²)
              </span>
              <span className="bg-[#131b2e] px-3 py-1.5 rounded-lg border border-[#222a3d] text-[#4fdbc8]">
                Heap Invariant: Parent(i) ≤ Children(2i+1, 2i+2)
              </span>
            </div>
          </div>

          {/* Hero Visualizer Card */}
          <div className="lg:col-span-4 w-full h-48 sm:h-56 relative rounded-xl overflow-hidden bg-[#060e20] border border-[#222a3d] flex items-center justify-center shadow-inner">
            <img
              src={SPRITE_ASSETS.mainAmber}
              alt="Tortoise Lake Min-Heap Emblem"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060e20] via-[#060e20]/45 to-transparent" />
            <div className="relative z-10 flex flex-col items-center gap-1.5 text-center p-3">
              <div className="w-12 h-12 rounded-full bg-[#f59e0b]/25 border border-[#ffc174]/40 flex items-center justify-center">
                <Shield className="w-6 h-6 text-[#ffc174]" />
              </div>
              <span className="font-mono text-xs text-[#ffc174] uppercase tracking-widest font-bold">
                Min-Heap Active Dock
              </span>
              <span className="font-mono text-xs text-[#dae2fd] tabular-nums">
                Pond Radius: 450px · Nodes: {config.tortoiseCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Campaign Levels (1 - 6) */}
      <div className="rounded-2xl bg-[#171f33] border border-[#222a3d] p-6 shadow-lg flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#dae2fd]">
              Campaign Levels (Sector 01–06)
            </h2>
            <p className="text-xs font-mono text-[#d8c3ad]">
              Select a tactical pond formation, ambush vector, and node escalation tier
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#060e20] border border-[#222a3d] font-mono text-xs text-[#4fdbc8] tabular-nums">
            ACTIVE: LEVEL {config.levelNumber} / {CAMPAIGN_LEVELS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CAMPAIGN_LEVELS.map((lvl) => {
            const active = config.levelNumber === lvl.levelNumber;
            return (
              <button
                key={lvl.levelNumber}
                type="button"
                onClick={() =>
                  onChangeConfig({
                    ...config,
                    levelNumber: lvl.levelNumber,
                    tortoiseCount: lvl.tortoiseCount,
                    difficulty: lvl.difficulty,
                  })
                }
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-[#222a3d] border-[#ffc174] shadow-lg shadow-[#ffc174]/10'
                    : 'bg-[#131b2e] border-[#222a3d] hover:bg-[#222a3d]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                      active
                        ? 'bg-[#f59e0b] text-[#2a1700]'
                        : 'bg-[#060e20] text-[#4fdbc8]'
                    }`}
                  >
                    LVL {lvl.levelNumber} · {lvl.sectorCode}
                  </span>
                  <span className="font-mono text-[11px] text-[#d8c3ad] tabular-nums">
                    {lvl.tortoiseCount} Nodes
                  </span>
                </div>
                <div className="font-display text-base font-bold text-[#dae2fd]">
                  {lvl.name}
                </div>
                <div className="font-mono text-[11px] text-[#d8c3ad] leading-snug">
                  {lvl.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Herd Size & Difficulty */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Section 1: Tortoise Herd Size */}
          <div className="rounded-2xl bg-[#171f33] border border-[#222a3d] p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#f59e0b] text-[#2a1700] font-mono text-xs font-bold">
                  1
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                    Tortoise Herd Size
                  </h2>
                  <p className="text-xs font-mono text-[#d8c3ad]">
                    Determines binary heap node capacity &amp; tree depth (h = ⌊log₂ N⌋ ={' '}
                    {treeDepth})
                  </p>
                </div>
              </div>
              <div className="flex items-baseline gap-1.5 bg-[#060e20] px-4 py-1.5 rounded-full border border-[#222a3d]">
                <span className="font-display text-2xl font-bold text-[#ffc174] tabular-nums">
                  {config.tortoiseCount}
                </span>
                <span className="font-mono text-xs text-[#d8c3ad]">TORTOISES</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[11px] font-mono text-[#d8c3ad]">
                <span>MIN: 2 Nodes (Depth 1)</span>
                <span>MED: 6 Nodes (Depth 2)</span>
                <span>MAX: 10 Nodes (Depth 3)</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={1}
                value={config.tortoiseCount}
                onChange={(e) =>
                  onChangeConfig({ ...config, tortoiseCount: Number(e.target.value) })
                }
                className="w-full h-2.5 rounded-full bg-[#060e20] accent-[#ffc174] cursor-pointer"
              />
            </div>

            <div className="bg-[#131b2e] rounded-xl p-4 flex flex-col gap-2 border border-[#222a3d]">
              <span className="font-mono text-[11px] text-[#4fdbc8] uppercase tracking-widest">
                Active Tree Heap Roster Preview
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {Array.from({ length: config.tortoiseCount }, (_, idx) => {
                  const i = idx + 1;
                  const isRoot = i === 1;
                  const level = Math.floor(Math.log2(i));
                  const estDist = (120 + idx * 48.5).toFixed(1);
                  return (
                    <div
                      key={i}
                      className={`flex flex-col items-center gap-1 p-2.5 rounded-xl bg-[#222a3d] transition-transform hover:scale-105 ${
                        isRoot ? 'ring-1 ring-[#ffc174]/60' : ''
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-[#31394d]">
                        <img
                          src={
                            isRoot
                              ? SPRITE_ASSETS.mainAmber
                              : i % 2 === 0
                                ? SPRITE_ASSETS.emeraldSwimmer
                                : SPRITE_ASSETS.cyberTeal
                          }
                          alt={`Preview Tortoise #${i}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span
                        className={`font-mono text-xs font-bold ${
                          isRoot ? 'text-[#ffc174]' : 'text-[#4fdbc8]'
                        }`}
                      >
                        #{i} {isRoot ? '[ROOT]' : `[L${level}]`}
                      </span>
                      <span className="font-mono text-[10px] text-[#d8c3ad] tabular-nums">
                        d = {estDist}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 2: Difficulty Protocol */}
          <div className="rounded-2xl bg-[#171f33] border border-[#222a3d] p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#f59e0b] text-[#2a1700] font-mono text-xs font-bold">
                2
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                  Difficulty Protocol
                </h2>
                <p className="text-xs font-mono text-[#d8c3ad]">
                  Select telemetry precision, life penalties, and hint allowance
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DIFFICULTIES.map((diff) => {
                const selected = config.difficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, difficulty: diff.id })}
                    className={`text-left flex flex-col justify-between p-4 rounded-xl transition-all cursor-pointer border ${
                      selected
                        ? 'bg-[#222a3d] border-[#ffc174] shadow-lg shadow-[#ffc174]/10'
                        : 'bg-[#131b2e] border-[#222a3d] hover:bg-[#222a3d]'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {diff.icon === 'leaf' && <Leaf className="w-5 h-5 text-[#4fdbc8]" />}
                        {diff.icon === 'cpu' && <Cpu className="w-5 h-5 text-[#ffc174]" />}
                        {diff.icon === 'award' && <Award className="w-5 h-5 text-[#ffb4ab]" />}
                        <span
                          className={`font-mono text-sm font-bold ${
                            selected ? 'text-[#ffc174]' : 'text-[#dae2fd]'
                          }`}
                        >
                          {diff.title}
                        </span>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          selected ? 'bg-[#ffc174] text-[#472a00]' : 'bg-[#060e20]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="my-4 flex flex-col gap-1.5 font-mono text-xs text-[#d8c3ad]">
                      <div className="flex justify-between">
                        <span>Distances:</span>
                        <span className={`${diff.distancesTone} font-bold`}>{diff.distances}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Hints:</span>
                        <span className={`${diff.hintsTone} font-bold`}>{diff.hints}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Penalty:</span>
                        <span className={`${diff.penaltyTone} font-bold`}>{diff.penalty}</span>
                      </div>
                    </div>

                    <div className="bg-[#060e20]/70 p-2 rounded-lg text-center">
                      <span
                        className={`text-xs font-mono ${
                          selected ? 'text-[#ffc174]' : 'text-[#d8c3ad]'
                        }`}
                      >
                        {diff.note}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): System Modifiers & Playbook */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="rounded-2xl bg-[#171f33] border border-[#222a3d] p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#f59e0b] text-[#2a1700] font-mono text-xs font-bold">
                3
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                  System Modifiers
                </h2>
                <p className="text-xs font-mono text-[#d8c3ad]">
                  Visual, audio, and engine telemetry
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {(
                [
                  {
                    key: 'bloom',
                    title: 'Dynamic Shaders & Bloom',
                    desc: 'WebGL water caustics (B to toggle in-game)',
                  },
                  {
                    key: 'audio',
                    title: 'Chiptune Synthesized Audio',
                    desc: 'Web Audio SFX & pond bass ambience',
                  },
                  {
                    key: 'heapLogs',
                    title: 'Heap Operations & HUD Logs',
                    desc: 'Displays O(log n) sift & register indices',
                  },
                  {
                    key: 'speedrunTimer',
                    title: 'Speedrun / Classroom Timer',
                    desc: 'High-contrast telemetry pace mode',
                  },
                ] as const
              ).map((mod) => (
                <label
                  key={mod.key}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#131b2e] hover:bg-[#222a3d] cursor-pointer transition-colors border border-[#222a3d]"
                >
                  <div className="flex flex-col pr-3">
                    <span className="font-mono text-xs font-bold text-[#dae2fd]">
                      {mod.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#d8c3ad]">{mod.desc}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.modifiers[mod.key]}
                    onChange={() => toggleModifier(mod.key)}
                    className="w-4 h-4 accent-[#ffc174] cursor-pointer shrink-0"
                  />
                </label>
              ))}
            </div>

            {/* SoundManager Sliders */}
            <div className="pt-3 border-t border-[#222a3d] flex flex-col gap-2.5 font-mono text-xs">
              <div className="flex items-center justify-between text-[#4fdbc8]">
                <span className="uppercase tracking-wider font-bold text-[11px]">
                  SoundManager Audio Engine
                </span>
                <Sliders className="w-4 h-4" />
              </div>

              <label className="p-2.5 rounded-xl bg-[#131b2e] flex flex-col gap-1">
                <div className="flex items-center justify-between">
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
                  className="w-full accent-[#ffc174] cursor-pointer"
                />
              </label>

              <label className="p-2.5 rounded-xl bg-[#131b2e] flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#dae2fd]">
                    <Music className="w-3.5 h-3.5 text-[#4fdbc8]" /> SFX Audio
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

              <label className="p-2.5 rounded-xl bg-[#131b2e] flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#dae2fd]">
                    <Waves className="w-3.5 h-3.5 text-[#9fd1ff]" /> Lake Ambience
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

          {/* Tactical Playbook */}
          <div className="rounded-2xl bg-[#131b2e] border border-[#222a3d] p-6 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#4fdbc8]">
                Tactical Playbook
              </h2>
              <HelpCircle className="w-5 h-5 text-[#4fdbc8]" />
            </div>

            <div className="flex flex-col gap-2 text-xs font-mono text-[#d8c3ad]">
              <div className="flex items-start gap-2.5 bg-[#171f33] p-2.5 rounded-lg">
                <span className="text-[#ffc174] font-bold">01</span>
                <span>Hunter locks onto the Amber Tortoise (main target).</span>
              </div>
              <div className="flex items-start gap-2.5 bg-[#171f33] p-2.5 rounded-lg">
                <span className="text-[#4fdbc8] font-bold">02</span>
                <span>Identify &amp; click the nearest min-distance tortoise to intercept.</span>
              </div>
              <div className="flex items-start gap-2.5 bg-[#171f33] p-2.5 rounded-lg">
                <span className="text-[#9fd1ff] font-bold">03</span>
                <span>Heap extracts root, sifts down, and old target becomes Safe Blue.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Mission Action Bar */}
      <div className="sticky bottom-4 z-30 w-full rounded-2xl bg-[#222a3d]/95 border border-[#31394d] p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#060e20] flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-[#ffc174]" />
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-[10px] text-[#d8c3ad] uppercase tracking-wider">
              Session Record
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-bold text-[#ffc174] tabular-nums">
                {bestScore.toLocaleString()} pts
              </span>
              <span className="font-mono text-xs text-[#4fdbc8]">{bestLabel}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenLab}
            className="w-full sm:w-auto px-5 py-3 rounded-full bg-[#131b2e] hover:bg-[#171f33] text-[#dae2fd] font-mono text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <FlaskConical className="w-4 h-4 text-[#4fdbc8]" />
            <span>Open DSA Sandbox</span>
          </button>

          <button
            type="button"
            onClick={onStartMission}
            className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#f59e0b] text-[#2a1700] font-mono text-sm font-bold shadow-xl shadow-[#f59e0b]/25 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span className="uppercase tracking-wide">Start DSA Mission</span>
            <span className="px-1.5 py-0.5 rounded bg-black/20 text-[10px]">Enter ↵</span>
            <Play className="w-4 h-4 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
};
