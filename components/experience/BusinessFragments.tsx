'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  BUSINESS_ESTIMATE_LINES,
  OPERATIONAL_DOCUMENTS,
} from '@/lib/narrative-data';
import {
  computeProjectFinancialSummary,
  formatEur,
} from '@/lib/narrative-state';

interface BusinessFragmentsProps {
  onInspectZone: (hotspotId: string) => void;
}

type BusinessTab = 'lots' | 'documents' | 'tresorerie';

export default function BusinessFragments({
  onInspectZone,
}: BusinessFragmentsProps) {
  const [activeTab, setActiveTab] = useState<BusinessTab>('lots');

  const summary = useMemo(
    () => computeProjectFinancialSummary(BUSINESS_ESTIMATE_LINES),
    [],
  );

  return (
    <div className="mt-7 border border-[#D9DDE2] bg-[#FFFFFF]">
      {/* Explicit fictional-data header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9DDE2] px-4 py-3 text-xs text-[#6B7280]">
        <span className="font-medium text-[#111418]">
          Dossier projet · SCI Verrière (client fictif)
        </span>
        <span>Données synthétiques d’illustration · Hors TVA</span>
      </div>

      {/* Segmented interactive view controls */}
      <div
        role="tablist"
        aria-label="Fragments opérationnels de l'entreprise"
        className="flex items-center gap-1 border-b border-[#D9DDE2] bg-[#F4F5F6] p-1.5"
      >
        {(
          [
            { id: 'lots', label: 'Devis & Lots' },
            { id: 'documents', label: 'Achats & Pièces' },
            { id: 'tresorerie', label: 'Rentabilité' },
          ] as { id: BusinessTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                active
                  ? 'bg-[#FFFFFF] text-[#111418] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111418]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Lots linked directly to physical zones */}
      {activeTab === 'lots' && (
        <div className="divide-y divide-[#ECEEF0]">
          {BUSINESS_ESTIMATE_LINES.map((line) => (
            <div
              key={line.id}
              className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#6B7280]">
                  {line.lot}
                </div>
                <div className="mt-0.5 text-sm font-medium text-[#111418]">
                  {line.designation}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                  <span>{line.status}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onInspectZone(line.hotspotId)}
                    className="inline-flex items-center gap-1 font-medium text-[#C84B24] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24]"
                  >
                    <span>Voir : {line.linkedZone}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <div className="font-mono text-sm font-medium text-[#111418] tabular-nums">
                  {formatEur(line.budgetEur)}
                </div>
                <div className="font-mono text-[11px] text-[#6B7280] tabular-nums">
                  Engagé {formatEur(line.committedEur)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Operational Documents */}
      {activeTab === 'documents' && (
        <div className="divide-y divide-[#ECEEF0]">
          {OPERATIONAL_DOCUMENTS.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col gap-1.5 px-4 py-3.5 sm:flex-row sm:items-baseline sm:justify-between"
            >
              <div className="min-w-0 pr-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                  <span className="font-mono font-medium text-[#111418] tabular-nums">
                    {doc.ref}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.date}</span>
                </div>
                <div className="mt-0.5 text-sm text-[#111418]">{doc.title}</div>
                <div className="mt-0.5 text-xs text-[#6B7280]">
                  {doc.linkedLot}
                </div>
              </div>
              {doc.amountEur !== undefined && (
                <div className="shrink-0 font-mono text-sm font-medium text-[#111418] tabular-nums">
                  {formatEur(doc.amountEur)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Profitability & Schedule Summary */}
      {activeTab === 'tresorerie' && (
        <div className="p-4">
          <div className="grid grid-cols-2 gap-4 border-b border-[#ECEEF0] pb-4">
            <div>
              <div className="text-xs text-[#6B7280]">Marché signé HT</div>
              <div className="mt-1 font-mono text-lg font-medium text-[#111418] tabular-nums">
                {formatEur(summary.totalBudgetEur)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B7280]">Facturé au client</div>
              <div className="mt-1 font-mono text-lg font-medium text-[#111418] tabular-nums">
                {formatEur(summary.totalInvoicedEur)}
              </div>
              <div className="text-xs text-[#6B7280] tabular-nums">
                {summary.invoicedRatioPercent} % d’avancement facturé
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B7280]">Achats & dépenses engagés</div>
              <div className="mt-1 font-mono text-lg font-medium text-[#111418] tabular-nums">
                {formatEur(summary.totalCommittedEur)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6B7280]">Marge brute estimée</div>
              <div className="mt-1 font-mono text-lg font-medium text-[#C84B24] tabular-nums">
                {formatEur(summary.projectedMarginEur)}
              </div>
              <div className="text-xs text-[#6B7280] tabular-nums">
                Soit {summary.projectedMarginPercent} % (projection fictive)
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-xs text-[#4B5563]">
            <div className="flex items-center justify-between">
              <span>Avancement planning global</span>
              <span className="font-mono text-[#111418] tabular-nums">
                Semaine 13 / 22
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#ECEEF0]">
              <div
                className="h-full bg-[#111418]"
                style={{ width: `${summary.invoicedRatioPercent}%` }}
              />
            </div>
            <p className="pt-1 leading-relaxed text-[#6B7280]">
              Point de vigilance trésorerie : le solde du Lot 02 reste conditionné
              à la réception du reliquat membrane et au levé de réserve
              étanchéité.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
