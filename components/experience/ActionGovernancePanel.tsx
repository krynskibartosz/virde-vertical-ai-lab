'use client';

import React, { useState } from 'react';
import { Check, Clock, ShieldCheck } from 'lucide-react';
import { ACTION_PROPOSALS } from '@/lib/narrative-data';
import {
  createInitialGovernanceState,
  recordHumanDecision,
  type ActionGovernanceState,
} from '@/lib/narrative-state';

export default function ActionGovernancePanel() {
  const [reviewerName, setReviewerName] = useState(
    'Claire Delmas · Conductrice de travaux',
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [governance, setGovernance] = useState<ActionGovernanceState>(() =>
    createInitialGovernanceState(ACTION_PROPOSALS.map((a) => a.id)),
  );

  const handleDecision = (
    actionId: string,
    actionCode: string,
    ruleRef: string,
    decision: 'approved' | 'deferred',
  ) => {
    if (!reviewerName.trim()) {
      setValidationError(
        'Veuillez renseigner l’identité du responsable humain avant de signer une action.',
      );
      return;
    }
    setValidationError(null);
    const now = new Date();
    const timestampLabel = now.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setGovernance((prev) =>
      recordHumanDecision(prev, {
        actionId,
        actionCode,
        decision,
        reviewer: reviewerName,
        ruleRef,
        timestampLabel,
      }),
    );
  };

  const approvedCount = Object.values(governance.statuses).filter(
    (s) => s === 'approved',
  ).length;

  return (
    <div className="mt-7 border border-[#D9DDE2] bg-[#FFFFFF]">
      {/* Header & Human Signer Field */}
      <div className="border-b border-[#D9DDE2] bg-[#F8F9FA] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
          <span className="font-medium text-[#111418]">
            Circuit d’autorisation humaine · Flux simulé
          </span>
          <span className="font-mono tabular-nums">
            {approvedCount} / {ACTION_PROPOSALS.length} actions validées
          </span>
        </div>

        <div className="mt-3">
          <label
            htmlFor="virdel-reviewer-input"
            className="block text-xs font-medium text-[#4B5563]"
          >
            Responsable signataire (obligatoire pour journalisation)
          </label>
          <input
            id="virdel-reviewer-input"
            type="text"
            value={reviewerName}
            onChange={(e) => {
              setReviewerName(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="Nom et fonction du décideur"
            className="mt-1.5 w-full border border-[#CFD5DC] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111418] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C84B24]"
          />
          {validationError && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B91C1C]">
              {validationError}
            </p>
          )}
        </div>
      </div>

      {/* Action Proposals */}
      <div className="divide-y divide-[#ECEEF0]">
        {ACTION_PROPOSALS.map((action) => {
          const status = governance.statuses[action.id];
          return (
            <div key={action.id} className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-mono font-medium text-[#111418] tabular-nums">
                  {action.code} · {action.ownerRole}
                </span>
                <span
                  className={`font-medium ${
                    status === 'approved'
                      ? 'text-[#14532D]'
                      : status === 'deferred'
                        ? 'text-[#6B7280]'
                        : 'text-[#C84B24]'
                  }`}
                >
                  {status === 'approved'
                    ? 'Autorisé et journalisé'
                    : status === 'deferred'
                      ? 'Reporté par le responsable'
                      : 'En attente de validation'}
                </span>
              </div>

              <h4 className="mt-1.5 text-sm font-semibold text-[#111418]">
                {action.title}
              </h4>
              <p className="mt-1 text-xs text-[#4B5563]">
                {action.targetSystem} — {action.impactSummary}
              </p>
              <p className="mt-2 border border-[#ECEEF0] bg-[#F8F9FA] px-3 py-2 text-xs text-[#4B5563]">
                {action.businessRule}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleDecision(
                      action.id,
                      action.code,
                      action.businessRule.split(':')[0].trim(),
                      'approved',
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                    status === 'approved'
                      ? 'bg-[#14532D] text-white'
                      : 'bg-[#111418] text-white hover:bg-[#C84B24]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {status === 'approved'
                      ? 'Validé'
                      : `Approuver ${action.code}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDecision(
                      action.id,
                      action.code,
                      action.businessRule.split(':')[0].trim(),
                      'deferred',
                    )
                  }
                  className="inline-flex items-center gap-1.5 border border-[#D9DDE2] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#4B5563] whitespace-nowrap hover:border-[#111418] hover:text-[#111418] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24]"
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reporter</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Immutable Audit Trail */}
      <div className="border-t border-[#D9DDE2] bg-[#F4F5F6] p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-[#111418]">
          <ShieldCheck className="h-4 w-4 text-[#C84B24]" aria-hidden="true" />
          <span>Journal de traçabilité (session locale)</span>
        </div>

        {governance.auditLog.length === 0 ? (
          <p className="mt-2 text-xs text-[#6B7280]">
            Aucune décision enregistrée pour le moment. Approuvez ou reportez une
            proposition ci-dessus pour observer l’écriture tracée.
          </p>
        ) : (
          <ul
            aria-label="Historique des décisions validées"
            className="mt-2.5 divide-y divide-[#E2E6EC] border border-[#D9DDE2] bg-[#FFFFFF] text-xs"
          >
            {governance.auditLog.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2"
              >
                <div>
                  <span className="font-mono font-medium text-[#111418] tabular-nums">
                    {entry.actionCode}
                  </span>{' '}
                  <span className="text-[#4B5563]">
                    · {entry.decision === 'approved' ? 'Autorisé' : 'Reporté'} par{' '}
                    <strong className="font-medium text-[#111418]">
                      {entry.reviewer}
                    </strong>{' '}
                    ({entry.ruleRef})
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#6B7280] tabular-nums">
                  {entry.timestampLabel}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
