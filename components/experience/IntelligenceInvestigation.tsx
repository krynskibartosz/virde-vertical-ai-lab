'use client';

import React from 'react';
import {
  INVESTIGATION_STAGES,
  type InvestigationStage,
} from '@/lib/narrative-data';

interface IntelligenceInvestigationProps {
  activeStageId: InvestigationStage['id'];
  onSelectStage: (stageId: InvestigationStage['id']) => void;
}

export default function IntelligenceInvestigation({
  activeStageId,
  onSelectStage,
}: IntelligenceInvestigationProps) {
  const stage =
    INVESTIGATION_STAGES.find((s) => s.id === activeStageId) ??
    INVESTIGATION_STAGES[0];

  return (
    <div className="mt-7 border border-[#262C36] bg-[#151921] text-[#F3F5F7]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262C36] px-4 py-3 text-xs text-[#8B95A5]">
        <span className="font-medium text-[#F3F5F7]">
          Enquête opérationnelle · Jonction toiture / façade Nord-Est
        </span>
        <span>Scénario illustratif · Capacité future visée</span>
      </div>

      {/* 4-Step Interactive Investigation Rail */}
      <div
        role="tablist"
        aria-label="Étapes de l'enquête opérationnelle"
        className="grid grid-cols-2 border-b border-[#262C36] sm:grid-cols-4"
      >
        {INVESTIGATION_STAGES.map((item) => {
          const active = item.id === stage.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectStage(item.id)}
              className={`border-r border-b border-[#262C36] px-3 py-2.5 text-left transition-colors last:border-r-0 sm:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E0653B] ${
                active
                  ? 'bg-[#E0653B] text-[#0E1116]'
                  : 'bg-[#0E1116] text-[#B0B8C4] hover:bg-[#1C222D] hover:text-white'
              }`}
            >
              <div className="font-mono text-[11px] tabular-nums opacity-80">
                Étape {item.stepNumber}
              </div>
              <div className="mt-0.5 truncate text-xs font-medium">
                {item.id === 'constat'
                  ? 'Constat'
                  : item.id === 'analyse'
                    ? 'Savoir'
                    : item.id === 'consequences'
                      ? 'Impacts'
                      : 'Décision'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Investigation Step Content */}
      <div className="p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-[#F3F5F7]">
            {stage.stepNumber}. {stage.title}
          </h4>
          <span className="text-xs text-[#E0653B]">{stage.sourceDomain}</span>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#C9D1DC]">
          {stage.summary}
        </p>

        <div className="mt-4 space-y-2.5">
          <div className="text-xs font-medium text-[#8B95A5]">
            Pièces et indices recoupés
          </div>
          {stage.evidence.map((ev, idx) => (
            <div
              key={idx}
              className="border border-[#262C36] bg-[#0E1116] px-3.5 py-2.5 text-xs"
            >
              <div className="font-mono text-[#E0653B]">{ev.source}</div>
              <div className="mt-1 leading-relaxed text-[#D0D7E2]">
                {ev.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Explicit Epistemic Boundary / Non-Infallibility Caveat */}
        <div className="mt-4 border-t border-[#262C36] pt-3 text-xs leading-relaxed text-[#8B95A5]">
          <span className="font-medium text-[#F3F5F7]">Limite d’analyse : </span>
          {stage.caveat}
        </div>
      </div>
    </div>
  );
}
