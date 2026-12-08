'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { BuildingHotspot } from '@/lib/narrative-data';

interface HotspotDrawerProps {
  hotspot: BuildingHotspot | null;
  isDarkTheme: boolean;
  onClose: () => void;
}

export default function HotspotDrawer({
  hotspot,
  isDarkTheme,
  onClose,
}: HotspotDrawerProps) {
  useEffect(() => {
    if (!hotspot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hotspot, onClose]);

  if (!hotspot) return null;

  return (
    <aside
      role="dialog"
      aria-label={`Détail du point ${hotspot.code} : ${hotspot.label}`}
      className={`absolute right-5 top-5 z-30 w-[min(340px,calc(100%-2.5rem))] border p-4 shadow-sm ${
        isDarkTheme
          ? 'border-[#262C36] bg-[#151921] text-[#F3F5F7]'
          : 'border-[#D9DDE2] bg-[#FFFFFF] text-[#111418]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div
            className={`font-mono text-[11px] tabular-nums ${
              isDarkTheme ? 'text-[#E0653B]' : 'text-[#C84B24]'
            }`}
          >
            Point {hotspot.code} · {hotspot.dataTag}
          </div>
          <h3 className="mt-0.5 font-display text-base font-semibold">
            {hotspot.label}
          </h3>
          <div
            className={`text-xs ${
              isDarkTheme ? 'text-[#8B95A5]' : 'text-[#6B7280]'
            }`}
          >
            {hotspot.roomOrElement}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fiche du point d'information"
          className={`flex h-8 w-8 shrink-0 items-center justify-center border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
            isDarkTheme
              ? 'border-[#262C36] text-[#B0B8C4] hover:text-white'
              : 'border-[#D9DDE2] text-[#4B5563] hover:text-[#111418]'
          }`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <dl
        className={`mt-3.5 space-y-3 border-t pt-3.5 text-xs ${
          isDarkTheme ? 'border-[#262C36]' : 'border-[#ECEEF0]'
        }`}
      >
        <div>
          <dt
            className={`font-medium ${
              isDarkTheme ? 'text-[#8B95A5]' : 'text-[#6B7280]'
            }`}
          >
            Réalité physique
          </dt>
          <dd
            className={`mt-1 leading-relaxed ${
              isDarkTheme ? 'text-[#D0D7E2]' : 'text-[#374151]'
            }`}
          >
            {hotspot.physicalSummary}
          </dd>
        </div>

        <div>
          <dt
            className={`font-medium ${
              isDarkTheme ? 'text-[#8B95A5]' : 'text-[#6B7280]'
            }`}
          >
            Lien opérationnel (exemple fictif)
          </dt>
          <dd
            className={`mt-1 leading-relaxed ${
              isDarkTheme ? 'text-[#D0D7E2]' : 'text-[#374151]'
            }`}
          >
            {hotspot.operationalLink}
          </dd>
        </div>

        <div>
          <dt
            className={`font-medium ${
              isDarkTheme ? 'text-[#8B95A5]' : 'text-[#6B7280]'
            }`}
          >
            Repère technique
          </dt>
          <dd
            className={`mt-1 leading-relaxed ${
              isDarkTheme ? 'text-[#B0B8C4]' : 'text-[#4B5563]'
            }`}
          >
            {hotspot.technicalNote}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
