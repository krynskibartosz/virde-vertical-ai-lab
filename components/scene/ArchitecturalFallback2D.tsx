'use client';

import React from 'react';
import {
  ASSEMBLY_LAYERS,
  BUILDING_HOTSPOTS,
  type AssemblyLayer,
  type BuildingHotspot,
  type ChapterId,
} from '@/lib/narrative-data';
import type { ScenePreset } from '@/lib/narrative-state';

interface ArchitecturalFallback2DProps {
  activeChapterId: ChapterId;
  sceneConfig: ScenePreset;
  selectedHotspotId: string | null;
  onSelectHotspot: (hotspot: BuildingHotspot | null) => void;
  selectedLayerId: AssemblyLayer['id'] | null;
}

export default function ArchitecturalFallback2D({
  activeChapterId,
  sceneConfig,
  selectedHotspotId,
  onSelectHotspot,
  selectedLayerId,
}: ArchitecturalFallback2DProps) {
  const isDark = sceneConfig.theme === 'dark';
  const strokeMain = isDark ? '#D5DCE4' : '#1A2028';
  const strokeMuted = isDark ? '#475467' : '#9AA3AE';
  const fillStone = isDark ? '#1E242E' : '#DFDBD2';
  const fillTimber = isDark ? '#2A2520' : '#E9D9C4';
  const fillSlab = isDark ? '#2B323D' : '#CFD5DC';
  const accent = isDark ? '#E0653B' : '#C84B24';
  const blue = isDark ? '#6392C9' : '#2C5282';

  const explodeOffset = sceneConfig.explodeAmount * 42;
  const roofShift = sceneConfig.roofLift * 28;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center p-6">
      <div className="mb-3 flex w-full max-w-[680px] items-baseline justify-between border-b pb-2 text-xs border-current/15">
        <span className="font-mono tabular-nums">
          Coupe longitudinale A–A · Maison Atelier R+1 (Schéma technique 2D)
        </span>
        <span className="opacity-70">Échelle indicative 1:50</span>
      </div>

      <div className="relative w-full max-w-[680px] aspect-[16/10]">
        <svg
          viewBox="0 0 800 500"
          role="img"
          aria-label="Coupe architecturale 2D de la Maison Atelier avec aile pierre, extension bois, réseaux et complexe isolant"
          className="h-full w-full"
        >
          {/* Drafting grid background */}
          <defs>
            <pattern
              id="arch-grid-2d"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke={strokeMuted}
                strokeOpacity="0.18"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="800" height="500" fill="url(#arch-grid-2d)" />

          {/* Ground datum line */}
          <line
            x1="40"
            y1="408"
            x2="760"
            y2="408"
            stroke={strokeMain}
            strokeWidth="2"
          />
          <text
            x="48"
            y="428"
            fill={strokeMuted}
            fontSize="11"
            fontFamily="monospace"
          >
            TN ±0.00 m
          </text>

          {/* Foundation slab */}
          <rect
            x="108"
            y="388"
            width="520"
            height="20"
            fill={fillSlab}
            stroke={strokeMain}
            strokeWidth="1.5"
          />

          {/* Historic Stone Wing (Left) */}
          <rect
            x="116"
            y="168"
            width="230"
            height="220"
            fill={fillStone}
            stroke={strokeMain}
            strokeWidth="1.8"
          />
          {/* Historic R+1 slab */}
          <rect
            x="116"
            y="272"
            width="230"
            height="14"
            fill={fillSlab}
            stroke={strokeMain}
            strokeWidth="1.2"
          />

          {/* HEA 220 Structural Steel Beam */}
          <rect
            x="336"
            y="264"
            width="24"
            height="26"
            fill={accent}
            stroke={strokeMain}
            strokeWidth="1.4"
          />

          {/* Contemporary Timber Extension (Right) */}
          <rect
            x="354"
            y="176"
            width="256"
            height="212"
            fill={fillTimber}
            fillOpacity="0.45"
            stroke={strokeMain}
            strokeWidth="1.6"
          />
          {/* Mezzanine slab */}
          <rect
            x="354"
            y="272"
            width="180"
            height="14"
            fill={fillTimber}
            stroke={strokeMain}
            strokeWidth="1.3"
          />

          {/* Staircase schematic */}
          <path
            d="M 380 388 L 478 286"
            stroke={strokeMain}
            strokeWidth="2.5"
          />

          {/* Roof assemblies (liftable) */}
          <g transform={`translate(0, ${-roofShift})`}>
            {/* Historic clay roof */}
            <polygon
              points="102,168 231,88 356,168"
              fill={fillStone}
              stroke={strokeMain}
              strokeWidth="1.8"
            />
            {/* Zinc standing seam roof */}
            <polygon
              points="350,176 485,108 626,176"
              fill={fillSlab}
              stroke={strokeMain}
              strokeWidth="1.8"
            />
          </g>

          {/* MEP Networks */}
          {sceneConfig.showMep && (
            <g>
              {/* Hydronic heating line */}
              <path
                d="M 176 340 L 176 380 L 584 380"
                fill="none"
                stroke={accent}
                strokeWidth="3"
                strokeDasharray="6 3"
              />
              {/* VMC double-flux duct */}
              <path
                d="M 192 292 L 490 292 L 490 205 L 555 205"
                fill="none"
                stroke={blue}
                strokeWidth="3.5"
              />
            </g>
          )}

          {/* 6-Layer Exploded East Wall Assembly */}
          <g>
            {ASSEMBLY_LAYERS.map((layer, index) => {
              const x = 602 + index * (5 + explodeOffset * 0.32);
              const isSelected = selectedLayerId === layer.id;
              return (
                <rect
                  key={layer.id}
                  x={x}
                  y={180}
                  width={isSelected ? 10 : 6}
                  height={208}
                  fill={isSelected ? accent : layer.colorHex}
                  stroke={isSelected ? accent : strokeMain}
                  strokeWidth={isSelected ? 1.8 : 0.9}
                />
              );
            })}
          </g>

          {/* Construction Site Scaffolding (Chapter 2) */}
          {sceneConfig.showSite && (
            <g stroke={strokeMuted} strokeWidth="1.6">
              <line x1="665" y1="408" x2="665" y2="175" />
              <line x1="715" y1="408" x2="715" y2="175" />
              <line x1="665" y1="308" x2="715" y2="308" strokeWidth="3" />
              <line x1="665" y1="224" x2="715" y2="224" strokeWidth="3" />
              <line x1="665" y1="408" x2="715" y2="308" strokeDasharray="4 3" />
            </g>
          )}

          {/* Intelligence Highlight (Chapter 5 & 6) */}
          {sceneConfig.showIntelligence && (
            <g>
              <rect
                x="568"
                y="148"
                width="68"
                height="62"
                fill={accent}
                fillOpacity="0.18"
                stroke={accent}
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              <path
                d="M 568 178 Q 390 110 194 290"
                fill="none"
                stroke={accent}
                strokeWidth="2"
              />
              <path
                d="M 575 210 Q 515 295 435 348"
                fill="none"
                stroke={blue}
                strokeWidth="2"
              />
            </g>
          )}

          {/* Future Sensor Nodes (Chapter 7) */}
          {sceneConfig.showFutureSensors && (
            <g>
              {[
                [602, 178],
                [618, 286],
                [194, 290],
                [348, 276],
                [468, 382],
              ].map(([cx, cy], idx) => (
                <g key={idx}>
                  <circle cx={cx} cy={cy} r="6" fill={accent} />
                  <circle
                    cx={cx}
                    cy={cy}
                    r="12"
                    fill="none"
                    stroke={blue}
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Architectural room labels */}
          <text
            x="145"
            y="366"
            fill={strokeMuted}
            fontSize="11"
            fontFamily="sans-serif"
          >
            Local technique
          </text>
          <text
            x="412"
            y="366"
            fill={strokeMuted}
            fontSize="11"
            fontFamily="sans-serif"
          >
            Atelier / Séjour RDC
          </text>
          <text
            x="395"
            y="252"
            fill={strokeMuted}
            fontSize="11"
            fontFamily="sans-serif"
          >
            Mezzanine R+1
          </text>
        </svg>

        {/* Interactive Hotspot Buttons on 2D Diagram */}
        {BUILDING_HOTSPOTS.map((hs) => {
          const isSelected = selectedHotspotId === hs.id;
          const isRelevant = hs.chapterRelevance.includes(activeChapterId);
          return (
            <button
              key={hs.id}
              type="button"
              onClick={() => onSelectHotspot(isSelected ? null : hs)}
              style={{
                left: `${hs.svgPosition[0]}%`,
                top: `${hs.svgPosition[1]}%`,
              }}
              aria-label={`Inspecter ${hs.label}`}
              aria-pressed={isSelected}
              className={`absolute -translate-x-1/2 -translate-y-1/2 border px-2 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                isSelected
                  ? 'border-[#C84B24] bg-[#C84B24] text-white'
                  : isRelevant
                    ? isDark
                      ? 'border-[#E0653B] bg-[#151921] text-[#F3F5F7]'
                      : 'border-[#111418] bg-[#FFFFFF] text-[#111418]'
                    : isDark
                      ? 'border-[#262C36] bg-[#151921] text-[#8B95A5]'
                      : 'border-[#D9DDE2] bg-[#FFFFFF] text-[#6B7280]'
              }`}
            >
              {hs.code}
            </button>
          );
        })}
      </div>
    </div>
  );
}
