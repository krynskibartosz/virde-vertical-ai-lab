'use client';

import React, { useMemo } from 'react';
import {
  ASSEMBLY_LAYERS,
  type AssemblyLayer,
} from '@/lib/narrative-data';
import { computeAssemblyThermalMetrics } from '@/lib/narrative-state';

interface AssemblyInspectorProps {
  selectedLayerId: AssemblyLayer['id'];
  onSelectLayer: (layerId: AssemblyLayer['id']) => void;
}

export default function AssemblyInspector({
  selectedLayerId,
  onSelectLayer,
}: AssemblyInspectorProps) {
  const metrics = useMemo(
    () => computeAssemblyThermalMetrics(ASSEMBLY_LAYERS),
    [],
  );

  const selectedLayer =
    ASSEMBLY_LAYERS.find((l) => l.id === selectedLayerId) ?? ASSEMBLY_LAYERS[2];

  return (
    <div className="mt-7 border border-[#D9DDE2] bg-[#FFFFFF]">
      {/* Summary Header */}
      <div className="grid grid-cols-3 divide-x divide-[#ECEEF0] border-b border-[#D9DDE2] bg-[#F8F9FA] text-left">
        <div className="px-3.5 py-3">
          <div className="text-[11px] text-[#6B7280]">Strates analysées</div>
          <div className="mt-0.5 font-mono text-sm font-medium text-[#111418] tabular-nums">
            {metrics.layerCount} couches
          </div>
        </div>
        <div className="px-3.5 py-3">
          <div className="text-[11px] text-[#6B7280]">Épaisseur complexe</div>
          <div className="mt-0.5 font-mono text-sm font-medium text-[#111418] tabular-nums">
            {metrics.totalThicknessMm} mm
          </div>
        </div>
        <div className="px-3.5 py-3">
          <div className="text-[11px] text-[#6B7280]">R indicatif (exemple)</div>
          <div className="mt-0.5 font-mono text-sm font-medium text-[#111418] tabular-nums">
            ≈ {metrics.indicativeRValue.toFixed(2)} m²·K/W
          </div>
        </div>
      </div>

      {/* Interactive Layer Selector List */}
      <div
        role="listbox"
        aria-label="Couches de la paroi ossature bois"
        className="divide-y divide-[#ECEEF0]"
      >
        {ASSEMBLY_LAYERS.map((layer) => {
          const isSelected = layer.id === selectedLayer.id;
          return (
            <button
              key={layer.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => onSelectLayer(layer.id)}
              className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C84B24] ${
                isSelected
                  ? 'bg-[#111418] text-white'
                  : 'bg-[#FFFFFF] text-[#111418] hover:bg-[#F4F5F6]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="h-3.5 w-3.5 shrink-0 border border-black/15"
                  style={{ backgroundColor: layer.colorHex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">
                    0{layer.order}. {layer.name}
                  </div>
                  <div
                    className={`truncate text-xs ${
                      isSelected ? 'text-[#B0B8C4]' : 'text-[#6B7280]'
                    }`}
                  >
                    {layer.material}
                  </div>
                </div>
              </div>
              <span
                className={`shrink-0 font-mono text-xs tabular-nums ${
                  isSelected ? 'text-[#E0653B]' : 'text-[#4B5563]'
                }`}
              >
                {layer.thicknessMm} mm
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Layer Technical Sheet */}
      <div className="border-t border-[#D9DDE2] bg-[#F8F9FA] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-[#111418]">
            {selectedLayer.name}
          </h4>
          <span className="font-mono text-xs text-[#6B7280]">
            {selectedLayer.docRef}
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#374151]">
          {selectedLayer.role}
        </p>

        <dl className="mt-3 grid grid-cols-2 gap-3 border-y border-[#E2E6EC] py-3 text-xs">
          <div>
            <dt className="text-[#6B7280]">Conductivité thermique (λ)</dt>
            <dd className="mt-0.5 font-mono font-medium text-[#111418] tabular-nums">
              {selectedLayer.lambdaWmK !== null
                ? `${selectedLayer.lambdaWmK.toFixed(3)} W/(m·K)`
                : 'Non applicable (fonction non isolante)'}
            </dd>
          </div>
          <div>
            <dt className="text-[#6B7280]">Perméance vapeur (μ / Sd)</dt>
            <dd className="mt-0.5 font-mono font-medium text-[#111418] tabular-nums">
              {selectedLayer.muValue}
            </dd>
          </div>
        </dl>

        {/* Explicit Separation: Illustrative Example vs Verified Technical Prescription */}
        <div className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
          <div className="border border-[#D9DDE2] bg-[#FFFFFF] p-3">
            <div className="font-medium text-[#111418]">
              Exemple illustratif
            </div>
            <p className="mt-1 leading-relaxed text-[#4B5563]">
              {selectedLayer.exampleNote}
            </p>
          </div>
          <div className="border border-[#D9DDE2] bg-[#FFFFFF] p-3">
            <div className="font-medium text-[#C84B24]">
              Prescription vérifiée
            </div>
            <p className="mt-1 leading-relaxed text-[#4B5563]">
              Toute mise en œuvre réelle exige la consultation des DTU, avis
              techniques fabricants et notes de calcul validées par le bureau
              d’études.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
