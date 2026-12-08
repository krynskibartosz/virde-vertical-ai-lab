import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTION_PROPOSALS,
  ASSEMBLY_LAYERS,
  BUSINESS_ESTIMATE_LINES,
  NARRATIVE_CHAPTERS,
} from './narrative-data';
import {
  CHAPTER_SCENE_PRESETS,
  computeAssemblyThermalMetrics,
  computeEffectiveSceneConfig,
  computeProjectFinancialSummary,
  createInitialGovernanceState,
  recordHumanDecision,
  resolveKeyboardChapterIndex,
} from './narrative-state';

test('all 7 narrative chapters have matching scene presets and valid theme modes', () => {
  assert.equal(NARRATIVE_CHAPTERS.length, 7);
  for (const ch of NARRATIVE_CHAPTERS) {
    const preset = CHAPTER_SCENE_PRESETS[ch.id];
    assert.ok(preset, `Preset missing for ${ch.id}`);
    assert.equal(preset.theme, ch.theme);
  }
});

test('computeEffectiveSceneConfig applies manual overrides and phase rules cleanly', () => {
  const ch2Phase1 = computeEffectiveSceneConfig(
    'ch2',
    { cutawayAmount: null, roofLift: null, explodeAmount: null, showMep: null },
    'phase1',
  );
  assert.equal(ch2Phase1.phase, 'phase1');
  assert.equal(ch2Phase1.roofLift, 0.85);
  assert.equal(ch2Phase1.showMep, false);

  const ch4Manual = computeEffectiveSceneConfig(
    'ch4',
    { cutawayAmount: 0.9, roofLift: 0.2, explodeAmount: 0.5, showMep: true },
    'phase3',
  );
  assert.equal(ch4Manual.cutawayAmount, 0.9);
  assert.equal(ch4Manual.explodeAmount, 0.5);
  assert.equal(ch4Manual.showMep, true);
});

test('computeProjectFinancialSummary calculates totals and margin deterministically', () => {
  const summary = computeProjectFinancialSummary(BUSINESS_ESTIMATE_LINES);
  assert.equal(summary.totalBudgetEur, 238500);
  assert.equal(summary.totalCommittedEur, 197400);
  assert.equal(summary.totalInvoicedEur, 160170);
  assert.equal(summary.invoicedRatioPercent, 67);
  assert.ok(summary.projectedMarginEur > 0);
  assert.ok(summary.projectedMarginPercent > 0 && summary.projectedMarginPercent < 40);
});

test('computeAssemblyThermalMetrics computes wall thickness without double-counting cavity', () => {
  const metrics = computeAssemblyThermalMetrics(ASSEMBLY_LAYERS);
  assert.equal(metrics.layerCount, 6);
  // 49 (bardage) + 145 (max of ossature/isolant) + 1 (frein-vapeur) + 45 (vide technique) + 13 (BA13) = 253 mm
  assert.equal(metrics.totalThicknessMm, 253);
  // 0.140/0.038 + 0.045/0.038 + 0.013/0.25 ≈ 4.92
  assert.ok(metrics.indicativeRValue > 4.5 && metrics.indicativeRValue < 5.2);
});

test('human governance state machine enforces named reviewer and records immutable audit trail', () => {
  const initial = createInitialGovernanceState(ACTION_PROPOSALS.map((a) => a.id));
  assert.equal(initial.auditLog.length, 0);
  assert.equal(initial.statuses['act-seq'], 'pending');

  assert.throws(() => {
    recordHumanDecision(initial, {
      actionId: 'act-seq',
      actionCode: 'OS-2026-014',
      decision: 'approved',
      reviewer: '   ',
      ruleRef: 'R-COORD-04',
      timestampLabel: '14:22',
    });
  });

  const next = recordHumanDecision(initial, {
    actionId: 'act-seq',
    actionCode: 'OS-2026-014',
    decision: 'approved',
    reviewer: 'Claire Delmas (Conductrice de travaux)',
    ruleRef: 'R-COORD-04',
    timestampLabel: '14:22',
  });

  assert.equal(next.statuses['act-seq'], 'approved');
  assert.equal(next.auditLog.length, 1);
  assert.equal(next.auditLog[0].reviewer, 'Claire Delmas (Conductrice de travaux)');
  // Ensure initial state was not mutated
  assert.equal(initial.statuses['act-seq'], 'pending');
  assert.equal(initial.auditLog.length, 0);
});

test('resolveKeyboardChapterIndex maps number keys and directional keys within bounds', () => {
  assert.equal(resolveKeyboardChapterIndex('1', 3, 7), 0);
  assert.equal(resolveKeyboardChapterIndex('7', 0, 7), 6);
  assert.equal(resolveKeyboardChapterIndex('9', 0, 7), null);
  assert.equal(resolveKeyboardChapterIndex('ArrowRight', 2, 7), 3);
  assert.equal(resolveKeyboardChapterIndex('ArrowRight', 6, 7), 6);
  assert.equal(resolveKeyboardChapterIndex('ArrowLeft', 0, 7), 0);
  assert.equal(resolveKeyboardChapterIndex('ArrowLeft', 4, 7), 3);
});
