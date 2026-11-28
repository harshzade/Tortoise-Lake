import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPAIGN_LEVELS,
  buildMissionResultsSummary,
  calculateEuclideanDistance,
  createInitialPondSimulation,
  processTortoiseSelection,
  recordExtractMinFrames,
  recordHeapifyFrames,
  recordInsertFrames,
} from './MinHeapEngine';

test('calculateEuclideanDistance computes exact 3-4-5 triangle distance', () => {
  const dist = calculateEuclideanDistance({ x: 100, y: 200 }, { x: 130, y: 240 });
  assert.equal(dist, 50);
});

test('createInitialPondSimulation clamps tortoise count [2, 10] and enforces Min-Heap property', () => {
  const smallSim = createInitialPondSimulation(1, 'beginner');
  assert.equal(smallSim.totalRounds, 2);
  assert.equal(smallSim.minHeap.length, 2);
  assert.equal(smallSim.maxLives, 3);

  const largeSim = createInitialPondSimulation(15, 'expert');
  assert.equal(largeSim.totalRounds, 10);
  assert.equal(largeSim.minHeap.length, 10);
  assert.equal(largeSim.maxLives, 1);

  for (let i = 0; i < largeSim.minHeap.length; i++) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    if (left < largeSim.minHeap.length) {
      assert.ok(largeSim.minHeap[i].distanceToHunter <= largeSim.minHeap[left].distanceToHunter);
    }
    if (right < largeSim.minHeap.length) {
      assert.ok(largeSim.minHeap[i].distanceToHunter <= largeSim.minHeap[right].distanceToHunter);
    }
  }
});

test('processTortoiseSelection completes all 6 rounds sequentially and builds victory summary', () => {
  let sim = createInitialPondSimulation(6, 'intermediate');

  for (let round = 1; round <= 6; round++) {
    assert.equal(sim.round, round);
    const root = sim.minHeap[0];
    assert.ok(root);

    const res = processTortoiseSelection(sim, root.id);
    if (round < 6) {
      assert.equal(res.outcome, 'correct');
      const oldMain = res.nextSim.tortoises.find((t) => t.id === sim.mainTortoiseId);
      assert.equal(oldMain?.isSafe, true);
    } else {
      assert.equal(res.outcome, 'victory');
    }
    sim = res.nextSim;
  }

  const summary = buildMissionResultsSummary(sim, 'victory', 42);
  assert.equal(summary.status, 'victory');
  assert.equal(summary.roundsCompleted, 6);
  assert.equal(summary.accuracyPct, 100);
  assert.equal(summary.auditLog.length, 6);
});

test('processTortoiseSelection penalizes wrong choice and triggers sudden death on expert', () => {
  const simInt = createInitialPondSimulation(6, 'intermediate');
  const rootId = simInt.minHeap[0].id;
  const wrongNode = simInt.minHeap.find((n) => n.id !== rootId)!;

  const wrongRes = processTortoiseSelection(simInt, wrongNode.id);
  assert.equal(wrongRes.outcome, 'wrong');
  assert.equal(wrongRes.nextSim.lives, 2);
  assert.equal(wrongRes.nextSim.streak, 0);

  const simExp = createInitialPondSimulation(6, 'expert');
  const expRootId = simExp.minHeap[0].id;
  const expWrong = simExp.minHeap.find((n) => n.id !== expRootId)!;
  const expRes = processTortoiseSelection(simExp, expWrong.id);
  assert.equal(expRes.outcome, 'game_over');
  assert.equal(expRes.nextSim.lives, 0);
});

test('DSA Lab frame recorders maintain Min-Heap ordering for insert, extractMin, and heapify', () => {
  const seed = [
    { id: 1, distance: 240 },
    { id: 2, distance: 310 },
    { id: 3, distance: 290 },
  ];
  const inserted = recordInsertFrames(seed, { id: 4, distance: 150 });
  assert.equal(inserted.finalHeap[0].id, 4);
  assert.equal(inserted.finalHeap[0].distance, 150);

  const extracted = recordExtractMinFrames(inserted.finalHeap);
  assert.equal(extracted.finalHeap.length, 3);
  assert.equal(extracted.finalHeap[0].distance, 240);

  const heapified = recordHeapifyFrames([
    { id: 5, distance: 400 },
    { id: 6, distance: 180 },
    { id: 7, distance: 220 },
    { id: 8, distance: 120 },
  ]);
  for (let i = 0; i < heapified.finalHeap.length; i++) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < heapified.finalHeap.length) {
      assert.ok(heapified.finalHeap[i].distance <= heapified.finalHeap[l].distance);
    }
    if (r < heapified.finalHeap.length) {
      assert.ok(heapified.finalHeap[i].distance <= heapified.finalHeap[r].distance);
    }
  }
});

test('all 6 campaign levels have safe pond bounds, unique sectors, and complete cleanly', () => {
  assert.equal(CAMPAIGN_LEVELS.length, 6);
  const sectorCodes = new Set<string>();

  for (const lvl of CAMPAIGN_LEVELS) {
    assert.ok(!sectorCodes.has(lvl.sectorCode));
    sectorCodes.add(lvl.sectorCode);

    // Ensure hunter, main target, and all anchors stay inside safe non-overlapping bounds
    assert.ok(lvl.hunterPos.x >= 95 && lvl.hunterPos.x <= 705);
    assert.ok(lvl.hunterPos.y >= 105 && lvl.hunterPos.y <= 340);
    for (const anchor of lvl.candidateAnchors) {
      assert.ok(anchor.x >= 95 && anchor.x <= 705);
      assert.ok(anchor.y >= 105 && anchor.y <= 340);
    }

    let sim = createInitialPondSimulation(lvl.tortoiseCount, lvl.difficulty, lvl.levelNumber);
    assert.equal(sim.levelNumber, lvl.levelNumber);
    assert.equal(sim.totalRounds, lvl.tortoiseCount);

    for (let r = 1; r <= lvl.tortoiseCount; r++) {
      const root = sim.minHeap[0];
      assert.ok(root);
      const res = processTortoiseSelection(sim, root.id);
      assert.equal(res.outcome, r === lvl.tortoiseCount ? 'victory' : 'correct');
      sim = res.nextSim;
    }

    const summary = buildMissionResultsSummary(sim, 'victory', 25);
    assert.equal(summary.levelNumber, lvl.levelNumber);
    assert.equal(summary.levelName, lvl.name);
  }
});
