import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Eye,
  FastForward,
  GitBranch,
  HelpCircle,
  Layers,
  Pause,
  Play,
  PlusCircle,
  Radar,
  RefreshCw,
  Rewind,
  RotateCcw,
  Scale,
  Sliders,
  Terminal,
  Upload,
} from 'lucide-react';
import {
  recordExtractMinFrames,
  recordHeapifyFrames,
  recordInsertFrames,
} from '../engine/MinHeapEngine';
import { soundManager } from '../engine/SoundManager';
import { GameResultsSummary, HeapStepFrame } from '../types/game';

interface LearningLabViewProps {
  missionResult: GameResultsSummary | null;
  onBackToArena: () => void;
}

type LabTab = 'playground' | 'math' | 'code' | 'challenges';

const DEFAULT_HEAP_NODES: Array<{ id: number; distance: number }> = [
  { id: 4, distance: 185 },
  { id: 8, distance: 210 },
  { id: 2, distance: 240 },
  { id: 1, distance: 320 },
  { id: 5, distance: 410 },
  { id: 7, distance: 295 },
  { id: 3, distance: 380 },
];

// Coordinates (% x, y) for up to 15 binary heap nodes (4 tiers)
const LAB_TREE_COORDS: Array<{ x: number; y: number }> = [
  { x: 50, y: 15 }, // 0
  { x: 26, y: 40 }, // 1
  { x: 74, y: 40 }, // 2
  { x: 14, y: 66 }, // 3
  { x: 38, y: 66 }, // 4
  { x: 62, y: 66 }, // 5
  { x: 86, y: 66 }, // 6
  { x: 8, y: 88 }, // 7
  { x: 20, y: 88 }, // 8
  { x: 32, y: 88 }, // 9
  { x: 44, y: 88 }, // 10
  { x: 56, y: 88 }, // 11
  { x: 68, y: 88 }, // 12
  { x: 80, y: 88 }, // 13
  { x: 92, y: 88 }, // 14
];

interface ChallengeQuestion {
  id: string;
  title: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const CHALLENGE_QUESTIONS: ChallengeQuestion[] = [
  {
    id: 'q1',
    title: 'Array Index Mapping',
    prompt:
      'In a 0-indexed Binary Min-Heap array, Tortoise #5 sits at index i = 4. Which index holds its parent node?',
    options: ['Index 1', 'Index 2', 'Index 3', 'Index 0'],
    correctIndex: 0,
    explanation: 'Parent(i) = Math.floor((4 - 1) / 2) = Math.floor(1.5) = 1.',
  },
  {
    id: 'q2',
    title: 'Extract-Min Mechanics',
    prompt:
      'After popping the minimum root from an N-node Min-Heap, what element is temporarily placed at index 0 before siftDown?',
    options: [
      'The smaller of index 1 or 2',
      'The last element at index N - 1',
      'The element with the median distance',
      'Null / sentinel infinity',
    ],
    correctIndex: 1,
    explanation:
      'Moving the last leaf (N - 1) to root [0] preserves the complete binary tree shape in O(1), then siftDown restores heap order in O(log N).',
  },
  {
    id: 'q3',
    title: "Floyd's Build-Heap Complexity",
    prompt:
      'What is the tight worst-case time complexity of building a Min-Heap from an unsorted array of N tortoises using bottom-up heapify?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
    correctIndex: 2,
    explanation:
      'Half the nodes are leaves (0 work), a quarter sift down at most 1 level, etc. The geometric series sums to <= 2N = O(N).',
  },
  {
    id: 'q4',
    title: 'Deterministic Tie-Breaking',
    prompt:
      'Tortoise #7 and Tortoise #3 are both exactly 210px away from the Hunter. Which tortoise must occupy the higher-priority Min-Heap slot?',
    options: [
      'Tortoise #7 (higher ID)',
      'Tortoise #3 (smaller ID)',
      'Whichever was inserted last',
      'Both share index 0',
    ],
    correctIndex: 1,
    explanation:
      'Our comparator falls back to `a.id - b.id` when `distance` is equal, ensuring Tortoise #3 deterministically wins priority.',
  },
];

const FULL_TS_CODE = `export interface HeapNode {
  id: number;
  distance: number;
}

export class TortoiseMinHeap {
  private heap: HeapNode[] = [];

  private compare(a: HeapNode, b: HeapNode): number {
    const diff = a.distance - b.distance;
    return Math.abs(diff) < 0.001 ? a.id - b.id : diff;
  }

  public peekMin(): HeapNode | undefined {
    return this.heap[0];
  }

  public insert(node: HeapNode): void {
    this.heap.push(node);
    this.siftUp(this.heap.length - 1);
  }

  public extractMin(): HeapNode | undefined {
    if (this.heap.length === 0) return undefined;
    const min = this.heap[0];
    const tail = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = tail;
      this.siftDown(0);
    }
    return min;
  }

  private siftUp(index: number): void {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.compare(this.heap[index], this.heap[parent]) >= 0) break;
      [this.heap[index], this.heap[parent]] = [this.heap[parent], this.heap[index]];
      index = parent;
    }
  }

  private siftDown(index: number): void {
    const n = this.heap.length;
    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let smallest = index;
      if (left < n && this.compare(this.heap[left], this.heap[smallest]) < 0) smallest = left;
      if (right < n && this.compare(this.heap[right], this.heap[smallest]) < 0) smallest = right;
      if (smallest === index) break;
      [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
      index = smallest;
    }
  }
}`;

export const LearningLabView: React.FC<LearningLabViewProps> = ({
  missionResult,
  onBackToArena,
}) => {
  const [activeTab, setActiveTab] = useState<LabTab>('playground');

  // Heap playground state
  const [heapNodes, setHeapNodes] = useState<Array<{ id: number; distance: number }>>(() => {
    const res = recordInsertFrames(
      DEFAULT_HEAP_NODES.slice(0, 6),
      DEFAULT_HEAP_NODES[6]
    );
    return res.finalHeap;
  });

  const [inputId, setInputId] = useState<number>(9);
  const [inputDist, setInputDist] = useState<number>(160);
  const [frames, setFrames] = useState<HeapStepFrame[]>(() => {
    // Initialize with the iconic 3-step sift-up frame sequence matching the lab design
    const init = [
      { id: 4, distance: 240 },
      { id: 2, distance: 210 },
      { id: 1, distance: 320 },
      { id: 5, distance: 410 },
      { id: 7, distance: 295 },
      { id: 3, distance: 380 },
    ];
    return recordInsertFrames(init, { id: 8, distance: 185 }).frames;
  });
  const [frameIndex, setFrameIndex] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Math explorer state
  const [mathIndex, setMathIndex] = useState<number>(4);
  const [heapSizeN, setHeapSizeN] = useState<number>(7);

  // Code copy state
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Challenge quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // Sync heapNodes when resetting or stepping
  const currentFrame: HeapStepFrame = frames[frameIndex] ?? {
    stepNumber: 1,
    stageLabel: 'IDLE_INSPECT',
    operation: 'IDLE',
    nodes: heapNodes,
    activeIndices: [0],
    compareIndices: [],
    swapIndices: [],
    highlightCodeLine: 0,
    explanation: 'Min-Heap ready. Use Queue Controller to Insert, Extract Min, Peek, or Heapify.',
    badgeText: 'HEAP_OK',
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => {
        if (prev + 1 >= frames.length) {
          setIsPlaying(false);
          return prev;
        }
        soundManager.play('siftSwap');
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [isPlaying, frames.length]);

  const handleInsert = () => {
    if (currentFrame.nodes.length >= 15) {
      soundManager.play('error');
      return;
    }
    const cleanId = Math.max(1, Math.min(99, Math.round(inputId || 1)));
    const cleanDist = Math.max(10, Math.min(999, Math.round(inputDist || 100)));
    // Avoid duplicate IDs by bumping if needed
    const existingIds = new Set(heapNodes.map((n) => n.id));
    let finalId = cleanId;
    while (existingIds.has(finalId)) {
      finalId = (finalId % 99) + 1;
    }
    const { frames: nextFrames, finalHeap } = recordInsertFrames(heapNodes, {
      id: finalId,
      distance: cleanDist,
    });
    soundManager.play('extract');
    setHeapNodes(finalHeap);
    setFrames(nextFrames);
    setFrameIndex(0);
    setIsPlaying(true);
    setInputId((finalId % 99) + 1);
  };

  const handleExtractMin = () => {
    if (heapNodes.length === 0) {
      soundManager.play('error');
      return;
    }
    const { frames: nextFrames, finalHeap } = recordExtractMinFrames(heapNodes);
    soundManager.play('extract');
    setHeapNodes(finalHeap);
    setFrames(nextFrames);
    setFrameIndex(0);
    setIsPlaying(true);
  };

  const handlePeekMin = () => {
    if (heapNodes.length === 0) {
      soundManager.play('error');
      return;
    }
    const root = heapNodes[0];
    soundManager.play('hint');
    setIsPlaying(false);
    setFrames([
      {
        stepNumber: 1,
        stageLabel: 'PEEK_MIN O(1)',
        operation: 'PEEK',
        nodes: heapNodes.map((n) => ({ ...n })),
        activeIndices: [0],
        compareIndices: [],
        swapIndices: [],
        highlightCodeLine: 1,
        explanation: `O(1) Instant Array Lookup: heap[0] holds Tortoise #${root.id} with minimum distance ${root.distance}px. No structural mutation required.`,
        badgeText: 'O(1) LOOKUP',
      },
    ]);
    setFrameIndex(0);
  };

  const handleHeapifyAll = () => {
    const base =
      heapNodes.length >= 3 ? heapNodes : DEFAULT_HEAP_NODES.map((n) => ({ ...n }));
    const { frames: nextFrames, finalHeap } = recordHeapifyFrames(base);
    soundManager.play('splash');
    setHeapNodes(finalHeap);
    setFrames(nextFrames);
    setFrameIndex(0);
    setIsPlaying(true);
  };

  const handleResetLab = () => {
    soundManager.play('click');
    setIsPlaying(false);
    const seed = [
      { id: 4, distance: 240 },
      { id: 2, distance: 210 },
      { id: 1, distance: 320 },
      { id: 5, distance: 410 },
      { id: 7, distance: 295 },
      { id: 3, distance: 380 },
    ];
    const { frames: nextFrames, finalHeap } = recordInsertFrames(seed, {
      id: 8,
      distance: 185,
    });
    setHeapNodes(finalHeap);
    setFrames(nextFrames);
    setFrameIndex(1);
  };

  const handleLoadMissionTrace = () => {
    if (!missionResult || missionResult.finalHeapDistances.length === 0) return;
    soundManager.play('hint');
    const nodes = missionResult.finalHeapDistances.slice(0, 10).map((dist, idx) => ({
      id: idx + 1,
      distance: dist,
    }));
    const { frames: nextFrames, finalHeap } = recordHeapifyFrames(nodes);
    setHeapNodes(finalHeap);
    setFrames(nextFrames);
    setFrameIndex(0);
    setIsPlaying(true);
  };

  const visibleNodes = currentFrame.nodes.slice(0, 15);

  const codePreviewLines = useMemo(() => {
    if (currentFrame.operation === 'EXTRACT_MIN' || currentFrame.operation === 'HEAPIFY') {
      return [
        { ln: 1, text: 'private siftDown(index: number): void {', indent: 0 },
        { ln: 2, text: 'while (2 * index + 1 < this.heap.length) {', indent: 1 },
        { ln: 3, text: 'const smallest = this.minChildIndex(index);', indent: 2 },
        {
          ln: 4,
          text: 'if (this.heap[index].distance <= this.heap[smallest].distance) break;',
          indent: 2,
        },
        { ln: 5, text: 'this.swap(index, smallest);', indent: 2 },
        { ln: 6, text: 'index = smallest;', indent: 2 },
        { ln: 7, text: '}', indent: 1 },
        { ln: 8, text: '}', indent: 0 },
      ];
    }
    if (currentFrame.operation === 'PEEK') {
      return [
        { ln: 1, text: 'public peekMin(): HeapNode | undefined {', indent: 0 },
        { ln: 2, text: 'return this.heap[0]; // O(1) root inspection', indent: 1 },
        { ln: 3, text: '}', indent: 0 },
      ];
    }
    return [
      { ln: 1, text: 'private siftUp(index: number): void {', indent: 0 },
      { ln: 2, text: 'while (index > 0) {', indent: 1 },
      { ln: 3, text: 'const parent = Math.floor((index - 1) / 2);', indent: 2 },
      {
        ln: 4,
        text: 'if (this.heap[index].distance >= this.heap[parent].distance) break;',
        indent: 2,
      },
      { ln: 5, text: 'this.swap(index, parent);', indent: 2 },
      { ln: 6, text: 'index = parent;', indent: 2 },
      { ln: 7, text: '}', indent: 1 },
      { ln: 8, text: '}', indent: 0 },
    ];
  }, [currentFrame.operation]);

  const answeredCorrectCount = CHALLENGE_QUESTIONS.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="w-full max-w-[1720px] mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
      {/* Lab Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-1">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-[#ffc174]/15 text-[#ffc174] font-mono text-[11px] font-semibold tracking-widest uppercase">
              KERNEL MODULE // HEAP_LAB_V4
            </span>
            <span className="font-mono text-xs text-[#d8c3ad]">
              src/engine/MinHeapEngine.ts
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#04b4a2]/20 text-[#71f8e4] font-mono text-[11px] uppercase">
              O(log n) Rigor
            </span>
            {missionResult && (
              <button
                type="button"
                onClick={handleLoadMissionTrace}
                className="px-3 py-0.5 rounded-full bg-[#f59e0b]/20 hover:bg-[#f59e0b]/30 text-[#ffc174] font-mono text-[11px] font-semibold cursor-pointer transition-colors"
              >
                Load Last Mission ({missionResult.id})
              </button>
            )}
          </div>
          <h1 className="font-display text-3xl lg:text-4xl font-bold text-[#dae2fd] tracking-tight">
            Priority Queue &amp; Min-Heap Laboratory
          </h1>
          <p className="text-sm text-[#d8c3ad] max-w-3xl">
            Interactive telemetry and stateful inspection of the binary min-heap engine powering
            creature prioritization, target tracking, and dynamic hunter distance dispatch.
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex items-center gap-1 bg-[#131b2e] border border-[#222a3d] p-1.5 rounded-full overflow-x-auto self-start lg:self-auto shrink-0">
          {(
            [
              { id: 'playground', label: '1. Interactive Heap Playground' },
              { id: 'math', label: '2. Heapify & Sift Math' },
              { id: 'code', label: '3. TypeScript Engine Code' },
              { id: 'challenges', label: '4. Challenge Problems' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundManager.play('click');
                  setActiveTab(tab.id);
                }}
                className={`px-4 py-1.5 rounded-full font-mono text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#f59e0b] text-[#2a1700] shadow-md'
                    : 'text-[#d8c3ad] hover:text-[#dae2fd] hover:bg-[#222a3d]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: INTERACTIVE HEAP PLAYGROUND */}
      {activeTab === 'playground' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT SECTION: Interactive Heap Sandbox & Controller (5 cols) */}
          <div className="xl:col-span-5 flex flex-col gap-4">
            <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#ffc174]" />
                  <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                    Queue Controller
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#4fdbc8] tracking-widest uppercase">
                  {isPlaying ? 'STEPPING // ACTIVE' : 'MUTATION_BUS // READY'}
                </span>
              </div>

              {/* Parameter Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-[#d8c3ad] uppercase tracking-wider">
                    Tortoise ID (Node Key)
                  </span>
                  <div className="flex items-center bg-[#060e20] border border-[#222a3d] px-3 py-2 rounded-xl">
                    <span className="font-mono text-sm text-[#a08e7a] mr-1.5">#</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={inputId}
                      onChange={(e) => setInputId(Number(e.target.value))}
                      className="w-full bg-transparent font-mono text-sm text-[#ffc174] font-bold outline-none tabular-nums"
                    />
                    <span className="font-mono text-[10px] text-[#a08e7a]">UID</span>
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-[#d8c3ad] uppercase tracking-wider">
                    Distance (Priority Val)
                  </span>
                  <div className="flex items-center bg-[#060e20] border border-[#222a3d] px-3 py-2 rounded-xl">
                    <Radar className="w-4 h-4 text-[#4fdbc8] mr-2 shrink-0" />
                    <input
                      type="number"
                      min={10}
                      max={999}
                      value={inputDist}
                      onChange={(e) => setInputDist(Number(e.target.value))}
                      className="w-full bg-transparent font-mono text-sm text-[#4fdbc8] font-bold outline-none tabular-nums"
                    />
                    <span className="font-mono text-[10px] text-[#a08e7a]">px</span>
                  </div>
                </label>
              </div>

              {/* Primary Action Paddles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleInsert}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-[#f59e0b] text-[#2a1700] hover:brightness-110 active:scale-95 transition-all shadow cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span className="font-mono text-xs mt-1 font-bold">Insert</span>
                  <span className="font-mono text-[10px] opacity-80">O(log n)</span>
                </button>
                <button
                  type="button"
                  onClick={handleExtractMin}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-[#222a3d] text-[#ffb4ab] hover:bg-[#93000a] hover:text-[#ffdad6] active:scale-95 transition-all shadow cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span className="font-mono text-xs mt-1 font-bold">Extract Min</span>
                  <span className="font-mono text-[10px] opacity-80">O(log n)</span>
                </button>
                <button
                  type="button"
                  onClick={handlePeekMin}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-[#222a3d] text-[#4fdbc8] hover:bg-[#04b4a2] hover:text-[#00201c] active:scale-95 transition-all shadow cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span className="font-mono text-xs mt-1 font-bold">Peek Min</span>
                  <span className="font-mono text-[10px] opacity-80">O(1)</span>
                </button>
                <button
                  type="button"
                  onClick={handleHeapifyAll}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-[#222a3d] text-[#9fd1ff] hover:bg-[#5bb8fe] hover:text-[#001d31] active:scale-95 transition-all shadow cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span className="font-mono text-xs mt-1 font-bold">Heapify All</span>
                  <span className="font-mono text-[10px] opacity-80">O(n)</span>
                </button>
              </div>

              {/* Step Playback Controller */}
              <div className="bg-[#060e20] border border-[#222a3d] p-3.5 rounded-xl flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#d8c3ad] uppercase tracking-wider">
                    Step-by-Step Micro-Debugger
                  </span>
                  <span className="text-[#ffc174] font-semibold tabular-nums">
                    STEP {frameIndex + 1} OF {Math.max(1, frames.length)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={frameIndex <= 0}
                    onClick={() => {
                      setIsPlaying(false);
                      soundManager.play('click');
                      setFrameIndex((p) => Math.max(0, p - 1));
                    }}
                    className="flex-1 py-1.5 px-3 rounded-full bg-[#171f33] hover:bg-[#222a3d] disabled:opacity-40 text-[#dae2fd] flex items-center justify-center gap-1.5 font-mono text-xs cursor-pointer"
                  >
                    <Rewind className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundManager.play('click');
                      if (!isPlaying && frameIndex >= frames.length - 1) {
                        setFrameIndex(0);
                      }
                      setIsPlaying((p) => !p);
                    }}
                    className="flex-1 py-1.5 px-3 rounded-full bg-[#f59e0b] text-[#2a1700] font-mono text-xs font-bold flex items-center justify-center gap-1.5 hover:brightness-110 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={frameIndex >= frames.length - 1}
                    onClick={() => {
                      setIsPlaying(false);
                      soundManager.play('siftSwap');
                      setFrameIndex((p) => Math.min(frames.length - 1, p + 1));
                    }}
                    className="flex-1 py-1.5 px-3 rounded-full bg-[#171f33] hover:bg-[#222a3d] disabled:opacity-40 text-[#dae2fd] flex items-center justify-center gap-1.5 font-mono text-xs cursor-pointer"
                  >
                    <span>Next</span>
                    <FastForward className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleResetLab}
                    title="Reset heap sandbox state"
                    className="py-1.5 px-3 rounded-full bg-[#171f33] text-[#d8c3ad] hover:text-[#dae2fd] hover:bg-[#222a3d] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Active Step Explanation Callout Banner */}
              <div className="bg-[#171f33] border border-[#222a3d] p-4 rounded-xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#ffc174]/20 text-[#ffc174] flex items-center justify-center shrink-0 mt-0.5">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="font-mono text-xs font-bold text-[#ffc174]">
                      {currentFrame.stageLabel}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#060e20] font-mono text-[10px] text-[#4fdbc8]">
                      {currentFrame.badgeText}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-[#dae2fd] leading-relaxed">
                    {currentFrame.explanation}
                  </p>
                </div>
              </div>
            </div>

            {/* Embedded Code View / Engine Inspector */}
            <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col gap-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[#4fdbc8]" />
                  <span className="font-mono text-xs font-bold text-[#dae2fd]">
                    MinHeap Implementation Preview
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#a08e7a]">
                  {currentFrame.operation === 'EXTRACT_MIN' || currentFrame.operation === 'HEAPIFY'
                    ? 'siftDown() trace'
                    : currentFrame.operation === 'PEEK'
                      ? 'peekMin() O(1)'
                      : 'siftUp() loop'}
                </span>
              </div>

              <div className="bg-[#060e20] border border-[#222a3d] p-3.5 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed">
                <div className="text-[#a08e7a] text-[11px] select-none mb-1">
                  // Active TypeScript kernel sift routine
                </div>
                {codePreviewLines.map((line) => {
                  const isHighlighted = currentFrame.highlightCodeLine === line.ln;
                  return (
                    <div
                      key={line.ln}
                      style={{ paddingLeft: `${line.indent * 16 + 8}px` }}
                      className={`py-0.5 pr-2 rounded flex items-center justify-between gap-2 ${
                        isHighlighted
                          ? 'bg-[#ffc174]/15 text-[#ffc174] font-semibold'
                          : 'text-[#dae2fd]/85'
                      }`}
                    >
                      <span>{line.text}</span>
                      {isHighlighted && (
                        <span className="text-[10px] text-[#4fdbc8] uppercase font-bold shrink-0">
                          ← EXECUTING
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT SECTION: Synchronized Dual Visualizer (7 cols) */}
          <div className="xl:col-span-7 flex flex-col gap-4">
            <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col gap-4 shadow-xl relative overflow-hidden">
              {/* Diagram Top Toolbar & Math Formula Badges */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-[#ffc174]" />
                  <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                    Binary Tree Visualizer
                  </h2>
                </div>
                <div className="flex items-center gap-2 flex-wrap bg-[#060e20] border border-[#222a3d] px-3 py-1.5 rounded-full font-mono text-[11px]">
                  <span className="text-[#d8c3ad]">
                    Parent(i): <strong className="text-[#ffc174]">⌊(i-1)/2⌋</strong>
                  </span>
                  <span className="text-[#534434]">|</span>
                  <span className="text-[#d8c3ad]">
                    Left: <strong className="text-[#4fdbc8]">2i+1</strong>
                  </span>
                  <span className="text-[#534434]">|</span>
                  <span className="text-[#d8c3ad]">
                    Right: <strong className="text-[#9fd1ff]">2i+2</strong>
                  </span>
                </div>
              </div>

              {/* Interactive Node Canvas Area */}
              <div className="relative w-full h-[400px] bg-[#060e20] border border-[#222a3d] rounded-xl overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffc174_1px,transparent_1px)] [background-size:20px_20px]" />

                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {visibleNodes.map((node, i) => {
                    if (i === 0 || i >= LAB_TREE_COORDS.length) return null;
                    const pIdx = Math.floor((i - 1) / 2);
                    const p = LAB_TREE_COORDS[pIdx];
                    const c = LAB_TREE_COORDS[i];
                    const isActiveEdge =
                      currentFrame.swapIndices.includes(i) ||
                      currentFrame.compareIndices.includes(i);
                    return (
                      <line
                        key={`lab-edge-${node.id}-${i}`}
                        x1={`${p.x}%`}
                        y1={`${p.y}%`}
                        x2={`${c.x}%`}
                        y2={`${c.y}%`}
                        stroke={isActiveEdge ? '#ffc174' : '#534434'}
                        strokeWidth={isActiveEdge ? 2.5 : 1.75}
                        strokeDasharray={isActiveEdge ? undefined : '4 4'}
                      />
                    );
                  })}
                </svg>

                {visibleNodes.map((node, i) => {
                  const pos = LAB_TREE_COORDS[i];
                  if (!pos) return null;
                  const isSifting =
                    currentFrame.activeIndices.includes(i) ||
                    currentFrame.swapIndices.includes(i);
                  const isCompare = currentFrame.compareIndices.includes(i) && !isSifting;
                  const isRoot = i === 0;

                  return (
                    <button
                      key={`lab-node-${node.id}-${i}`}
                      type="button"
                      onClick={() => {
                        soundManager.play('click');
                        setMathIndex(i);
                        setInputId(node.id);
                        setInputDist(node.distance);
                      }}
                      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-all duration-300 ${
                        isSifting ? 'z-20 scale-105' : 'z-10'
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] font-bold mb-1 whitespace-nowrap flex items-center gap-0.5 ${
                          isSifting
                            ? 'text-[#ffc174]'
                            : isCompare || isRoot
                              ? 'text-[#4fdbc8]'
                              : 'text-[#a08e7a]'
                        }`}
                      >
                        {isSifting && <ArrowUp className="w-3 h-3" />}
                        {isRoot && !isSifting
                          ? 'ROOT [0]'
                          : isSifting
                            ? `[${i}] SIFTING`
                            : isCompare
                              ? `[${i}] COMPARE`
                              : `[${i}]`}
                      </span>

                      <div
                        className={`rounded-full flex flex-col items-center justify-center transition-transform hover:scale-105 ${
                          visibleNodes.length > 7 ? 'w-12 h-12' : 'w-15 h-15'
                        } ${
                          isSifting
                            ? 'bg-[#f59e0b] text-[#2a1700] ring-4 ring-[#ffc174]/50 shadow-2xl'
                            : isCompare || isRoot
                              ? 'bg-[#2d3449] text-[#4fdbc8] ring-2 ring-[#4fdbc8] shadow-xl'
                              : 'bg-[#171f33] text-[#dae2fd] border border-[#31394d] shadow-md'
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-80 leading-none">
                          #{node.id}
                        </span>
                        <span className="font-display text-base font-bold leading-tight tabular-nums">
                          {node.distance}
                        </span>
                        {visibleNodes.length <= 7 && (
                          <span className="font-mono text-[9px] opacity-75 leading-none">px</span>
                        )}
                      </div>
                    </button>
                  );
                })}

                {visibleNodes.length === 0 && (
                  <div className="h-full flex items-center justify-center font-mono text-xs text-[#4fdbc8]">
                    Heap is empty — click Insert or Heapify All to populate nodes.
                  </div>
                )}

                {/* Legend Bar */}
                <div className="absolute bottom-2.5 left-3 flex flex-wrap items-center gap-3 text-[11px] font-mono bg-[#131b2e]/95 border border-[#222a3d] px-3 py-1.5 rounded-full">
                  <span className="flex items-center gap-1.5 text-[#dae2fd]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" /> Sifting (Active)
                  </span>
                  <span className="flex items-center gap-1.5 text-[#dae2fd]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4fdbc8]" /> Comparison Target
                  </span>
                  <span className="flex items-center gap-1.5 text-[#d8c3ad]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2d3449]" /> Stable
                  </span>
                </div>
              </div>

              {/* Sequential Memory Buffer Representation */}
              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#d8c3ad] uppercase tracking-wider">
                    Sequential Memory Buffer Representation (heap: Tortoise[])
                  </span>
                  <span className="text-[#9fd1ff] tabular-nums">
                    Length: {visibleNodes.length} / Capacity: 16
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {visibleNodes.map((node, i) => {
                    const isSifting =
                      currentFrame.activeIndices.includes(i) ||
                      currentFrame.swapIndices.includes(i);
                    const isCompare = currentFrame.compareIndices.includes(i) && !isSifting;
                    return (
                      <div
                        key={`buf-${node.id}-${i}`}
                        className={`flex flex-col items-center p-1.5 rounded-xl transition-all ${
                          isSifting
                            ? 'bg-[#f59e0b]/20 ring-2 ring-[#ffc174]'
                            : isCompare || i === 0
                              ? 'bg-[#171f33] ring-1 ring-[#4fdbc8]'
                              : 'bg-[#171f33]'
                        }`}
                      >
                        <span
                          className={`font-mono text-[10px] font-bold ${
                            isSifting
                              ? 'text-[#ffc174]'
                              : i === 0
                                ? 'text-[#4fdbc8]'
                                : 'text-[#a08e7a]'
                          }`}
                        >
                          {isSifting ? 'SWAP' : i === 0 ? 'ROOT' : `#${node.id}`}
                        </span>
                        <div
                          className={`w-full py-1 my-1 rounded text-center font-mono text-sm font-bold tabular-nums ${
                            isSifting
                              ? 'bg-[#f59e0b] text-[#2a1700]'
                              : isCompare || i === 0
                                ? 'bg-[#2d3449] text-[#4fdbc8]'
                                : 'bg-[#060e20] text-[#dae2fd]'
                          }`}
                        >
                          {node.distance}
                        </div>
                        <span className="font-mono text-[10px] text-[#a08e7a] tabular-nums">
                          i = {i}
                        </span>
                      </div>
                    );
                  })}

                  {visibleNodes.length < 16 && (
                    <div className="flex flex-col items-center p-1.5 rounded-xl bg-[#060e20]/70">
                      <span className="font-mono text-[10px] text-[#534434]">NIL</span>
                      <div className="w-full py-1 my-1 text-center font-mono text-sm text-[#534434]">
                        --
                      </div>
                      <span className="font-mono text-[10px] text-[#534434] tabular-nums">
                        i = {visibleNodes.length}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HEAPIFY & SIFT MATH */}
      {activeTab === 'math' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#ffc174]">
                Interactive Array-Index Arithmetic
              </h2>
              <span className="font-mono text-xs text-[#4fdbc8]">0-INDEXED HEAP</span>
            </div>
            <p className="text-sm text-[#d8c3ad]">
              Select any array slot <code className="text-[#ffc174]">i</code> to inspect how a
              contiguous array maps directly to parent and child pointers without storing tree
              references.
            </p>

            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 12 }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    soundManager.play('click');
                    setMathIndex(idx);
                  }}
                  className={`w-10 h-10 rounded-xl font-mono text-xs font-bold cursor-pointer transition-all tabular-nums ${
                    mathIndex === idx
                      ? 'bg-[#f59e0b] text-[#2a1700] shadow-md'
                      : 'bg-[#222a3d] text-[#dae2fd] hover:bg-[#31394d]'
                  }`}
                >
                  [{idx}]
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs pt-2">
              <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#222a3d]">
                <div className="text-[#d8c3ad]">Parent Index</div>
                <div className="text-lg font-bold text-[#ffc174] mt-1 tabular-nums">
                  {mathIndex === 0 ? 'ROOT (None)' : Math.floor((mathIndex - 1) / 2)}
                </div>
                <div className="text-[11px] text-[#a08e7a] mt-0.5">
                  floor(({mathIndex} - 1) / 2)
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#222a3d]">
                <div className="text-[#d8c3ad]">Tree Depth Level</div>
                <div className="text-lg font-bold text-[#9fd1ff] mt-1 tabular-nums">
                  Level {Math.floor(Math.log2(mathIndex + 1))}
                </div>
                <div className="text-[11px] text-[#a08e7a] mt-0.5">
                  floor(log2({mathIndex} + 1))
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#222a3d]">
                <div className="text-[#d8c3ad]">Left Child Index</div>
                <div className="text-lg font-bold text-[#4fdbc8] mt-1 tabular-nums">
                  {2 * mathIndex + 1}
                </div>
                <div className="text-[11px] text-[#a08e7a] mt-0.5">2({mathIndex}) + 1</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#060e20] border border-[#222a3d]">
                <div className="text-[#d8c3ad]">Right Child Index</div>
                <div className="text-lg font-bold text-[#4fdbc8] mt-1 tabular-nums">
                  {2 * mathIndex + 2}
                </div>
                <div className="text-[11px] text-[#a08e7a] mt-0.5">2({mathIndex}) + 2</div>
              </div>
            </div>
          </div>

          <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#4fdbc8]">
                Why Bottom-Up Heapify is O(N)
              </h2>
              <span className="font-mono text-xs text-[#ffc174] tabular-nums">
                N = {heapSizeN} NODES
              </span>
            </div>
            <p className="text-sm text-[#d8c3ad]">
              Floyd&apos;s algorithm starts at the last internal node{' '}
              <code className="text-[#4fdbc8]">floor(N/2) - 1</code> and sifts downward. Most nodes
              are near the bottom with 0 or 1 sift height!
            </p>
            <input
              type="range"
              min={3}
              max={15}
              value={heapSizeN}
              onChange={(e) => setHeapSizeN(Number(e.target.value))}
              className="w-full accent-[#4fdbc8] cursor-pointer"
            />
            <div className="grid grid-cols-3 gap-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#222a3d]">
                <div className="text-[#d8c3ad]">Leaf Nodes (0 work)</div>
                <div className="text-xl font-bold text-[#4fdbc8] mt-1 tabular-nums">
                  {Math.ceil(heapSizeN / 2)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#222a3d]">
                <div className="text-[#d8c3ad]">First Internal Index</div>
                <div className="text-xl font-bold text-[#ffc174] mt-1 tabular-nums">
                  {Math.floor(heapSizeN / 2) - 1}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#060e20] border border-[#222a3d]">
                <div className="text-[#d8c3ad]">Max Swaps Bound</div>
                <div className="text-xl font-bold text-[#9fd1ff] mt-1 tabular-nums">
                  &le; {2 * heapSizeN}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TYPESCRIPT ENGINE CODE */}
      {activeTab === 'code' && (
        <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-[#4fdbc8]" />
              <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                Complete TortoiseMinHeap TypeScript Kernel
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(FULL_TS_CODE).catch(() => {});
                setCopiedCode(true);
                soundManager.play('click');
                setTimeout(() => setCopiedCode(false), 1800);
              }}
              className="px-4 py-1.5 rounded-full bg-[#222a3d] hover:bg-[#31394d] text-[#ffc174] font-mono text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copied!' : 'Copy TypeScript'}</span>
            </button>
          </div>
          <pre className="bg-[#060e20] border border-[#222a3d] rounded-xl p-5 font-mono text-xs text-[#dae2fd] overflow-x-auto leading-relaxed">
            <code>{FULL_TS_CODE}</code>
          </pre>
        </div>
      )}

      {/* TAB 4: CHALLENGE PROBLEMS */}
      {activeTab === 'challenges' && (
        <div className="flex flex-col gap-4">
          <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-5 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-[#ffc174]" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#dae2fd]">
                  Min-Heap Mastery Verification
                </h2>
                <p className="text-xs font-mono text-[#d8c3ad]">
                  Test your understanding of heap invariants, complexity bounds, and deterministic
                  tie-breaking.
                </p>
              </div>
            </div>
            <div className="px-4 py-1.5 rounded-full bg-[#060e20] border border-[#222a3d] font-mono text-xs font-bold text-[#4fdbc8] tabular-nums">
              SCORE: {answeredCorrectCount} / {CHALLENGE_QUESTIONS.length} VERIFIED
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CHALLENGE_QUESTIONS.map((q) => {
              const chosen = selectedAnswers[q.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-5 flex flex-col gap-3 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#ffc174] uppercase font-bold">
                      {q.title}
                    </span>
                    {isAnswered && (
                      <span
                        className={`flex items-center gap-1 font-mono text-[11px] font-bold ${
                          isCorrect ? 'text-[#4fdbc8]' : 'text-[#ffb4ab]'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> CORRECT
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3.5 h-3.5" /> TRY AGAIN
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#dae2fd] leading-relaxed">{q.prompt}</p>

                  <div className="flex flex-col gap-2">
                    {q.options.map((opt, idx) => {
                      const picked = chosen === idx;
                      const right = idx === q.correctIndex;
                      let btnStyle =
                        'bg-[#171f33] hover:bg-[#222a3d] text-[#dae2fd] border-[#222a3d]';
                      if (picked && right) {
                        btnStyle =
                          'bg-[#04b4a2]/25 text-[#71f8e4] border-[#4fdbc8] font-semibold';
                      } else if (picked && !right) {
                        btnStyle = 'bg-[#93000a]/35 text-[#ffb4ab] border-[#ffb4ab]';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            soundManager.play(idx === q.correctIndex ? 'extract' : 'error');
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }));
                          }}
                          className={`text-left px-3.5 py-2 rounded-xl border font-mono text-xs transition-colors cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="p-3 rounded-xl bg-[#060e20] border border-[#222a3d] font-mono text-[11px] text-[#d8c3ad]">
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* BOTTOM KNOWLEDGE CARDS (3-Column Architecture) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
        {/* Card A */}
        <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-lg">
          <div className="flex flex-col gap-2">
            <div className="w-10 h-10 rounded-full bg-[#ffc174]/15 text-[#ffc174] flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#dae2fd]">
              Why Min-Heap over Sorted Array?
            </h2>
            <p className="text-sm text-[#d8c3ad] leading-relaxed">
              A sorted array offers instant <code className="text-[#4fdbc8]">O(1)</code> peek and
              min-extraction, but inserting a dynamic target costs{' '}
              <code className="text-[#ffb4ab]">O(n)</code> shifting overhead.
            </p>
          </div>
          <div className="bg-[#060e20] border border-[#222a3d] p-3.5 rounded-xl flex flex-col gap-1.5 font-mono text-xs">
            <div className="flex justify-between text-[11px] text-[#a08e7a]">
              <span>Operation</span>
              <span className="text-[#ffc174] font-bold">Min-Heap</span>
              <span>Sorted Array</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#dae2fd]">Insert(node)</span>
              <span className="text-[#ffc174] font-bold">O(log n)</span>
              <span className="text-[#ffb4ab]">O(n)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#dae2fd]">ExtractMin()</span>
              <span className="text-[#ffc174] font-bold">O(log n)</span>
              <span className="text-[#4fdbc8] font-bold">O(1)</span>
            </div>
          </div>
        </div>

        {/* Card B */}
        <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-lg">
          <div className="flex flex-col gap-2">
            <div className="w-10 h-10 rounded-full bg-[#4fdbc8]/15 text-[#4fdbc8] flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#dae2fd]">
              Deterministic Tie-Breaking
            </h2>
            <p className="text-sm text-[#d8c3ad] leading-relaxed">
              When two tortoises are equidistant to the pond perimeter, the heap comparator applies
              secondary key tie-breaking to avoid race conditions.
            </p>
          </div>
          <div className="bg-[#060e20] border border-[#222a3d] p-3.5 rounded-xl flex flex-col gap-1.5 font-mono text-xs">
            <span className="text-[10px] text-[#a08e7a] uppercase tracking-wider">
              Comparator Invariant
            </span>
            <div className="text-[#ffc174]">diff = a.distance - b.distance</div>
            <div className="text-[#4fdbc8]">if (diff === 0) return a.id - b.id;</div>
            <div className="text-[11px] text-[#71f8e4] pt-1">
              Result: Smaller Tortoise ID receives priority dispatch.
            </div>
          </div>
        </div>

        {/* Card C */}
        <div className="bg-[#131b2e] border border-[#222a3d] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-lg">
          <div className="flex flex-col gap-2">
            <div className="w-10 h-10 rounded-full bg-[#9fd1ff]/15 text-[#9fd1ff] flex items-center justify-center">
              <Radar className="w-5 h-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#dae2fd]">
              Hunter Gap Telemetry
            </h2>
            <p className="text-sm text-[#d8c3ad] leading-relaxed">
              Each successful min-extraction moves the robotic tracker 25% closer to the target
              quadrant. Pacing relies directly on heap traversal velocity.
            </p>
          </div>
          <div className="bg-[#060e20] border border-[#222a3d] p-3.5 rounded-xl flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-[#a08e7a] uppercase tracking-wider">Decay Function</span>
              <span className="text-[#9fd1ff] font-bold">ΔGap = -25%</span>
            </div>
            <div className="font-mono text-lg font-bold text-[#ffc174]">
              gap<sub className="text-xs">k+1</sub> = gap<sub className="text-xs">k</sub> × 0.75
            </div>
            <div className="w-full bg-[#171f33] h-2 rounded-full overflow-hidden">
              <div className="bg-[#9fd1ff] h-full w-3/4 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Return bar */}
      <div className="flex items-center justify-between pt-2">
        <span className="font-mono text-xs text-[#d8c3ad] flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-[#4fdbc8]" />
          Tip: Click any node in the Binary Tree Visualizer to load its ID &amp; Distance into the
          controller.
        </span>
        <button
          type="button"
          onClick={onBackToArena}
          className="px-5 py-2 rounded-full bg-[#222a3d] hover:bg-[#31394d] text-[#ffc174] font-mono text-xs font-bold cursor-pointer transition-colors"
        >
          Return to Game Arena
        </button>
      </div>
    </div>
  );
};
