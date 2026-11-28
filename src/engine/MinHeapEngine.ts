import {
  Difficulty,
  GameResultsSummary,
  HeapStepFrame,
  HeapTelemetry,
  HunterEntity,
  LevelDefinition,
  Point,
  RoundStepAudit,
  TortoiseEntity,
} from '../types/game';

export const POND_BOUNDS = { width: 800, height: 500 };

export function calculateEuclideanDistance(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export const CAMPAIGN_LEVELS: LevelDefinition[] = [
  {
    levelNumber: 1,
    sectorCode: 'Sector 01-A',
    name: 'Shallow Cove',
    subtitle: 'Northeast ambush · Visible distances · 4-node warm-up',
    tortoiseCount: 4,
    difficulty: 'beginner',
    hunterPos: { x: 685, y: 114 },
    mainPos: { x: 390, y: 215 },
    hunterAdvanceFactor: 0.22,
    candidateAnchors: [
      { x: 240, y: 175, variant: 'emerald' },
      { x: 205, y: 318, variant: 'teal' },
      { x: 525, y: 318, variant: 'emerald' },
      { x: 475, y: 118, variant: 'teal' },
      { x: 335, y: 335, variant: 'emerald' },
      { x: 110, y: 145, variant: 'teal' },
      { x: 650, y: 270, variant: 'emerald' },
      { x: 340, y: 112, variant: 'teal' },
      { x: 585, y: 205, variant: 'emerald' },
      { x: 102, y: 268, variant: 'teal' },
    ],
  },
  {
    levelNumber: 2,
    sectorCode: 'Sector 02-B',
    name: 'Emerald Lagoon',
    subtitle: 'Northwest flank · 6 nodes · Depth-2 sift drills',
    tortoiseCount: 6,
    difficulty: 'beginner',
    hunterPos: { x: 112, y: 116 },
    mainPos: { x: 440, y: 215 },
    hunterAdvanceFactor: 0.25,
    candidateAnchors: [
      { x: 295, y: 122, variant: 'teal' },
      { x: 215, y: 262, variant: 'emerald' },
      { x: 595, y: 150, variant: 'teal' },
      { x: 530, y: 325, variant: 'emerald' },
      { x: 355, y: 330, variant: 'teal' },
      { x: 675, y: 265, variant: 'emerald' },
      { x: 120, y: 315, variant: 'teal' },
      { x: 470, y: 112, variant: 'emerald' },
      { x: 685, y: 125, variant: 'teal' },
      { x: 290, y: 200, variant: 'emerald' },
    ],
  },
  {
    levelNumber: 3,
    sectorCode: 'Sector 03-C',
    name: 'Twin Lily Crossing',
    subtitle: 'Top-center dive · Hidden distances · Visual estimation',
    tortoiseCount: 7,
    difficulty: 'intermediate',
    hunterPos: { x: 400, y: 112 },
    mainPos: { x: 400, y: 322 },
    hunterAdvanceFactor: 0.26,
    candidateAnchors: [
      { x: 255, y: 155, variant: 'emerald' },
      { x: 560, y: 180, variant: 'teal' },
      { x: 150, y: 225, variant: 'emerald' },
      { x: 645, y: 270, variant: 'teal' },
      { x: 235, y: 325, variant: 'emerald' },
      { x: 525, y: 328, variant: 'teal' },
      { x: 112, y: 128, variant: 'emerald' },
      { x: 685, y: 132, variant: 'teal' },
      { x: 320, y: 238, variant: 'emerald' },
      { x: 485, y: 245, variant: 'teal' },
    ],
  },
  {
    levelNumber: 4,
    sectorCode: 'Sector 04-D',
    name: 'Sunken Reef Ambush',
    subtitle: 'Southeast surge · 8 nodes · Cross-pond prioritization',
    tortoiseCount: 8,
    difficulty: 'intermediate',
    hunterPos: { x: 682, y: 318 },
    mainPos: { x: 230, y: 168 },
    hunterAdvanceFactor: 0.28,
    candidateAnchors: [
      { x: 545, y: 280, variant: 'teal' },
      { x: 445, y: 330, variant: 'emerald' },
      { x: 620, y: 158, variant: 'teal' },
      { x: 375, y: 195, variant: 'emerald' },
      { x: 295, y: 318, variant: 'teal' },
      { x: 485, y: 116, variant: 'emerald' },
      { x: 130, y: 280, variant: 'teal' },
      { x: 118, y: 122, variant: 'emerald' },
      { x: 335, y: 115, variant: 'teal' },
      { x: 685, y: 118, variant: 'emerald' },
    ],
  },
  {
    levelNumber: 5,
    sectorCode: 'Sector 05-E',
    name: 'Whirlpool Gauntlet',
    subtitle: 'Southwest breach · Expert Sudden Death · 9 nodes',
    tortoiseCount: 9,
    difficulty: 'expert',
    hunterPos: { x: 116, y: 316 },
    mainPos: { x: 555, y: 162 },
    hunterAdvanceFactor: 0.3,
    candidateAnchors: [
      { x: 245, y: 295, variant: 'emerald' },
      { x: 150, y: 185, variant: 'teal' },
      { x: 360, y: 328, variant: 'emerald' },
      { x: 310, y: 150, variant: 'teal' },
      { x: 485, y: 295, variant: 'emerald' },
      { x: 425, y: 225, variant: 'teal' },
      { x: 655, y: 290, variant: 'emerald' },
      { x: 215, y: 115, variant: 'teal' },
      { x: 682, y: 135, variant: 'emerald' },
      { x: 430, y: 115, variant: 'teal' },
    ],
  },
  {
    levelNumber: 6,
    sectorCode: 'Sector 06-Ω',
    name: 'Abyssal Apex',
    subtitle: 'Center vortex boss · 10 concentric nodes · Sudden Death',
    tortoiseCount: 10,
    difficulty: 'expert',
    hunterPos: { x: 400, y: 220 },
    mainPos: { x: 678, y: 126 },
    hunterAdvanceFactor: 0.32,
    candidateAnchors: [
      { x: 400, y: 112, variant: 'teal' },
      { x: 515, y: 175, variant: 'emerald' },
      { x: 280, y: 175, variant: 'teal' },
      { x: 505, y: 305, variant: 'emerald' },
      { x: 265, y: 315, variant: 'teal' },
      { x: 648, y: 226, variant: 'emerald' },
      { x: 145, y: 245, variant: 'teal' },
      { x: 120, y: 125, variant: 'emerald' },
      { x: 390, y: 336, variant: 'teal' },
      { x: 660, y: 335, variant: 'emerald' },
    ],
  },
];

export function getLevelDefinition(levelNumber: number): LevelDefinition {
  const clamped = Math.max(1, Math.min(CAMPAIGN_LEVELS.length, Math.round(levelNumber || 1)));
  return CAMPAIGN_LEVELS[clamped - 1];
}

export interface PondSimulationState {
  levelNumber: number;
  levelName: string;
  sectorCode: string;
  hunterAdvanceFactor: number;
  round: number;
  totalRounds: number;
  lives: number;
  maxLives: number;
  score: number;
  streak: number;
  hintsUsed: number;
  difficulty: Difficulty;
  tortoiseCount: number;
  hunter: HunterEntity;
  mainTortoiseId: number;
  tortoises: TortoiseEntity[];
  minHeap: TortoiseEntity[];
  telemetry: HeapTelemetry;
  auditLog: RoundStepAudit[];
  roundStartTimestamp: number;
  totalAttempts: number;
  successfulAttempts: number;
}

/**
 * Creates a deterministic, visually balanced pond layout for the selected campaign level
 * and N candidate tortoises + 1 Main Target (#1).
 */
export function createInitialPondSimulation(
  tortoiseCount: number,
  difficulty: Difficulty,
  levelNumber: number = 1
): PondSimulationState {
  const level = getLevelDefinition(levelNumber);
  const clampedCount = Math.max(2, Math.min(10, tortoiseCount));
  const maxLives = difficulty === 'expert' ? 1 : 3;

  const hunterPos: Point = { ...level.hunterPos };
  const mainPos: Point = { ...level.mainPos };
  const candidateAnchors = level.candidateAnchors;

  // Assign distinct readable IDs (#1 is Main Target; candidates are #3, #5, #7, #2, #4, #6, #8, #9, #10, #11)
  const candidateIds = [3, 5, 7, 2, 4, 6, 8, 9, 10, 11];

  const mainTortoise: TortoiseEntity = {
    id: 1,
    pos: { ...mainPos },
    distanceToHunter: Math.round(calculateEuclideanDistance(mainPos, hunterPos)),
    isMain: true,
    isSafe: false,
    heapIndex: -1,
    variant: 'amber',
  };

  const tortoises: TortoiseEntity[] = [mainTortoise];
  for (let i = 0; i < clampedCount; i++) {
    const anchor = candidateAnchors[i % candidateAnchors.length];
    const id = candidateIds[i];
    const pos = { x: anchor.x, y: anchor.y };
    tortoises.push({
      id,
      pos,
      distanceToHunter: Math.round(calculateEuclideanDistance(pos, hunterPos)),
      isMain: false,
      isSafe: false,
      heapIndex: -1,
      variant: anchor.variant,
    });
  }

  const telemetry: HeapTelemetry = {
    inserts: 0,
    extracts: 0,
    compares: 0,
    swaps: 0,
  };

  const minHeap = buildMinHeapFromCandidates(tortoises, hunterPos, telemetry);

  return {
    levelNumber: level.levelNumber,
    levelName: level.name,
    sectorCode: level.sectorCode,
    hunterAdvanceFactor: level.hunterAdvanceFactor,
    round: 1,
    totalRounds: clampedCount,
    lives: maxLives,
    maxLives,
    score: 0,
    streak: 0,
    hintsUsed: 0,
    difficulty,
    tortoiseCount: clampedCount,
    hunter: {
      pos: hunterPos,
      speed: Number(
        (
          (difficulty === 'expert' ? 1.8 : difficulty === 'intermediate' ? 1.4 : 1.1) +
          (level.levelNumber - 1) * 0.1
        ).toFixed(1)
      ),
      threatLevel: 'safe',
    },
    mainTortoiseId: 1,
    tortoises,
    minHeap,
    telemetry,
    auditLog: [],
    roundStartTimestamp: Date.now(),
    totalAttempts: 0,
    successfulAttempts: 0,
  };
}

function compareTortoises(a: TortoiseEntity, b: TortoiseEntity, telemetry: HeapTelemetry): number {
  telemetry.compares++;
  const diff = a.distanceToHunter - b.distanceToHunter;
  if (Math.abs(diff) < 0.001) {
    return a.id - b.id;
  }
  return diff;
}

function siftUp(heap: TortoiseEntity[], index: number, telemetry: HeapTelemetry): void {
  let curr = index;
  while (curr > 0) {
    const parent = Math.floor((curr - 1) / 2);
    if (compareTortoises(heap[curr], heap[parent], telemetry) < 0) {
      telemetry.swaps++;
      const tmp = heap[curr];
      heap[curr] = heap[parent];
      heap[parent] = tmp;
      heap[curr].heapIndex = curr;
      heap[parent].heapIndex = parent;
      curr = parent;
    } else {
      break;
    }
  }
}

export function buildMinHeapFromCandidates(
  tortoises: TortoiseEntity[],
  hunterPos: Point,
  telemetry: HeapTelemetry
): TortoiseEntity[] {
  const heap: TortoiseEntity[] = [];
  tortoises.forEach((t) => {
    t.distanceToHunter = Math.round(calculateEuclideanDistance(t.pos, hunterPos));
    if (!t.isMain && !t.isSafe) {
      telemetry.inserts++;
      heap.push(t);
      t.heapIndex = heap.length - 1;
      siftUp(heap, heap.length - 1, telemetry);
    } else {
      t.heapIndex = -1;
    }
  });
  return heap;
}

export function processTortoiseSelection(
  sim: PondSimulationState,
  selectedId: number
): {
  nextSim: PondSimulationState;
  outcome: 'correct' | 'wrong' | 'ignored' | 'victory' | 'game_over';
  message: string;
  pointsEarned: number;
  extractedNodeId?: number;
  expectedRootId?: number;
} {
  // Deep clone entities to keep React state immutable
  const tortoises: TortoiseEntity[] = sim.tortoises.map((t) => ({
    ...t,
    pos: { ...t.pos },
  }));
  const telemetry: HeapTelemetry = { ...sim.telemetry };
  const candidate = tortoises.find((t) => t.id === selectedId);

  if (!candidate) {
    return {
      nextSim: sim,
      outcome: 'ignored',
      message: `Tortoise #${selectedId} not found in pond register.`,
      pointsEarned: 0,
    };
  }
  if (candidate.isSafe) {
    return {
      nextSim: sim,
      outcome: 'ignored',
      message: `Tortoise #${selectedId} is already bubble-shielded & safe in the nest.`,
      pointsEarned: 0,
    };
  }
  if (candidate.isMain) {
    return {
      nextSim: sim,
      outcome: 'ignored',
      message: `Tortoise #${selectedId} is currently the endangered Main Target! Click the nearest candidate tortoise to extract & swap.`,
      pointsEarned: 0,
    };
  }

  // Re-evaluate root from current minHeap IDs
  const currentHeap = sim.minHeap
    .map((h) => tortoises.find((t) => t.id === h.id)!)
    .filter(Boolean);
  const root = currentHeap[0];

  if (!root) {
    return {
      nextSim: sim,
      outcome: 'ignored',
      message: 'Min-Heap is currently empty.',
      pointsEarned: 0,
    };
  }

  const totalAttempts = sim.totalAttempts + 1;

  if (candidate.id === root.id) {
    // Correct Min-Heap Extract-Min!
    const successfulAttempts = sim.successfulAttempts + 1;
    const timeSpent = Math.max(1, Math.round((Date.now() - sim.roundStartTimestamp) / 1000));
    const speedBonus = Math.max(0, 120 - timeSpent * 6);
    const nextStreak = sim.streak + 1;
    const multiplier = 1 + (nextStreak - 1) * 0.25;
    const diffBonus = sim.difficulty === 'expert' ? 1.35 : sim.difficulty === 'intermediate' ? 1.15 : 1;
    const pointsEarned = Math.round((420 + speedBonus) * multiplier * diffBonus);
    const nextScore = sim.score + pointsEarned;

    // Extract root & sift-down in currentHeap
    telemetry.extracts++;
    const extracted = currentHeap[0];
    const last = currentHeap.pop()!;
    if (currentHeap.length > 0) {
      currentHeap[0] = last;
      last.heapIndex = 0;
      // siftDown
      let curr = 0;
      const len = currentHeap.length;
      while (true) {
        const left = 2 * curr + 1;
        const right = 2 * curr + 2;
        let smallest = curr;
        if (left < len && compareTortoises(currentHeap[left], currentHeap[smallest], telemetry) < 0) {
          smallest = left;
        }
        if (right < len && compareTortoises(currentHeap[right], currentHeap[smallest], telemetry) < 0) {
          smallest = right;
        }
        if (smallest !== curr) {
          telemetry.swaps++;
          const tmp = currentHeap[curr];
          currentHeap[curr] = currentHeap[smallest];
          currentHeap[smallest] = tmp;
          currentHeap[curr].heapIndex = curr;
          currentHeap[smallest].heapIndex = smallest;
          curr = smallest;
        } else {
          break;
        }
      }
    }
    extracted.heapIndex = -1;

    // Swap Main Tortoise -> Safe Shielded, Candidate -> New Main Tortoise
    const oldMain = tortoises.find((t) => t.id === sim.mainTortoiseId);
    if (oldMain) {
      oldMain.isMain = false;
      oldMain.isSafe = true;
      oldMain.variant = 'shield';
    }
    extracted.isMain = true;
    extracted.isSafe = false;

    // Hunter advances by level's hunterAdvanceFactor of remaining gap toward the new Main Tortoise
    const advanceFactor = sim.hunterAdvanceFactor || 0.25;
    const nextHunterPos: Point = {
      x: Math.round(sim.hunter.pos.x + (extracted.pos.x - sim.hunter.pos.x) * advanceFactor),
      y: Math.round(sim.hunter.pos.y + (extracted.pos.y - sim.hunter.pos.y) * advanceFactor),
    };
    const remDist = calculateEuclideanDistance(extracted.pos, nextHunterPos);
    const threatLevel: HunterEntity['threatLevel'] =
      remDist < 190 ? 'critical' : remDist < 310 ? 'warning' : 'safe';

    const auditEntry: RoundStepAudit = {
      round: sim.round,
      extractedId: extracted.id,
      minDistance: extracted.distanceToHunter,
      comparedIds: currentHeap.map((n) => n.id),
      swappedWithId: oldMain ? oldMain.id : 1,
      timeSpentSec: timeSpent,
      pointsEarned,
      siftDescription:
        currentHeap.length > 0
          ? `Target #${extracted.id} (${extracted.distanceToHunter}px) -> Promoted #${currentHeap[0].id}`
          : `Final Target #${extracted.id} (${extracted.distanceToHunter}px) -> Heap Empty`,
    };

    const nextRound = sim.round + 1;
    const isVictory = sim.round >= sim.totalRounds;

    if (isVictory) {
      // Mark final main tortoise safe too on victory
      extracted.isMain = false;
      extracted.isSafe = true;
      extracted.variant = 'shield';
    }

    // Recompute distances from updated Hunter position & maintain Min-Heap property
    const rebuiltHeap = isVictory
      ? []
      : buildMinHeapFromCandidates(tortoises, nextHunterPos, telemetry);

    const nextSim: PondSimulationState = {
      ...sim,
      round: isVictory ? sim.totalRounds : nextRound,
      score: nextScore,
      streak: nextStreak,
      hunter: {
        ...sim.hunter,
        pos: nextHunterPos,
        threatLevel,
      },
      mainTortoiseId: extracted.id,
      tortoises,
      minHeap: rebuiltHeap,
      telemetry,
      auditLog: [...sim.auditLog, auditEntry],
      roundStartTimestamp: Date.now(),
      totalAttempts,
      successfulAttempts,
    };

    return {
      nextSim,
      outcome: isVictory ? 'victory' : 'correct',
      message: isVictory
        ? `Level ${sim.levelNumber} (${sim.levelName}) cleared! All ${sim.totalRounds} Tortoises shielded.`
        : `ExtractMin(#${extracted.id}) succeeded! #${oldMain?.id ?? 1} shielded, Hunter closed ${Math.round((sim.hunterAdvanceFactor || 0.25) * 100)}% (+${pointsEarned} pts).`,
      pointsEarned,
      extractedNodeId: extracted.id,
    };
  } else {
    // Wrong choice -> Heap Invariant Violation
    telemetry.compares++;
    const nextLives = sim.difficulty === 'expert' ? 0 : Math.max(0, sim.lives - 1);
    const isGameOver = nextLives <= 0;

    // Hunter surges 15% closer on mistake
    const mainEntity = tortoises.find((t) => t.id === sim.mainTortoiseId) || root;
    const nextHunterPos: Point = {
      x: Math.round(sim.hunter.pos.x + (mainEntity.pos.x - sim.hunter.pos.x) * 0.15),
      y: Math.round(sim.hunter.pos.y + (mainEntity.pos.y - sim.hunter.pos.y) * 0.15),
    };

    const rebuiltHeap = buildMinHeapFromCandidates(tortoises, nextHunterPos, telemetry);

    const nextSim: PondSimulationState = {
      ...sim,
      lives: nextLives,
      streak: 0,
      hunter: {
        ...sim.hunter,
        pos: nextHunterPos,
        threatLevel: 'critical',
      },
      tortoises,
      minHeap: rebuiltHeap,
      telemetry,
      totalAttempts,
    };

    return {
      nextSim,
      outcome: isGameOver ? 'game_over' : 'wrong',
      message:
        sim.difficulty === 'expert'
          ? `Expert Sudden Death: #${candidate.id} (${candidate.distanceToHunter}px) violates Min-Heap root #${root.id} (${root.distanceToHunter}px).`
          : `Invariant Violation! #${candidate.id} (${candidate.distanceToHunter}px) > Root #${root.id} (${root.distanceToHunter}px). Shell Shield lost!`,
      pointsEarned: 0,
      expectedRootId: root.id,
    };
  }
}

export function buildMissionResultsSummary(
  sim: PondSimulationState,
  status: 'victory' | 'game_over',
  elapsedSeconds: number,
  reason?: string
): GameResultsSummary {
  const accuracy =
    sim.totalAttempts > 0 ? Math.round((sim.successfulAttempts / sim.totalAttempts) * 100) : 100;

  const baseDefenseScore = sim.auditLog.reduce((sum, item) => sum + 420, 0);
  const noHintBonus = sim.hintsUsed === 0 && status === 'victory' ? 1000 : 0;
  const speedMultiplierBonus = Math.max(0, sim.score - baseDefenseScore);
  const finalScore = sim.score + noHintBonus;

  let algorithmicRank: GameResultsSummary['algorithmicRank'] = 'B+ Pond Scholar';
  if (accuracy >= 95 && status === 'victory') algorithmicRank = 'S+ Grandmaster';
  else if (accuracy >= 85 && status === 'victory') algorithmicRank = 'A+ Elite Algorist';
  else if (accuracy < 70 || status === 'game_over') algorithmicRank = 'C Apprentice';

  const efficiencyPct = Math.min(
    100,
    Math.max(40, Math.round(accuracy * 0.8 + (sim.lives / sim.maxLives) * 20))
  );

  const mainT = sim.tortoises.find((t) => t.id === sim.mainTortoiseId);
  const remDist = mainT ? calculateEuclideanDistance(mainT.pos, sim.hunter.pos) : 200;
  const hunterInterceptLeftPct = Math.min(95, Math.max(8, Math.round((remDist / 500) * 100)));

  const sortedDistances = [...sim.tortoises]
    .map((t) => t.distanceToHunter)
    .sort((a, b) => a - b);

  return {
    id: `HEAP-${Math.floor(1000 + Math.random() * 9000)}`,
    levelNumber: sim.levelNumber,
    levelName: sim.levelName,
    sectorCode: sim.sectorCode,
    status,
    finalScore,
    baseDefenseScore,
    noHintBonus,
    speedMultiplierBonus,
    roundsCompleted: status === 'victory' ? sim.totalRounds : Math.max(0, sim.round - 1),
    totalRounds: sim.totalRounds,
    livesRemaining: sim.lives,
    maxLives: sim.maxLives,
    difficulty: sim.difficulty,
    tortoiseCount: sim.tortoiseCount,
    telemetry: { ...sim.telemetry },
    accuracyPct: accuracy,
    algorithmicRank,
    efficiencyPct,
    hunterInterceptLeftPct,
    auditLog: [...sim.auditLog],
    finalHeapDistances: sortedDistances,
    elapsedSeconds,
    timestamp: Date.now(),
    reason,
  };
}

/**
 * Generates step-by-step HeapStepFrame[] sequences for the DSA Learning Lab Micro-Debugger.
 */
export function recordInsertFrames(
  initial: Array<{ id: number; distance: number }>,
  newNode: { id: number; distance: number }
): { frames: HeapStepFrame[]; finalHeap: Array<{ id: number; distance: number }> } {
  const heap = initial.map((n) => ({ ...n }));
  const frames: HeapStepFrame[] = [];
  let step = 1;

  heap.push({ ...newNode });
  let idx = heap.length - 1;

  frames.push({
    stepNumber: step++,
    stageLabel: `APPEND AT TAIL [${idx}]`,
    operation: 'INSERT',
    nodes: heap.map((n) => ({ ...n })),
    activeIndices: [idx],
    compareIndices: [],
    swapIndices: [],
    highlightCodeLine: 2,
    explanation: `Appended Tortoise #${newNode.id} (Dist: ${newNode.distance}px) to the next complete-tree slot at index ${idx}. Preparing siftUp(${idx}).`,
    badgeText: 'PUSH_TAIL',
  });

  while (idx > 0) {
    const parent = Math.floor((idx - 1) / 2);
    const childNode = heap[idx];
    const parentNode = heap[parent];
    const violates =
      childNode.distance < parentNode.distance ||
      (childNode.distance === parentNode.distance && childNode.id < parentNode.id);

    frames.push({
      stepNumber: step++,
      stageLabel: `SIFT_UP COMPARE [${idx}] vs [${parent}]`,
      operation: 'INSERT',
      nodes: heap.map((n) => ({ ...n })),
      activeIndices: [idx],
      compareIndices: [idx, parent],
      swapIndices: [],
      highlightCodeLine: 4,
      explanation: `Comparing child index ${idx} (#${childNode.id}: ${childNode.distance}px) with parent index ${parent} (#${parentNode.id}: ${parentNode.distance}px). ${
        violates
          ? `${childNode.distance} < ${parentNode.distance} violates Min-Heap invariant — swap required!`
          : `${childNode.distance} >= ${parentNode.distance} satisfies Min-Heap invariant.`
      }`,
      badgeText: violates ? 'SWAP REQUIRED' : 'INVARIANT OK',
    });

    if (!violates) break;

    const tmp = heap[idx];
    heap[idx] = heap[parent];
    heap[parent] = tmp;

    frames.push({
      stepNumber: step++,
      stageLabel: `SIFT_UP SWAP [${idx}] <-> [${parent}]`,
      operation: 'INSERT',
      nodes: heap.map((n) => ({ ...n })),
      activeIndices: [parent],
      compareIndices: [],
      swapIndices: [idx, parent],
      highlightCodeLine: 5,
      explanation: `Swapped #${childNode.id} (${childNode.distance}px) up into index ${parent}, moving #${parentNode.id} (${parentNode.distance}px) down to index ${idx}.`,
      badgeText: 'SWAPPED',
    });

    idx = parent;
  }

  frames.push({
    stepNumber: step,
    stageLabel: 'INSERTION COMPLETE',
    operation: 'INSERT',
    nodes: heap.map((n) => ({ ...n })),
    activeIndices: [0],
    compareIndices: [],
    swapIndices: [],
    highlightCodeLine: 7,
    explanation: `Min-Heap restored! Root [0] holds #${heap[0].id} (${heap[0].distance}px) in O(log N) time.`,
    badgeText: 'HEAP_OK',
  });

  return { frames, finalHeap: heap };
}

export function recordExtractMinFrames(
  initial: Array<{ id: number; distance: number }>
): { frames: HeapStepFrame[]; finalHeap: Array<{ id: number; distance: number }> } {
  if (initial.length === 0) {
    return { frames: [], finalHeap: [] };
  }
  const heap = initial.map((n) => ({ ...n }));
  const frames: HeapStepFrame[] = [];
  let step = 1;

  const minNode = heap[0];
  if (heap.length === 1) {
    frames.push({
      stepNumber: step,
      stageLabel: 'EXTRACT ONLY ELEMENT',
      operation: 'EXTRACT_MIN',
      nodes: [],
      activeIndices: [],
      compareIndices: [],
      swapIndices: [],
      highlightCodeLine: 2,
      explanation: `Extracted root #${minNode.id} (${minNode.distance}px). Heap is now empty.`,
      badgeText: 'EMPTY',
    });
    return { frames, finalHeap: [] };
  }

  const last = heap.pop()!;
  heap[0] = last;

  frames.push({
    stepNumber: step++,
    stageLabel: `POP ROOT #${minNode.id}, MOVE TAIL TO [0]`,
    operation: 'EXTRACT_MIN',
    nodes: heap.map((n) => ({ ...n })),
    activeIndices: [0],
    compareIndices: [],
    swapIndices: [],
    highlightCodeLine: 2,
    explanation: `Extracted Min Root #${minNode.id} (${minNode.distance}px). Moved last leaf #${last.id} (${last.distance}px) to index 0. Running siftDown(0).`,
    badgeText: 'ROOT_REPLACED',
  });

  let curr = 0;
  const len = heap.length;
  while (true) {
    const left = 2 * curr + 1;
    const right = 2 * curr + 2;
    let smallest = curr;

    if (
      left < len &&
      (heap[left].distance < heap[smallest].distance ||
        (heap[left].distance === heap[smallest].distance && heap[left].id < heap[smallest].id))
    ) {
      smallest = left;
    }
    if (
      right < len &&
      (heap[right].distance < heap[smallest].distance ||
        (heap[right].distance === heap[smallest].distance && heap[right].id < heap[smallest].id))
    ) {
      smallest = right;
    }

    const compareList = [curr];
    if (left < len) compareList.push(left);
    if (right < len) compareList.push(right);

    frames.push({
      stepNumber: step++,
      stageLabel: `SIFT_DOWN CHECK [${curr}]`,
      operation: 'EXTRACT_MIN',
      nodes: heap.map((n) => ({ ...n })),
      activeIndices: [curr],
      compareIndices: compareList,
      swapIndices: [],
      highlightCodeLine: 4,
      explanation:
        smallest !== curr
          ? `Child [${smallest}] (#${heap[smallest].id}: ${heap[smallest].distance}px) is smaller than parent [${curr}] (#${heap[curr].id}: ${heap[curr].distance}px). Swap needed.`
          : `Node [${curr}] (#${heap[curr].id}: ${heap[curr].distance}px) is smaller than or equal to its children. Sift-down complete.`,
      badgeText: smallest !== curr ? 'SWAP REQUIRED' : 'INVARIANT OK',
    });

    if (smallest === curr) break;

    const tmp = heap[curr];
    heap[curr] = heap[smallest];
    heap[smallest] = tmp;

    frames.push({
      stepNumber: step++,
      stageLabel: `SIFT_DOWN SWAP [${curr}] <-> [${smallest}]`,
      operation: 'EXTRACT_MIN',
      nodes: heap.map((n) => ({ ...n })),
      activeIndices: [smallest],
      compareIndices: [],
      swapIndices: [curr, smallest],
      highlightCodeLine: 5,
      explanation: `Promoted #${heap[curr].id} (${heap[curr].distance}px) to index ${curr} and sank #${heap[smallest].id} (${heap[smallest].distance}px) to index ${smallest}.`,
      badgeText: 'SWAPPED',
    });

    curr = smallest;
  }

  frames.push({
    stepNumber: step,
    stageLabel: 'EXTRACT_MIN COMPLETE',
    operation: 'EXTRACT_MIN',
    nodes: heap.map((n) => ({ ...n })),
    activeIndices: [0],
    compareIndices: [],
    swapIndices: [],
    highlightCodeLine: 7,
    explanation: `O(log N) Sift-Down finished! New minimum root is #${heap[0].id} (${heap[0].distance}px).`,
    badgeText: 'HEAP_OK',
  });

  return { frames, finalHeap: heap };
}

export function recordHeapifyFrames(
  initial: Array<{ id: number; distance: number }>
): { frames: HeapStepFrame[]; finalHeap: Array<{ id: number; distance: number }> } {
  // Shuffle distances slightly then run Floyd's O(n) bottom-up heapify
  const heap = initial.map((n, idx) => ({
    id: n.id,
    distance: Math.round(130 + ((n.id * 97 + idx * 53) % 310)),
  }));
  const frames: HeapStepFrame[] = [];
  let step = 1;

  frames.push({
    stepNumber: step++,
    stageLabel: "FLOYD'S BUILD_HEAP O(n)",
    operation: 'HEAPIFY',
    nodes: heap.map((n) => ({ ...n })),
    activeIndices: [],
    compareIndices: [],
    swapIndices: [],
    highlightCodeLine: 1,
    explanation: `Generated unsorted pond array of ${heap.length} nodes. Starting Floyd's bottom-up heapify from last internal node i = floor(${heap.length}/2) - 1.`,
    badgeText: 'UNSORTED_INPUT',
  });

  for (let start = Math.floor(heap.length / 2) - 1; start >= 0; start--) {
    let curr = start;
    while (true) {
      const left = 2 * curr + 1;
      const right = 2 * curr + 2;
      let smallest = curr;

      if (left < heap.length && heap[left].distance < heap[smallest].distance) smallest = left;
      if (right < heap.length && heap[right].distance < heap[smallest].distance) smallest = right;

      if (smallest === curr) break;

      const tmp = heap[curr];
      heap[curr] = heap[smallest];
      heap[smallest] = tmp;

      frames.push({
        stepNumber: step++,
        stageLabel: `HEAPIFY SUBTREE [${curr}] <-> [${smallest}]`,
        operation: 'HEAPIFY',
        nodes: heap.map((n) => ({ ...n })),
        activeIndices: [curr],
        compareIndices: [curr, smallest],
        swapIndices: [curr, smallest],
        highlightCodeLine: 5,
        explanation: `Sifted down node at index ${curr} -> swapped with smaller child at index ${smallest} (#${heap[curr].id}: ${heap[curr].distance}px).`,
        badgeText: 'SIFTING_SUBTREE',
      });

      curr = smallest;
    }
  }

  frames.push({
    stepNumber: step,
    stageLabel: 'BUILD_HEAP COMPLETE',
    operation: 'HEAPIFY',
    nodes: heap.map((n) => ({ ...n })),
    activeIndices: [0],
    compareIndices: [],
    swapIndices: [],
    highlightCodeLine: 7,
    explanation: `O(n) Bottom-Up Heapify complete! Root [0] is #${heap[0]?.id ?? '-'} (${heap[0]?.distance ?? 0}px).`,
    badgeText: 'HEAP_OK',
  });

  return { frames, finalHeap: heap };
}
