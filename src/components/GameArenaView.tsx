import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Database,
  FastForward,
  Gauge,
  GitBranch,
  Heart,
  Layers,
  Lightbulb,
  LocateFixed,
  MousePointerClick,
  Pause,
  Play,
  PlayCircle,
  PlusCircle,
  Shield,
  Sparkles,
  Terminal,
  Trash2,
  TriangleAlert,
  Upload,
  Waves,
} from 'lucide-react';
import { CAMPAIGN_LEVELS, POND_BOUNDS, PondSimulationState } from '../engine/MinHeapEngine';
import { LogEntry, MissionConfig, SPRITE_ASSETS, TortoiseEntity } from '../types/game';
import { PondWebGLBackground } from './PondWebGLBackground';

interface GameArenaViewProps {
  sim: PondSimulationState;
  config: MissionConfig;
  elapsedSeconds: number;
  isPaused: boolean;
  hintedNodeId: number | null;
  bannerFeedback: {
    type: 'alert' | 'success' | 'error';
    title: string;
    text: string;
  };
  logs: LogEntry[];
  ripplePulseCount: number;
  onSelectTortoise: (id: number) => void;
  onStepExecution: () => void;
  onAutoCompleteRun: () => void;
  onRequestHint: () => void;
  onTogglePause: () => void;
  onClearLogs: () => void;
  onInspectNode: (node: TortoiseEntity) => void;
  onSelectLevel: (levelNumber: number) => void;
}

type InspectorTab = 'tree' | 'array' | 'log';

function formatTime(totalSec: number): string {
  const m = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0');
  const s = (totalSec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const GameArenaView: React.FC<GameArenaViewProps> = ({
  sim,
  config,
  elapsedSeconds,
  isPaused,
  hintedNodeId,
  bannerFeedback,
  logs,
  ripplePulseCount,
  onSelectTortoise,
  onStepExecution,
  onAutoCompleteRun,
  onRequestHint,
  onTogglePause,
  onClearLogs,
  onInspectNode,
  onSelectLevel,
}) => {
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('tree');
  const hideDistances = config.difficulty !== 'beginner';

  const currentRoot = sim.minHeap[0] ?? null;
  const mainTortoise = sim.tortoises.find((t) => t.id === sim.mainTortoiseId) ?? sim.tortoises[0];

  const proximityPct = Math.min(
    100,
    Math.round(((sim.round - 1) / Math.max(1, sim.totalRounds)) * 100 + (sim.lives < sim.maxLives ? 15 : 0))
  );

  const threatStatus =
    proximityPct >= 75
      ? { label: 'IMMINENT THREAT', colorClass: 'text-[#ffb4ab]' }
      : proximityPct >= 40
        ? { label: 'CRITICAL THREAT', colorClass: 'text-[#ffc174]' }
        : { label: 'SAFE PERIMETER', colorClass: 'text-[#4fdbc8]' };

  // Dynamic binary tree coordinates (percentages inside tree canvas) for up to 10 heap nodes
  const treeCoords = useMemo(
    () => [
      { x: 50, y: 17 }, // 0
      { x: 26, y: 46 }, // 1
      { x: 74, y: 46 }, // 2
      { x: 14, y: 78 }, // 3
      { x: 38, y: 78 }, // 4
      { x: 62, y: 78 }, // 5
      { x: 86, y: 78 }, // 6
      { x: 8, y: 92 }, // 7
      { x: 20, y: 92 }, // 8
      { x: 32, y: 92 }, // 9
    ],
    []
  );

  const secondaryCandidate = sim.minHeap[1] ?? null;

  return (
    <div className="w-full max-w-[1720px] mx-auto px-4 lg:px-8 py-4 flex flex-col gap-4">
      {/* Top Status Bar / HUD Banner */}
      <div className="w-full bg-[#131b2e] border border-[#222a3d] rounded-2xl p-4 shadow-xl flex flex-col gap-3 relative overflow-hidden">
        {/* Upper HUD Row */}
        <div className="w-full flex flex-wrap items-center justify-between gap-3 relative z-10">
          {/* Level & Round Tracker */}
          <div className="flex flex-wrap items-center gap-2.5 bg-[#222a3d] px-3.5 py-1.5 rounded-full">
            <div className="flex items-center gap-1 pr-2 border-r border-[#31394d]">
              {CAMPAIGN_LEVELS.map((lvl) => {
                const active = sim.levelNumber === lvl.levelNumber;
                return (
                  <button
                    key={lvl.levelNumber}
                    type="button"
                    onClick={() => onSelectLevel(lvl.levelNumber)}
                    title={`Level ${lvl.levelNumber}: ${lvl.name} (${lvl.tortoiseCount} nodes · ${lvl.difficulty})`}
                    className={`px-2 py-0.5 rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#f59e0b] text-[#2a1700] shadow'
                        : 'text-[#d8c3ad] hover:bg-[#31394d] hover:text-[#dae2fd]'
                    }`}
                  >
                    L{lvl.levelNumber}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#ffc174]" />
              <span className="font-display text-base sm:text-lg font-bold text-[#ffc174] tabular-nums">
                Round {sim.round}
              </span>
              <span className="text-xs font-mono text-[#d8c3ad] tabular-nums">
                of {sim.totalRounds}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              {Array.from({ length: sim.totalRounds }, (_, i) => {
                const r = i + 1;
                const isDone = r < sim.round;
                const isCurr = r === sim.round;
                return (
                  <span
                    key={r}
                    title={`Round ${r}`}
                    className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      isDone
                        ? 'bg-[#4fdbc8]'
                        : isCurr
                          ? 'bg-[#f59e0b] ring-2 ring-[#ffc174]/50'
                          : 'bg-[#2d3449]'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Shell Shield Lives */}
          <div className="flex items-center gap-2 bg-[#222a3d] px-4 py-1.5 rounded-full">
            <span className="text-[11px] font-mono text-[#d8c3ad] uppercase tracking-wider">
              Shell Shield:
            </span>
            <div className="flex items-center gap-1">
              {Array.from({ length: sim.maxLives }, (_, i) => {
                const alive = i < sim.lives;
                return (
                  <Heart
                    key={i}
                    className={`w-4 h-4 transition-all ${
                      alive
                        ? 'text-[#ffb4ab] fill-[#ffb4ab]'
                        : 'text-[#2d3449] opacity-40'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Hunter Proximity Gauge */}
          <div className="flex-1 min-w-[220px] max-w-md bg-[#060e20] px-4 py-1.5 rounded-full flex flex-col justify-center gap-1 border border-[#222a3d]">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-[#ffb4ab] font-semibold tabular-nums">
                HUNTER PROXIMITY: {proximityPct}%
              </span>
              <span className={`${threatStatus.colorClass} font-bold`}>
                {threatStatus.label}
              </span>
            </div>
            <div className="w-full bg-[#2d3449] h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#4fdbc8] via-[#f59e0b] to-[#ffb4ab] h-full rounded-full transition-all duration-500"
                style={{ width: `${proximityPct}%` }}
              />
            </div>
          </div>

          {/* Telemetry Stats */}
          <div className="flex items-center gap-2">
            <div className="bg-[#222a3d] px-3.5 py-1.5 rounded-xl flex flex-col">
              <span className="text-[10px] font-mono text-[#d8c3ad]">SCORE</span>
              <span className="font-display text-lg font-bold text-[#ffc174] tabular-nums leading-tight">
                {sim.score.toLocaleString()}
              </span>
            </div>
            <div className="bg-[#222a3d] px-3.5 py-1.5 rounded-xl flex flex-col">
              <span className="text-[10px] font-mono text-[#71f8e4]">STREAK</span>
              <span className="font-display text-lg font-bold text-[#4fdbc8] tabular-nums leading-tight">
                {sim.streak}x{' '}
                <span className="text-[10px] font-mono font-normal text-[#d8c3ad]">
                  CLEAN
                </span>
              </span>
            </div>
            <div className="bg-[#222a3d] px-3.5 py-1.5 rounded-xl flex flex-col">
              <span className="text-[10px] font-mono text-[#9fd1ff]">
                {config.modifiers.speedrunTimer ? 'SPEEDRUN' : 'POND TIME'}
              </span>
              <span className="font-display text-lg font-bold text-[#5bb8fe] tabular-nums leading-tight">
                {formatTime(elapsedSeconds)}
              </span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={config.difficulty === 'expert'}
              onClick={onRequestHint}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-mono text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                config.difficulty === 'expert'
                  ? 'bg-[#222a3d] text-[#a08e7a] opacity-50 cursor-not-allowed'
                  : 'bg-[#f59e0b] text-[#2a1700] hover:brightness-110 active:scale-95 shadow-md'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              <span>
                {config.difficulty === 'beginner' ? 'HINT (FREE)' : 'HINT (-25)'}
              </span>
              <kbd className="px-1.5 py-0.5 rounded bg-black/20 text-[10px]">H</kbd>
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              className="flex items-center gap-1.5 bg-[#2d3449] text-[#dae2fd] px-3.5 py-2 rounded-full font-mono text-xs font-semibold hover:bg-[#31394d] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span>{isPaused ? 'RESUME' : 'PAUSE'}</span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#060e20] text-[10px] text-[#d8c3ad]">
                ESC
              </kbd>
            </button>
          </div>
        </div>

        {/* Lower HUD Banner: Active Mission Alert */}
        <div
          className={`w-full rounded-xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 transition-colors duration-200 ${
            bannerFeedback.type === 'success'
              ? 'bg-[#04b4a2]/20 border border-[#4fdbc8]/30'
              : bannerFeedback.type === 'error'
                ? 'bg-[#93000a]/45 border border-[#ffb4ab]/40'
                : 'bg-[#93000a]/30 border border-[#ffb4ab]/25'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {bannerFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#4fdbc8] shrink-0" />
            ) : (
              <TriangleAlert className="w-4 h-4 text-[#ffb4ab] shrink-0" />
            )}
            <span
              className={`font-mono text-xs font-bold uppercase tracking-wider shrink-0 ${
                bannerFeedback.type === 'success' ? 'text-[#4fdbc8]' : 'text-[#ffb4ab]'
              }`}
            >
              {bannerFeedback.title}:
            </span>
            <span className="text-xs font-mono text-[#dae2fd] truncate">
              {bannerFeedback.text}
            </span>
          </div>
          <div className="bg-[#060e20] px-3 py-1 rounded-full text-[11px] font-mono text-[#4fdbc8] font-semibold shrink-0">
            {currentRoot ? 'HEAP_MUTATION_PENDING' : 'HEAP_BALANCED'}
          </div>
        </div>
      </div>

      {/* Main Stage Split Deck: 8 cols (Pond Arena + Array) + 4 cols (Heap Inspector) */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Pond Arena & Memory Array Register */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Interactive Pond Canvas */}
          <div className="relative w-full aspect-[16/10] min-h-[500px] bg-[#060e20] rounded-2xl overflow-hidden shadow-2xl border border-[#222a3d] flex flex-col justify-between p-4 select-none">
            {/* Three.js Bioluminescent Water & Caustics Layer */}
            <PondWebGLBackground
              bloomEnabled={config.modifiers.bloom}
              isPaused={isPaused}
              ripplePulseCount={ripplePulseCount}
            />

            {/* Crisp Tactical Sonar Grid & Targeting Radar Lines */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="sonarGrid"
                  width="44"
                  height="44"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="22" cy="22" r="1" fill="#4fdbc8" fillOpacity="0.2" />
                  <path
                    d="M 44 0 L 0 0 0 44"
                    fill="none"
                    stroke="#4fdbc8"
                    strokeOpacity="0.08"
                    strokeWidth="0.6"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#sonarGrid)" />

              {/* Hunter to Main Tortoise Threat Line */}
              {mainTortoise && (
                <line
                  x1={`${(sim.hunter.pos.x / POND_BOUNDS.width) * 100}%`}
                  y1={`${(sim.hunter.pos.y / POND_BOUNDS.height) * 100}%`}
                  x2={`${(mainTortoise.pos.x / POND_BOUNDS.width) * 100}%`}
                  y2={`${(mainTortoise.pos.y / POND_BOUNDS.height) * 100}%`}
                  stroke="#ffb4ab"
                  strokeWidth="1.75"
                  strokeDasharray="5 5"
                  opacity="0.85"
                />
              )}

              {/* Hunter to Min-Heap Root (only highlighted in Beginner or when Hinted) */}
              {currentRoot && (!hideDistances || hintedNodeId === currentRoot.id) && (
                <line
                  x1={`${(sim.hunter.pos.x / POND_BOUNDS.width) * 100}%`}
                  y1={`${(sim.hunter.pos.y / POND_BOUNDS.height) * 100}%`}
                  x2={`${(currentRoot.pos.x / POND_BOUNDS.width) * 100}%`}
                  y2={`${(currentRoot.pos.y / POND_BOUNDS.height) * 100}%`}
                  stroke="#4fdbc8"
                  strokeWidth="2"
                  opacity="0.78"
                />
              )}

              {/* Secondary radar trace */}
              {secondaryCandidate && !hideDistances && (
                <line
                  x1={`${(sim.hunter.pos.x / POND_BOUNDS.width) * 100}%`}
                  y1={`${(sim.hunter.pos.y / POND_BOUNDS.height) * 100}%`}
                  x2={`${(secondaryCandidate.pos.x / POND_BOUNDS.width) * 100}%`}
                  y2={`${(secondaryCandidate.pos.y / POND_BOUNDS.height) * 100}%`}
                  stroke="#9fd1ff"
                  strokeWidth="1"
                  strokeDasharray="6 6"
                  opacity="0.4"
                />
              )}

              {/* Concentric sonar rings around current Min-Heap root in Beginner or when Hinted */}
              {currentRoot && (!hideDistances || hintedNodeId === currentRoot.id) && (
                <>
                  <circle
                    cx={`${(currentRoot.pos.x / POND_BOUNDS.width) * 100}%`}
                    cy={`${(currentRoot.pos.y / POND_BOUNDS.height) * 100}%`}
                    r="52"
                    fill="none"
                    stroke="#4fdbc8"
                    strokeDasharray="4 6"
                    strokeWidth="1.5"
                    opacity="0.55"
                  />
                  <circle
                    cx={`${(currentRoot.pos.x / POND_BOUNDS.width) * 100}%`}
                    cy={`${(currentRoot.pos.y / POND_BOUNDS.height) * 100}%`}
                    r="82"
                    fill="none"
                    stroke="#4fdbc8"
                    strokeDasharray="3 5"
                    strokeWidth="1"
                    opacity="0.3"
                  />
                </>
              )}
            </svg>

            {/* Canvas Top Utility Bar (Solid surface over WebGL - zero backdrop-blur) */}
            <div className="relative z-10 w-full flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 bg-[#060e20]/90 border border-[#222a3d] px-3.5 py-1.5 rounded-full shadow-lg">
                <Waves className="w-4 h-4 text-[#4fdbc8]" />
                <span className="font-mono text-[11px] text-[#dae2fd] tabular-nums">
                  POND TELEMETRY: {sim.minHeap.length} SWIMMERS EN ROUTE
                </span>
              </div>
              <div className="flex items-center gap-2 bg-[#060e20]/90 border border-[#222a3d] px-3.5 py-1.5 rounded-full shadow-lg">
                <span className="font-mono text-[11px] text-[#ffc174]">
                  LVL {sim.levelNumber}: {sim.levelName.toUpperCase()} · {config.difficulty.toUpperCase()}
                </span>
              </div>
            </div>

            {/* POND ENTITIES LAYER */}
            <div className="absolute inset-0 z-10 pointer-events-none">
              {/* Hunter Avatar */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-700"
                style={{
                  left: `${(sim.hunter.pos.x / POND_BOUNDS.width) * 100}%`,
                  top: `${(sim.hunter.pos.y / POND_BOUNDS.height) * 100}%`,
                }}
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-[#222a3d] border-2 border-[#ffb4ab] shadow-[0_0_24px_rgba(255,180,171,0.45)] overflow-hidden">
                    <img
                      src={SPRITE_ASSETS.hunterAvatar}
                      alt="Cybernetic Marsh Hunter"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#ffb4ab] text-[#690005] font-mono text-[10px] font-bold shadow">
                    HUNTER
                  </span>
                </div>
                <div className="mt-3 px-2.5 py-0.5 rounded-full bg-[#060e20]/95 border border-[#ffb4ab]/30 font-mono text-[10px] text-[#ffb4ab] tabular-nums">
                  SPEED: {isPaused ? '0.0' : sim.hunter.speed.toFixed(1)} m/s
                </div>
              </div>

              {/* Tortoise Entities */}
              {sim.tortoises.map((t) => {
                const leftPct = `${(t.pos.x / POND_BOUNDS.width) * 100}%`;
                const topPct = `${(t.pos.y / POND_BOUNDS.height) * 100}%`;
                const isOptimalRoot = currentRoot?.id === t.id;
                const isHinted = hintedNodeId === t.id;

                if (t.isMain) {
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTortoise(t.id)}
                      style={{ left: leftPct, top: topPct }}
                      title={`Main Target #${t.id} — Protected Root Target`}
                      className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer transition-all duration-500 focus-visible:outline-none"
                    >
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#f59e0b]/25 border-2 border-[#ffc174] shadow-[0_0_28px_rgba(245,158,11,0.55)] flex items-center justify-center group-hover:scale-105 transition-transform">
                        <img
                          src={SPRITE_ASSETS.mainAmber}
                          alt={`Main Tortoise #${t.id}`}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover"
                        />
                        <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#ffb4ab] text-[#690005] font-mono text-xs font-bold flex items-center justify-center shadow-lg">
                          #{t.id}
                        </span>
                      </div>
                      <div className="mt-1.5 bg-[#060e20]/95 border border-[#ffc174]/40 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                        <AlertTriangle className="w-3 h-3 text-[#ffb4ab]" />
                        <span className="font-mono text-[10px] text-[#ffc174] font-bold whitespace-nowrap">
                          MAIN TORTOISE [TARGET]
                        </span>
                      </div>
                    </button>
                  );
                }

                if (t.isSafe) {
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTortoise(t.id)}
                      style={{ left: leftPct, top: topPct }}
                      title={`Tortoise #${t.id} — Safe & Bubble Shielded`}
                      className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center opacity-90 cursor-pointer transition-all duration-500"
                    >
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#5bb8fe]/20 border-2 border-[#9fd1ff]/70 shadow-[0_0_20px_rgba(91,184,254,0.45)] flex items-center justify-center">
                        <img
                          src={SPRITE_ASSETS.shieldBlue}
                          alt={`Safe Tortoise #${t.id}`}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover"
                        />
                        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#9fd1ff] text-[#003351] font-mono text-[10px] font-bold flex items-center justify-center shadow">
                          #{t.id}
                        </span>
                      </div>
                      <div className="mt-1.5 bg-[#060e20]/95 border border-[#9fd1ff]/40 text-[#cce5ff] px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                        <Shield className="w-3 h-3 text-[#9fd1ff]" />
                        <span className="font-mono text-[10px] font-bold whitespace-nowrap">
                          SAFE
                        </span>
                      </div>
                    </button>
                  );
                }

                // Active candidate swimmer
                const sprite =
                  t.variant === 'emerald'
                    ? SPRITE_ASSETS.emeraldSwimmer
                    : SPRITE_ASSETS.cyberTeal;
                const highlightOptimal =
                  (isOptimalRoot && !hideDistances) || isHinted;

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTortoise(t.id)}
                    style={{ left: leftPct, top: topPct }}
                    title={`Tortoise #${t.id} — Click to Extract-Min`}
                    className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer transition-all duration-300 focus-visible:outline-none ${
                      isHinted ? 'scale-110 z-30' : 'z-20'
                    }`}
                  >
                    <div
                      className={`relative w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 active:scale-95 ${
                        highlightOptimal
                          ? 'bg-[#222a3d] border-2 border-[#4fdbc8] shadow-[0_0_24px_rgba(79,219,200,0.6)]'
                          : 'bg-[#222a3d] border border-[#5bb8fe]/40 shadow-lg'
                      } ${isHinted ? 'ring-4 ring-[#ffc174]' : ''}`}
                    >
                      <img
                        src={sprite}
                        alt={`Lake Tortoise #${t.id}`}
                        referrerPolicy="no-referrer"
                        className="w-13 h-13 sm:w-14 sm:h-14 rounded-full object-cover"
                      />
                      <span
                        className={`absolute -top-1 -right-1 w-6 h-6 rounded-full font-mono text-[11px] font-bold flex items-center justify-center shadow ${
                          highlightOptimal
                            ? 'bg-[#4fdbc8] text-[#003731]'
                            : 'bg-[#31394d] text-[#dae2fd]'
                        }`}
                      >
                        #{t.id}
                      </span>
                      {highlightOptimal && (
                        <span className="absolute -bottom-2 bg-[#4fdbc8] text-[#003731] font-mono text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase shadow whitespace-nowrap">
                          MIN VAL
                        </span>
                      )}
                    </div>

                    <div
                      className={`mt-2 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow font-mono text-[10px] whitespace-nowrap ${
                        highlightOptimal
                          ? 'bg-[#04b4a2] text-[#00201c] font-bold'
                          : 'bg-[#060e20]/95 text-[#d8c3ad] border border-[#222a3d]'
                      }`}
                    >
                      {highlightOptimal && <LocateFixed className="w-3 h-3" />}
                      <span className="tabular-nums">
                        {!hideDistances || isHinted
                          ? `Dist: ${t.distanceToHunter}px`
                          : `Candidate #${t.id}`}
                      </span>
                      {!hideDistances && (
                        <span className="text-[#9fd1ff]">[i={t.heapIndex}]</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Action Prompt Overlay (Solid surface over WebGL) */}
            <div className="relative z-20 w-full flex flex-wrap items-center justify-between gap-3 bg-[#060e20]/92 border border-[#222a3d] p-3 rounded-xl shadow-lg">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#04b4a2]/30 flex items-center justify-center text-[#4fdbc8] shrink-0">
                  <MousePointerClick className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xs text-[#dae2fd] font-bold truncate">
                    {currentRoot
                      ? !hideDistances
                        ? `CLICK TORTOISE #${currentRoot.id} (${currentRoot.distanceToHunter}px) TO EXTRACT-MIN & SWAP!`
                        : `CLICK THE NEAREST TORTOISE TO THE HUNTER TO EXTRACT-MIN & SWAP!`
                      : 'ALL TORTOISES SECURED!'}
                  </div>
                  <div className="text-[11px] font-mono text-[#d8c3ad] truncate">
                    Heap invariant requires lowest distance key to occupy root node [0].
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onStepExecution}
                  className="px-3.5 py-1.5 rounded-full bg-[#222a3d] text-[#ffc174] hover:bg-[#31394d] font-mono text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>Step Execution</span>
                </button>
                <button
                  type="button"
                  onClick={onAutoCompleteRun}
                  title="Simulate Remaining Rounds Automatically"
                  className="px-3.5 py-1.5 rounded-full bg-[#04b4a2]/25 text-[#71f8e4] hover:bg-[#04b4a2]/40 font-mono text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <FastForward className="w-4 h-4" />
                  <span>Auto {sim.totalRounds}-Rounds</span>
                </button>
              </div>
            </div>
          </div>

          {/* Linear Memory Array Ribbon */}
          <div className="w-full bg-[#131b2e] border border-[#222a3d] rounded-2xl p-4 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#4fdbc8]" />
                <h2 className="font-display text-lg font-bold text-[#dae2fd]">
                  Underlying Memory Array Register
                </h2>
              </div>
              <span className="font-mono text-xs text-[#d8c3ad] tabular-nums">
                Continuous Buffer: Heap[0 .. {Math.max(0, sim.minHeap.length - 1)}]
              </span>
            </div>

            {sim.minHeap.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
                {sim.minHeap.map((node, idx) => {
                  const isRoot = idx === 0;
                  const roleLabel = isRoot
                    ? 'ROOT'
                    : idx % 2 === 1
                      ? `2(${Math.floor((idx - 1) / 2)})+1`
                      : `2(${Math.floor((idx - 1) / 2)})+2`;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onInspectNode(node)}
                      className={`text-left flex flex-col gap-1 p-3 rounded-xl transition-all cursor-pointer hover:ring-1 ${
                        isRoot
                          ? 'bg-[#04b4a2]/20 border border-[#4fdbc8]/40 hover:ring-[#4fdbc8]'
                          : 'bg-[#222a3d] border border-[#31394d]/50 hover:ring-[#ffc174]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className={isRoot ? 'text-[#4fdbc8] font-bold' : 'text-[#d8c3ad]'}>
                          [{idx}] {roleLabel}
                        </span>
                        <span className="text-[#9fd1ff]">
                          {isRoot ? 'MIN' : idx % 2 === 1 ? 'L' : 'R'}
                        </span>
                      </div>
                      <div className="font-display text-xl font-bold text-[#dae2fd] tabular-nums">
                        #{node.id}
                      </div>
                      <div
                        className={`text-[11px] font-mono tabular-nums ${
                          isRoot ? 'text-[#4fdbc8] font-semibold' : 'text-[#d8c3ad]'
                        }`}
                      >
                        {hideDistances ? 'Dist: Hidden' : `Dist: ${node.distanceToHunter}px`}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#060e20] text-center font-mono text-xs text-[#4fdbc8]">
                Heap Buffer Empty — All Nodes Extracted Safely
              </div>
            )}

            {/* Formula Help Strip */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#d8c3ad] bg-[#060e20] px-4 py-2 rounded-full">
              <span>
                Left Child = <code className="text-[#4fdbc8]">2i + 1</code>
              </span>
              <span>
                Right Child = <code className="text-[#4fdbc8]">2i + 2</code>
              </span>
              <span>
                Parent Index = <code className="text-[#ffc174]">floor((i - 1) / 2)</code>
              </span>
              <span className="text-[#ffc174] font-semibold">
                Invariant: Array[Parent] ≤ Array[Child]
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT: DSA Min-Heap Inspector Sidebar (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="w-full bg-[#131b2e] border border-[#222a3d] rounded-2xl p-4 shadow-xl flex flex-col gap-4">
            {/* Header with View Toggle */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-[#ffc174]" />
                <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                  Min-Heap State
                </h2>
              </div>
              <div className="flex items-center bg-[#060e20] p-1 rounded-full text-xs font-mono">
                {(['tree', 'array', 'log'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setInspectorTab(tab)}
                    className={`px-3 py-1 rounded-full capitalize transition-all cursor-pointer whitespace-nowrap ${
                      inspectorTab === tab
                        ? 'bg-[#ffc174] text-[#472a00] font-bold shadow'
                        : 'text-[#d8c3ad] hover:text-[#dae2fd]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* TAB 1: Tree Visualizer */}
            {inspectorTab === 'tree' && (
              <div className="relative w-full h-[300px] bg-[#060e20] rounded-xl p-3 shadow-inner overflow-hidden border border-[#222a3d]">
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {sim.minHeap.map((node, i) => {
                    if (i === 0 || i >= treeCoords.length) return null;
                    const parentIdx = Math.floor((i - 1) / 2);
                    const p = treeCoords[parentIdx];
                    const c = treeCoords[i];
                    return (
                      <line
                        key={`edge-${node.id}`}
                        x1={`${p.x}%`}
                        y1={`${p.y}%`}
                        x2={`${c.x}%`}
                        y2={`${c.y}%`}
                        stroke={parentIdx === 0 ? '#4fdbc8' : '#534434'}
                        strokeWidth={parentIdx === 0 ? 2 : 1.5}
                        strokeDasharray={parentIdx === 0 ? undefined : '4 3'}
                        opacity={parentIdx === 0 ? 0.85 : 0.65}
                      />
                    );
                  })}
                </svg>

                {sim.minHeap.map((node, i) => {
                  if (i >= treeCoords.length) return null;
                  const pos = treeCoords[i];
                  const isRoot = i === 0;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onInspectNode(node)}
                      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer focus-visible:outline-none"
                    >
                      <div className="relative">
                        <span
                          className={`absolute -top-2.5 -right-2 px-1.5 rounded-full font-mono text-[9px] font-bold shadow ${
                            isRoot
                              ? 'bg-[#4fdbc8] text-[#003731]'
                              : 'bg-[#31394d] text-[#dae2fd]'
                          }`}
                        >
                          i={i}
                        </span>
                        <div
                          className={`rounded-full flex flex-col items-center justify-center transition-transform group-hover:scale-110 ${
                            isRoot
                              ? 'w-14 h-14 bg-[#222a3d] border-2 border-[#4fdbc8] shadow-[0_0_16px_rgba(79,219,200,0.45)]'
                              : 'w-11 h-11 bg-[#222a3d] border border-[#31394d] shadow-md'
                          }`}
                        >
                          <span
                            className={`font-display font-bold leading-none ${
                              isRoot ? 'text-base text-[#4fdbc8]' : 'text-xs text-[#dae2fd]'
                            }`}
                          >
                            #{node.id}
                          </span>
                          <span className="font-mono text-[9px] text-[#d8c3ad] tabular-nums">
                            {hideDistances ? '???' : node.distanceToHunter}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}

                {sim.minHeap.length === 0 && (
                  <div className="h-full flex items-center justify-center font-mono text-xs text-[#4fdbc8]">
                    Tree Empty — All Tortoises Safe
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Array Slot Register */}
            {inspectorTab === 'array' && (
              <div className="w-full h-[300px] bg-[#060e20] rounded-xl p-3 flex flex-col gap-2 overflow-y-auto border border-[#222a3d]">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#d8c3ad] pb-1.5 border-b border-[#222a3d]">
                  <span>SLOT REGISTER</span>
                  <span>KEY DISTANCE</span>
                  <span>ENTITY</span>
                </div>
                {sim.minHeap.map((node, i) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onInspectNode(node)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                      i === 0
                        ? 'bg-[#222a3d] border border-[#4fdbc8]/40'
                        : 'bg-[#171f33] hover:bg-[#222a3d]'
                    }`}
                  >
                    <span className={i === 0 ? 'text-[#4fdbc8] font-bold' : 'text-[#d8c3ad]'}>
                      [{i}] {i === 0 ? 'Root' : i % 2 === 1 ? 'Child L' : 'Child R'}
                    </span>
                    <span className="text-[#ffc174] font-bold tabular-nums">
                      {hideDistances ? 'Hidden' : `${node.distanceToHunter} px`}
                    </span>
                    <span className="text-[#dae2fd]">Tortoise #{node.id}</span>
                  </button>
                ))}
              </div>
            )}

            {/* TAB 3: Real-Time Operation Log Stream */}
            {inspectorTab === 'log' && (
              <div className="w-full h-[300px] bg-[#060e20] rounded-xl p-3 flex flex-col gap-1.5 font-mono text-[11px] border border-[#222a3d]">
                <div className="flex items-center justify-between text-[#d8c3ad] pb-1.5 border-b border-[#222a3d]">
                  <span>OPERATION LOG STREAM</span>
                  <button
                    type="button"
                    onClick={onClearLogs}
                    className="flex items-center gap-1 text-[#4fdbc8] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto flex flex-col gap-1">
                  {logs.map((entry) => {
                    const color =
                      entry.type === 'success'
                        ? 'text-[#4fdbc8]'
                        : entry.type === 'warn'
                          ? 'text-[#ffc174]'
                          : entry.type === 'error'
                            ? 'text-[#ffb4ab]'
                            : entry.type === 'sys'
                              ? 'text-[#9fd1ff]'
                              : 'text-[#d8c3ad]';
                    return (
                      <div key={entry.id} className={color}>
                        [{entry.time}] {entry.message}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Real-Time Algorithmic Metrics Deck */}
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] text-[#d8c3ad] tracking-wider uppercase font-semibold">
                Heap Telemetry Counters
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#222a3d] p-3 rounded-xl flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-[#d8c3ad]">INSERTS</span>
                    <span className="font-display text-2xl font-bold text-[#dae2fd] tabular-nums">
                      {sim.telemetry.inserts}
                    </span>
                  </div>
                  <PlusCircle className="w-5 h-5 text-[#4fdbc8]" />
                </div>
                <div className="bg-[#222a3d] p-3 rounded-xl flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-[#d8c3ad]">EXTRACTS (POP)</span>
                    <span className="font-display text-2xl font-bold text-[#ffc174] tabular-nums">
                      {sim.telemetry.extracts}
                    </span>
                  </div>
                  <Upload className="w-5 h-5 text-[#f59e0b]" />
                </div>
                <div className="bg-[#222a3d] p-3 rounded-xl flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-[#d8c3ad]">COMPARES</span>
                    <span className="font-display text-2xl font-bold text-[#dae2fd] tabular-nums">
                      {sim.telemetry.compares}
                    </span>
                  </div>
                  <ArrowLeftRight className="w-5 h-5 text-[#9fd1ff]" />
                </div>
                <div className="bg-[#222a3d] p-3 rounded-xl flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-[#d8c3ad]">SWAPS (SIFT)</span>
                    <span className="font-display text-2xl font-bold text-[#4fdbc8] tabular-nums">
                      {sim.telemetry.swaps}
                    </span>
                  </div>
                  <Layers className="w-5 h-5 text-[#4fdbc8]" />
                </div>
              </div>
            </div>

            {/* Big-O Complexity Banner */}
            <div className="w-full bg-[#060e20] p-3 rounded-xl flex items-center justify-between border border-[#222a3d]">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-[#4fdbc8]" />
                <span className="font-mono text-[11px] text-[#d8c3ad]">TIME COMPLEXITY</span>
              </div>
              <span className="font-mono text-sm text-[#ffc174] font-bold">O(log N)</span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[11px] text-[#d8c3ad]">SPACE</span>
                <span className="font-mono text-sm text-[#4fdbc8] font-bold">O(N)</span>
              </div>
            </div>

            {/* Live Step Explanation Box */}
            <div className="w-full bg-[#04b4a2]/12 border border-[#4fdbc8]/25 p-4 rounded-xl flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#4fdbc8]" />
                <span className="font-mono text-xs text-[#4fdbc8] font-bold uppercase tracking-wide">
                  Algorithmic Step Explain
                </span>
              </div>
              <p className="text-xs font-mono text-[#dae2fd] leading-relaxed">
                {currentRoot ? (
                  <>
                    Current root is <strong className="text-[#4fdbc8]">Node #{currentRoot.id}</strong>
                    {!hideDistances && (
                      <>
                        {' '}
                        (min distance:{' '}
                        <span className="text-[#ffc174] font-bold tabular-nums">
                          {currentRoot.distanceToHunter}px
                        </span>
                        )
                      </>
                    )}
                    . Selecting Node #{currentRoot.id} executes{' '}
                    <code className="text-[#ffddb8] bg-[#060e20] px-1.5 py-0.5 rounded font-bold">
                      extractMin()
                    </code>
                    , shields Main Tortoise #{sim.mainTortoiseId}, and sifts remaining candidates to restore heap order.
                  </>
                ) : (
                  'All pond tortoises have been extracted and safely nested!'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
