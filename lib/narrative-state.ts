import type {
  AssemblyLayer,
  BusinessEstimateLine,
  ChapterId,
  ConstructionPhaseId,
} from './narrative-data';

export interface ScenePreset {
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  cutawayAmount: number; // 0 = closed facade, 1 = open cutaway
  roofLift: number; // 0 = closed roof, 1 = lifted roof
  explodeAmount: number; // 0 = assembled wall, 1 = exploded 6 layers
  phase: ConstructionPhaseId;
  showMep: boolean;
  showSite: boolean;
  showIntelligence: boolean;
  showFutureSensors: boolean;
  theme: 'light' | 'dark';
}

export interface SceneOverrides {
  cutawayAmount: number | null;
  roofLift: number | null;
  explodeAmount: number | null;
  showMep: boolean | null;
}

export const CHAPTER_SCENE_PRESETS: Record<ChapterId, ScenePreset> = {
  ch1: {
    cameraPos: [12.4, 7.6, 12.6],
    cameraTarget: [0.1, 2.0, 0.0],
    cutawayAmount: 0.0,
    roofLift: 0.0,
    explodeAmount: 0.0,
    phase: 'phase3',
    showMep: false,
    showSite: false,
    showIntelligence: false,
    showFutureSensors: false,
    theme: 'light',
  },
  ch2: {
    cameraPos: [13.2, 7.0, 11.0],
    cameraTarget: [0.9, 2.0, 0.3],
    cutawayAmount: 0.25,
    roofLift: 0.0,
    explodeAmount: 0.0,
    phase: 'phase2',
    showMep: true,
    showSite: true,
    showIntelligence: false,
    showFutureSensors: false,
    theme: 'light',
  },
  ch3: {
    cameraPos: [-10.8, 8.0, 12.2],
    cameraTarget: [0.0, 1.9, -0.2],
    cutawayAmount: 0.95,
    roofLift: 0.58,
    explodeAmount: 0.0,
    phase: 'phase3',
    showMep: true,
    showSite: false,
    showIntelligence: false,
    showFutureSensors: false,
    theme: 'light',
  },
  ch4: {
    cameraPos: [10.4, 5.2, 9.0],
    cameraTarget: [2.7, 2.4, -0.2],
    cutawayAmount: 0.35,
    roofLift: 0.52,
    explodeAmount: 1.0,
    phase: 'phase2',
    showMep: false,
    showSite: false,
    showIntelligence: false,
    showFutureSensors: false,
    theme: 'light',
  },
  ch5: {
    cameraPos: [11.4, 7.2, 11.0],
    cameraTarget: [0.8, 2.5, -0.2],
    cutawayAmount: 0.78,
    roofLift: 0.62,
    explodeAmount: 0.38,
    phase: 'phase2',
    showMep: true,
    showSite: true,
    showIntelligence: true,
    showFutureSensors: false,
    theme: 'dark',
  },
  ch6: {
    cameraPos: [11.6, 7.2, 11.8],
    cameraTarget: [0.4, 2.1, 0.1],
    cutawayAmount: 0.72,
    roofLift: 0.38,
    explodeAmount: 0.15,
    phase: 'phase2',
    showMep: true,
    showSite: true,
    showIntelligence: true,
    showFutureSensors: false,
    theme: 'light',
  },
  ch7: {
    cameraPos: [12.8, 8.6, 12.6],
    cameraTarget: [0.2, 2.3, 0.0],
    cutawayAmount: 0.52,
    roofLift: 0.42,
    explodeAmount: 0.28,
    phase: 'phase3',
    showMep: true,
    showSite: false,
    showIntelligence: false,
    showFutureSensors: true,
    theme: 'dark',
  },
};

export function computeEffectiveSceneConfig(
  chapterId: ChapterId,
  overrides: SceneOverrides,
  activePhase: ConstructionPhaseId,
): ScenePreset {
  const base = CHAPTER_SCENE_PRESETS[chapterId];
  const effectivePhase = chapterId === 'ch2' ? activePhase : base.phase;
  const phaseRoofLift =
    chapterId === 'ch2' && activePhase === 'phase1' ? 0.85 : base.roofLift;
  const phaseShowMep =
    chapterId === 'ch2' && activePhase === 'phase1'
      ? false
      : overrides.showMep ?? base.showMep;

  return {
    ...base,
    phase: effectivePhase,
    cutawayAmount: overrides.cutawayAmount ?? base.cutawayAmount,
    roofLift: overrides.roofLift ?? phaseRoofLift,
    explodeAmount: overrides.explodeAmount ?? base.explodeAmount,
    showMep: phaseShowMep,
  };
}

export interface ProjectFinancialSummary {
  totalBudgetEur: number;
  totalCommittedEur: number;
  totalInvoicedEur: number;
  invoicedRatioPercent: number;
  projectedMarginEur: number;
  projectedMarginPercent: number;
}

export function computeProjectFinancialSummary(
  lines: BusinessEstimateLine[],
): ProjectFinancialSummary {
  const totalBudgetEur = lines.reduce((sum, l) => sum + l.budgetEur, 0);
  const totalCommittedEur = lines.reduce((sum, l) => sum + l.committedEur, 0);
  const totalInvoicedEur = lines.reduce((sum, l) => sum + l.invoicedEur, 0);
  const invoicedRatioPercent =
    totalBudgetEur > 0
      ? Math.round((totalInvoicedEur / totalBudgetEur) * 100)
      : 0;
  // Remaining forecast costs estimated conservatively at 82% of remaining uninvoiced budget
  const remainingBudget = Math.max(0, totalBudgetEur - totalInvoicedEur);
  const estimatedTotalCost = totalCommittedEur + remainingBudget * 0.2;
  const projectedMarginEur = Math.round(totalBudgetEur - estimatedTotalCost);
  const projectedMarginPercent =
    totalBudgetEur > 0
      ? Math.round((projectedMarginEur / totalBudgetEur) * 1000) / 10
      : 0;

  return {
    totalBudgetEur,
    totalCommittedEur,
    totalInvoicedEur,
    invoicedRatioPercent,
    projectedMarginEur,
    projectedMarginPercent,
  };
}

export interface AssemblyThermalMetrics {
  totalThicknessMm: number;
  indicativeRValue: number;
  layerCount: number;
}

export function computeAssemblyThermalMetrics(
  layers: AssemblyLayer[],
): AssemblyThermalMetrics {
  // Note: ossature (145 mm) and isolant (140 mm) occupy the same structural cavity;
  // wall thickness uses the structural cavity max rather than double-counting both.
  let totalThicknessMm = 0;
  let cavityMax = 0;
  let indicativeR = 0;

  for (const layer of layers) {
    if (layer.id === 'ossature' || layer.id === 'isolant') {
      cavityMax = Math.max(cavityMax, layer.thicknessMm);
    } else {
      totalThicknessMm += layer.thicknessMm;
    }

    if (layer.lambdaWmK && layer.lambdaWmK > 0 && layer.id !== 'ossature') {
      // thickness in meters divided by lambda
      indicativeR += (layer.thicknessMm / 1000) / layer.lambdaWmK;
    }
  }

  totalThicknessMm += cavityMax;

  return {
    totalThicknessMm,
    indicativeRValue: Math.round(indicativeR * 100) / 100,
    layerCount: layers.length,
  };
}

export type ActionDecisionStatus = 'pending' | 'approved' | 'deferred';

export interface AuditLogEntry {
  id: string;
  actionId: string;
  actionCode: string;
  decision: 'approved' | 'deferred';
  reviewer: string;
  ruleRef: string;
  timestampLabel: string;
}

export interface ActionGovernanceState {
  statuses: Record<string, ActionDecisionStatus>;
  auditLog: AuditLogEntry[];
}

export function createInitialGovernanceState(
  actionIds: string[],
): ActionGovernanceState {
  const statuses: Record<string, ActionDecisionStatus> = {};
  for (const id of actionIds) {
    statuses[id] = 'pending';
  }
  return { statuses, auditLog: [] };
}

export function recordHumanDecision(
  state: ActionGovernanceState,
  params: {
    actionId: string;
    actionCode: string;
    decision: 'approved' | 'deferred';
    reviewer: string;
    ruleRef: string;
    timestampLabel: string;
  },
): ActionGovernanceState {
  const trimmedReviewer = params.reviewer.trim();
  if (!trimmedReviewer) {
    throw new Error('Une validation humaine requiert un responsable identifié.');
  }
  const entry: AuditLogEntry = {
    id: `${params.actionId}-${state.auditLog.length + 1}`,
    actionId: params.actionId,
    actionCode: params.actionCode,
    decision: params.decision,
    reviewer: trimmedReviewer,
    ruleRef: params.ruleRef,
    timestampLabel: params.timestampLabel,
  };
  return {
    statuses: {
      ...state.statuses,
      [params.actionId]: params.decision,
    },
    auditLog: [entry, ...state.auditLog],
  };
}

export function resolveKeyboardChapterIndex(
  key: string,
  currentIndex: number,
  totalChapters: number,
): number | null {
  if (totalChapters <= 0) return null;
  if (key >= '1' && key <= '9') {
    const num = Number(key) - 1;
    if (num >= 0 && num < totalChapters) return num;
    return null;
  }
  if (key === 'ArrowRight' || key === 'PageDown') {
    return Math.min(totalChapters - 1, currentIndex + 1);
  }
  if (key === 'ArrowLeft' || key === 'PageUp') {
    return Math.max(0, currentIndex - 1);
  }
  return null;
}

export function formatEur(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
