'use client';

import React from 'react';
import type { ChapterId } from '@/lib/narrative-data';

interface TopNavigationProps {
  activeChapterId: ChapterId;
  isDarkTheme: boolean;
  freeExplore: boolean;
  onJumpToChapter: (chapterId: ChapterId) => void;
  onToggleExplore: () => void;
}

const NAV_ITEMS: { id: ChapterId; label: string }[] = [
  { id: 'ch1', label: 'Le bâti' },
  { id: 'ch2', label: 'Chantier' },
  { id: 'ch3', label: 'Gestion' },
  { id: 'ch4', label: 'Savoir' },
  { id: 'ch7', label: 'Vision' },
];

export default function TopNavigation({
  activeChapterId,
  isDarkTheme,
  freeExplore,
  onJumpToChapter,
  onToggleExplore,
}: TopNavigationProps) {
  return (
    <header
      className={`sticky top-0 z-40 h-14 border-b transition-colors duration-300 ${
        isDarkTheme
          ? 'border-[#262C36] bg-[#0E1116] text-[#F3F5F7]'
          : 'border-[#D9DDE2] bg-[#F4F5F6] text-[#111418]'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-8 px-5 lg:px-8">
        {/* Zone 1: Single wordmark element */}
        <a
          href="#prologue"
          className="font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C84B24]"
        >
          Virdel
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Navigation principale des chapitres"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeChapterId === item.id ||
              (item.id === 'ch7' &&
                (activeChapterId === 'ch5' ||
                  activeChapterId === 'ch6' ||
                  activeChapterId === 'ch7'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpToChapter(item.id)}
                className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C84B24] ${
                  isActive
                    ? isDarkTheme
                      ? 'font-medium text-[#F3F5F7] underline decoration-[#E0653B] decoration-2 underline-offset-8'
                      : 'font-medium text-[#111418] underline decoration-[#C84B24] decoration-2 underline-offset-8'
                    : isDarkTheme
                      ? 'text-[#B0B8C4] hover:text-[#F3F5F7]'
                      : 'text-[#4B5563] hover:text-[#111418]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleExplore}
            aria-pressed={freeExplore}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
              freeExplore
                ? 'bg-[#C84B24] text-white hover:bg-[#AD3E1B]'
                : isDarkTheme
                  ? 'bg-[#F3F5F7] text-[#0E1116] hover:bg-[#DCE1E8]'
                  : 'bg-[#111418] text-white hover:bg-[#262C36]'
            }`}
          >
            {freeExplore ? 'Revenir au récit' : 'Explorer la maquette'}
          </button>
        </div>
      </div>
    </header>
  );
}
