'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Compass,
} from 'lucide-react';

import heroAtelierImg from '@/src/assets/images/virdel_hero_atelier_1796735390484.jpg';
import siteCraftImg from '@/src/assets/images/virdel_site_craft_1796735390393.jpg';
import materialDetailImg from '@/src/assets/images/virdel_material_detail_1796735390896.jpg';

import {
  BUILDING_HOTSPOTS,
  CONSTRUCTION_PHASES,
  FUTURE_RESEARCH_PILLARS,
  NARRATIVE_CHAPTERS,
  type AssemblyLayer,
  type BuildingHotspot,
  type ChapterId,
  type ConstructionPhaseId,
  type InvestigationStage,
} from '@/lib/narrative-data';
import {
  computeEffectiveSceneConfig,
  resolveKeyboardChapterIndex,
  type SceneOverrides,
} from '@/lib/narrative-state';

import TopNavigation from './TopNavigation';
import BusinessFragments from './BusinessFragments';
import AssemblyInspector from './AssemblyInspector';
import IntelligenceInvestigation from './IntelligenceInvestigation';
import ActionGovernancePanel from './ActionGovernancePanel';
import HotspotDrawer from './HotspotDrawer';
import VirdelSceneCanvas from '../scene/VirdelSceneCanvas';

const EMPTY_OVERRIDES: SceneOverrides = {
  cutawayAmount: null,
  roofLift: null,
  explodeAmount: null,
  showMep: null,
};

export default function VirdelExperience() {
  const prefersReducedMotion = useReducedMotion();

  const [activeChapterId, setActiveChapterId] = useState<ChapterId>('ch1');
  const [activePhase, setActivePhase] = useState<ConstructionPhaseId>('phase2');
  const [selectedLayerId, setSelectedLayerId] =
    useState<AssemblyLayer['id']>('isolant');
  const [investigationStage, setInvestigationStage] =
    useState<InvestigationStage['id']>('constat');
  const [selectedHotspot, setSelectedHotspot] =
    useState<BuildingHotspot | null>(null);
  const [overrides, setOverrides] = useState<SceneOverrides>(EMPTY_OVERRIDES);
  const [freeExplore, setFreeExplore] = useState(false);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  const sectionRefs = useRef<Record<ChapterId, HTMLElement | null>>({
    ch1: null,
    ch2: null,
    ch3: null,
    ch4: null,
    ch5: null,
    ch6: null,
    ch7: null,
  });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const programmaticScrollLockUntil = useRef<number>(0);

  const activeChapter = useMemo(
    () =>
      NARRATIVE_CHAPTERS.find((c) => c.id === activeChapterId) ??
      NARRATIVE_CHAPTERS[0],
    [activeChapterId],
  );

  const activeChapterIndex = useMemo(
    () => NARRATIVE_CHAPTERS.findIndex((c) => c.id === activeChapterId),
    [activeChapterId],
  );

  const sceneConfig = useMemo(
    () => computeEffectiveSceneConfig(activeChapterId, overrides, activePhase),
    [activeChapterId, overrides, activePhase],
  );

  const isDarkChapter = activeChapter.theme === 'dark';

  const jumpToChapter = useCallback((chapterId: ChapterId) => {
    setActiveChapterId(chapterId);
    setOverrides(EMPTY_OVERRIDES);
    setFreeExplore(false);
    programmaticScrollLockUntil.current = Date.now() + 750;
    const el = sectionRefs.current[chapterId];
    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, []);

  // Scroll-driven chapter synchronization
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < programmaticScrollLockUntil.current) return;
        let bestEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (
              !bestEntry ||
              entry.intersectionRatio > bestEntry.intersectionRatio
            ) {
              bestEntry = entry;
            }
          }
        }
        if (bestEntry) {
          const id = bestEntry.target.getAttribute('data-chapter-id') as
            | ChapterId
            | null;
          if (id) {
            setActiveChapterId((prev) => {
              if (prev !== id) {
                setOverrides(EMPTY_OVERRIDES);
                setFreeExplore(false);
              }
              return id;
            });
          }
        }
      },
      {
        rootMargin: '-28% 0px -48% 0px',
        threshold: [0.05, 0.2, 0.5],
      },
    );

    for (const ch of NARRATIVE_CHAPTERS) {
      const el = sectionRefs.current[ch.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  // Keyboard navigation across chapters (1-7, ArrowLeft/ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const nextIdx = resolveKeyboardChapterIndex(
        e.key,
        activeChapterIndex,
        NARRATIVE_CHAPTERS.length,
      );
      if (nextIdx !== null && nextIdx !== activeChapterIndex) {
        e.preventDefault();
        jumpToChapter(NARRATIVE_CHAPTERS[nextIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeChapterIndex, jumpToChapter]);

  const handleUpdateOverrides = useCallback((next: Partial<SceneOverrides>) => {
    setOverrides((prev) => ({ ...prev, ...next }));
  }, []);

  const handleResetOverrides = useCallback(() => {
    setOverrides(EMPTY_OVERRIDES);
  }, []);

  const handleInspectZoneById = useCallback((hotspotId: string) => {
    const found = BUILDING_HOTSPOTS.find((h) => h.id === hotspotId) ?? null;
    setSelectedHotspot(found);
    if (window.innerWidth < 1024 && stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleToggleFreeExplore = useCallback((next?: boolean) => {
    setFreeExplore((prev) => {
      const target = typeof next === 'boolean' ? next : !prev;
      if (target && window.innerWidth < 1024 && stageRef.current) {
        stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return target;
    });
  }, []);

  const currentPhaseData =
    CONSTRUCTION_PHASES.find((p) => p.id === activePhase) ??
    CONSTRUCTION_PHASES[1];

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        isDarkChapter
          ? 'bg-[#0E1116] text-[#F3F5F7]'
          : 'bg-[#F4F5F6] text-[#111418]'
      }`}
      data-active-chapter={activeChapterId}
      data-theme-mode={activeChapter.theme}
    >
      {/* Top 3-Zone Swiss Navigation */}
      <TopNavigation
        activeChapterId={activeChapterId}
        isDarkTheme={isDarkChapter}
        freeExplore={freeExplore}
        onJumpToChapter={jumpToChapter}
        onToggleExplore={() => handleToggleFreeExplore()}
      />

      {/* Main 2-Column Split: Scrolling Editorial Left Rail + Sticky Unobstructed 3D Stage Right */}
      <main className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-[minmax(440px,43%)_1fr]">
        {/* Architectural Viewport Stage (Top inline on mobile, sticky full-height right column on desktop) */}
        <div
          ref={stageRef}
          className={`relative order-1 h-[360px] w-full border-b lg:sticky lg:top-14 lg:order-2 lg:h-[calc(100vh-3.5rem)] lg:border-b-0 lg:border-l ${
            isDarkChapter ? 'border-[#262C36]' : 'border-[#D9DDE2]'
          }`}
        >
          <VirdelSceneCanvas
            activeChapterId={activeChapterId}
            chapterTitle={`${activeChapter.number}. ${activeChapter.title}`}
            sceneConfig={sceneConfig}
            overrides={overrides}
            onUpdateOverrides={handleUpdateOverrides}
            onResetOverrides={handleResetOverrides}
            selectedHotspotId={selectedHotspot?.id ?? null}
            onSelectHotspot={setSelectedHotspot}
            selectedLayerId={activeChapterId === 'ch4' ? selectedLayerId : null}
            freeExplore={freeExplore}
            onToggleFreeExplore={handleToggleFreeExplore}
            viewMode={viewMode}
            onToggleViewMode={setViewMode}
          />

          <HotspotDrawer
            hotspot={selectedHotspot}
            isDarkTheme={isDarkChapter}
            onClose={() => setSelectedHotspot(null)}
          />
        </div>

        {/* Left Scrolling Swiss Editorial Column */}
        <div className="order-2 lg:order-1">
          {/* PROLOGUE / HERO SECTION */}
          <section
            id="prologue"
            className={`border-b px-6 py-12 sm:px-8 lg:px-10 lg:py-16 ${
              isDarkChapter ? 'border-[#262C36]' : 'border-[#D9DDE2]'
            }`}
          >
            <div
              className={`flex flex-wrap items-center gap-2 text-xs ${
                isDarkChapter ? 'text-[#8B95A5]' : 'text-[#6B7280]'
              }`}
            >
              <span>Virdel · Expérience prospective</span>
              <span aria-hidden="true">/</span>
              <span>Architecture, opérations & intelligence</span>
            </div>

            <h1 className="headline-balance mt-5 font-display text-[clamp(2.15rem,3.4vw,3.15rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
              Relier la réalité physique du bâtiment à celle de l’entreprise.
            </h1>

            <p
              className={`mt-5 max-w-[58ch] text-base leading-relaxed ${
                isDarkChapter ? 'text-[#C9D1DC]' : 'text-[#374151]'
              }`}
            >
              Virdel développe une plateforme pensée pour les entreprises de
              construction. Ce parcours éditorial et interactif expose notre
              vision long terme : faire converger le bâti, le chantier, la
              gestion, le savoir constructif et l’aide à la décision dans un
              système cohérent.
            </p>

            {/* Primary CTA + Non-WebGL / 2D accessibility link */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => jumpToChapter('ch1')}
                className="inline-flex items-center gap-2 bg-[#C84B24] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#AD3E1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24]"
              >
                <span>Parcourir les 7 chapitres</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setViewMode((m) => (m === '3d' ? '2d' : '3d'))
                }
                className={`border px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                  isDarkChapter
                    ? 'border-[#262C36] text-[#D0D7E2] hover:border-[#F3F5F7]'
                    : 'border-[#CFD5DC] bg-[#FFFFFF] text-[#111418] hover:border-[#111418]'
                }`}
              >
                {viewMode === '3d'
                  ? 'Lire en schéma 2D sobre'
                  : 'Activer la maquette 3D'}
              </button>
            </div>

            {/* Curated Architectural Monograph Hero Photograph */}
            <figure className="mt-9">
              <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#D9DDE2] bg-[#DCE0E5]">
                <Image
                  src={heroAtelierImg}
                  alt="Rénovation contemporaine associant pierre calcaire existante, extension en ossature bois Douglas et toiture en zinc à joint debout"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 44vw"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <figcaption
                className={`mt-2 flex flex-wrap items-baseline justify-between gap-2 text-xs ${
                  isDarkChapter ? 'text-[#8B95A5]' : 'text-[#6B7280]'
                }`}
              >
                <span>
                  Fig. 01 — Projet support fictif : Maison Atelier, rénovation
                  pierre & extension bois R+1.
                </span>
                <span className="font-mono text-[11px]">
                  Illustration architecturale synthétique
                </span>
              </figcaption>
            </figure>

            {/* Explicit Editorial Transparency Grid (4 Maturity Distinctions) */}
            <div
              className={`mt-8 border-t pt-6 ${
                isDarkChapter ? 'border-[#262C36]' : 'border-[#D9DDE2]'
              }`}
            >
              <div
                className={`text-xs font-medium ${
                  isDarkChapter ? 'text-[#F3F5F7]' : 'text-[#111418]'
                }`}
              >
                Repères de maturité du parcours
              </div>
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  isDarkChapter ? 'text-[#8B95A5]' : 'text-[#6B7280]'
                }`}
              >
                Afin de ne jamais confondre l’existant et la prospective, chaque
                chapitre précise son statut :
              </p>
              <dl className="mt-3.5 grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-medium">01. Produit en développement</dt>
                  <dd
                    className={
                      isDarkChapter ? 'text-[#8B95A5]' : 'text-[#6B7280]'
                    }
                  >
                    Socle chantier, structure de projet et continuité terrain.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium">02. Démonstration conceptuelle</dt>
                  <dd
                    className={
                      isDarkChapter ? 'text-[#8B95A5]' : 'text-[#6B7280]'
                    }
                  >
                    Données d’entreprise et chiffres de gestion entièrement fictifs.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium">03. Ambition produit</dt>
                  <dd
                    className={
                      isDarkChapter ? 'text-[#8B95A5]' : 'text-[#6B7280]'
                    }
                  >
                    Savoir constructif, enquêtes assistées et validation tracée.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium">04. Recherche long terme</dt>
                  <dd
                    className={
                      isDarkChapter ? 'text-[#8B95A5]' : 'text-[#6B7280]'
                    }
                  >
                    Intelligence physique, capteurs et simulation exploratoire.
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* CHAPTER INDEX BAR (Desktop quick jump) */}
          <nav
            aria-label="Sommaire détaillé des 7 chapitres"
            className={`hidden border-b px-6 py-3 lg:block lg:px-10 ${
              isDarkChapter
                ? 'border-[#262C36] bg-[#151921]'
                : 'border-[#D9DDE2] bg-[#ECEEF0]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              {NARRATIVE_CHAPTERS.map((ch) => {
                const active = ch.id === activeChapterId;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.id)}
                    className={`font-mono tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                      active
                        ? isDarkChapter
                          ? 'font-medium text-[#E0653B]'
                          : 'font-medium text-[#C84B24]'
                        : isDarkChapter
                          ? 'text-[#8B95A5] hover:text-[#F3F5F7]'
                          : 'text-[#4B5563] hover:text-[#111418]'
                    }`}
                  >
                    {ch.number}. {ch.navLabel}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* THE 7 NARRATIVE CHAPTERS */}
          {NARRATIVE_CHAPTERS.map((chapter) => {
            const chapterDark = chapter.theme === 'dark';
            const isActive = chapter.id === activeChapterId;

            return (
              <motion.section
                key={chapter.id}
                id={chapter.id}
                data-chapter-id={chapter.id}
                ref={(el) => {
                  sectionRefs.current[chapter.id] = el;
                }}
                initial={prefersReducedMotion ? false : { opacity: 0.92, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={`scroll-mt-14 border-b px-6 py-14 sm:px-8 lg:px-10 lg:py-20 transition-colors duration-300 ${
                  chapterDark
                    ? 'border-[#262C36] bg-[#0E1116] text-[#F3F5F7]'
                    : 'border-[#D9DDE2] bg-[#F4F5F6] text-[#111418]'
                }`}
              >
                {/* Chapter Unboxed Metadata Header (Zero Pills) */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-mono font-medium tabular-nums ${
                        chapterDark ? 'text-[#E0653B]' : 'text-[#C84B24]'
                      }`}
                    >
                      Chapitre {chapter.number}
                    </span>
                    <span
                      aria-hidden="true"
                      className={
                        chapterDark ? 'text-[#475467]' : 'text-[#9AA3AE]'
                      }
                    >
                      ·
                    </span>
                    <span
                      className={
                        chapterDark ? 'text-[#B0B8C4]' : 'text-[#4B5563]'
                      }
                    >
                      {chapter.maturity}
                    </span>
                  </div>

                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => jumpToChapter(chapter.id)}
                      className={`inline-flex items-center gap-1 text-xs underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                        chapterDark
                          ? 'text-[#B0B8C4] hover:text-white'
                          : 'text-[#4B5563] hover:text-[#111418]'
                      }`}
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Synchroniser la maquette</span>
                    </button>
                  )}
                </div>

                {/* Chapter Title & Subtitle */}
                <h2 className="headline-balance mt-4 font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-semibold leading-[1.14] tracking-[-0.015em]">
                  {chapter.title}
                </h2>
                <p
                  className={`mt-2 text-base font-medium leading-snug ${
                    chapterDark ? 'text-[#D0D7E2]' : 'text-[#374151]'
                  }`}
                >
                  {chapter.subtitle}
                </p>

                {/* Editorial Copy */}
                <div className="mt-6 max-w-[60ch] space-y-4 text-[15px] leading-[1.7]">
                  <p
                    className={
                      chapterDark ? 'text-[#F3F5F7]' : 'text-[#111418]'
                    }
                  >
                    {chapter.lead}
                  </p>
                  {chapter.paragraphs.map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className={
                        chapterDark ? 'text-[#B0B8C4]' : 'text-[#4B5563]'
                      }
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {/* CHAPTER 1 SPECIFIC: Interactive Spatial Inspection Shortcuts */}
                {chapter.id === 'ch1' && (
                  <div className="mt-7 border border-[#D9DDE2] bg-[#FFFFFF] p-4">
                    <div className="text-xs font-medium text-[#111418]">
                      Points d’entrée sur la maquette
                    </div>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      Sélectionnez un élément physique pour consulter sa fiche
                      et observer sa position dans l’ouvrage :
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {BUILDING_HOTSPOTS.slice(0, 4).map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => handleInspectZoneById(hs.id)}
                          className={`flex items-baseline justify-between gap-2 border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                            selectedHotspot?.id === hs.id
                              ? 'border-[#C84B24] bg-[#C84B24] text-white'
                              : 'border-[#ECEEF0] bg-[#F8F9FA] text-[#111418] hover:border-[#111418]'
                          }`}
                        >
                          <span className="truncate font-medium">
                            {hs.code}. {hs.label}
                          </span>
                          <span
                            className={`shrink-0 font-mono text-[10px] ${
                              selectedHotspot?.id === hs.id
                                ? 'text-white/85'
                                : 'text-[#6B7280]'
                            }`}
                          >
                            Voir
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* CHAPTER 2 SPECIFIC: Construction Phases & Documentary Photography */}
                {chapter.id === 'ch2' && (
                  <div className="mt-7 space-y-6">
                    <div className="border border-[#D9DDE2] bg-[#FFFFFF]">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9DDE2] px-4 py-3 text-xs text-[#6B7280]">
                        <span className="font-medium text-[#111418]">
                          Séquencement des phases de travaux
                        </span>
                        <span>Pilote directement la maquette</span>
                      </div>

                      <div
                        role="tablist"
                        aria-label="Phases du chantier"
                        className="grid grid-cols-3 gap-1 border-b border-[#D9DDE2] bg-[#F4F5F6] p-1.5"
                      >
                        {CONSTRUCTION_PHASES.map((phase) => {
                          const selected = activePhase === phase.id;
                          return (
                            <button
                              key={phase.id}
                              type="button"
                              role="tab"
                              aria-selected={selected}
                              onClick={() => {
                                setActiveChapterId('ch2');
                                setActivePhase(phase.id);
                              }}
                              className={`px-2.5 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                                selected
                                  ? 'bg-[#FFFFFF] text-[#111418] shadow-xs'
                                  : 'text-[#4B5563] hover:text-[#111418]'
                              }`}
                            >
                              <span className="font-mono tabular-nums">
                                {phase.code}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-display text-base font-semibold text-[#111418]">
                            {currentPhaseData.title}
                          </h3>
                          <span className="font-mono text-xs text-[#C84B24] tabular-nums">
                            {currentPhaseData.progressPercent} %
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#6B7280]">
                          {currentPhaseData.timeframe}
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#374151]">
                          {currentPhaseData.summary}
                        </p>

                        <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-[#ECEEF0] pt-4 text-xs sm:grid-cols-2">
                          <div>
                            <dt className="font-medium text-[#111418]">
                              Équipes & tâches
                            </dt>
                            <dd className="mt-0.5 text-[#4B5563]">
                              {currentPhaseData.workers}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-medium text-[#111418]">
                              Équipements mobilisés
                            </dt>
                            <dd className="mt-0.5 text-[#4B5563]">
                              {currentPhaseData.equipment}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-medium text-[#111418]">
                              Matériaux principaux
                            </dt>
                            <dd className="mt-0.5 text-[#4B5563]">
                              {currentPhaseData.materials}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-medium text-[#111418]">
                              Coordination lots
                            </dt>
                            <dd className="mt-0.5 text-[#4B5563]">
                              {currentPhaseData.coordinationNote}
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-3.5 border border-[#ECEEF0] bg-[#F8F9FA] p-3 text-xs">
                          <span className="font-medium text-[#111418]">
                            Observation terrain relevée :{' '}
                          </span>
                          <span className="text-[#4B5563]">
                            {currentPhaseData.observation}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Curated Documentary Site Photograph */}
                    <figure>
                      <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#D9DDE2] bg-[#DCE0E5]">
                        <Image
                          src={siteCraftImg}
                          alt="Intérieur de chantier en rénovation bois avec ossature Douglas, isolant fibre de bois, gaines de ventilation galvanisées et niveau laser"
                          fill
                          sizes="(max-width: 1024px) 100vw, 44vw"
                          className="object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <figcaption className="mt-2 text-xs text-[#6B7280]">
                        Fig. 02 — Phase d’enveloppe et réseaux : coactivité
                        charpente, isolation biosourcée, ventilation et relevés
                        laser (visuel éditorial synthétique).
                      </figcaption>
                    </figure>
                  </div>
                )}

                {/* CHAPTER 3 SPECIFIC: Business Operational Fragments */}
                {chapter.id === 'ch3' && (
                  <BusinessFragments onInspectZone={handleInspectZoneById} />
                )}

                {/* CHAPTER 4 SPECIFIC: Assembly Inspector + Material Study Photography */}
                {chapter.id === 'ch4' && (
                  <div className="space-y-6">
                    <AssemblyInspector
                      selectedLayerId={selectedLayerId}
                      onSelectLayer={(layerId) => {
                        setActiveChapterId('ch4');
                        setSelectedLayerId(layerId);
                      }}
                    />

                    <figure>
                      <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#D9DDE2] bg-[#DCE0E5]">
                        <Image
                          src={materialDetailImg}
                          alt="Échantillons matériels d'architecture disposés sur grille orthogonale : zinc brossé, pierre calcaire, bois Douglas, fibre de bois et raccord cuivre"
                          fill
                          sizes="(max-width: 1024px) 100vw, 44vw"
                          className="object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <figcaption className="mt-2 text-xs text-[#6B7280]">
                        Fig. 03 — Matériauthèque de l’enveloppe : zinc, pierre,
                        Douglas, fibre de bois et réseaux cuivre (visuel de
                        studio synthétique).
                      </figcaption>
                    </figure>
                  </div>
                )}

                {/* CHAPTER 5 SPECIFIC: Operational Intelligence Investigation */}
                {chapter.id === 'ch5' && (
                  <IntelligenceInvestigation
                    activeStageId={investigationStage}
                    onSelectStage={(stage) => {
                      setActiveChapterId('ch5');
                      setInvestigationStage(stage);
                    }}
                  />
                )}

                {/* CHAPTER 6 SPECIFIC: Human Authorization & Traceability */}
                {chapter.id === 'ch6' && <ActionGovernancePanel />}

                {/* CHAPTER 7 SPECIFIC: Long-Term Research & Physical Intelligence */}
                {chapter.id === 'ch7' && (
                  <div className="mt-7 space-y-6">
                    <div className="border border-[#E0653B]/50 bg-[#151921] p-4 text-xs leading-relaxed text-[#D0D7E2]">
                      <div className="font-medium text-[#E0653B]">
                        Mention explicite — Recherche long terme et vision produit
                      </div>
                      <p className="mt-1">
                        Les axes présentés ci-dessous décrivent des pistes
                        exploratoires d’intelligence physique. Ils ne constituent
                        ni des fonctionnalités commercialisées aujourd’hui ni des
                        engagements de livraison immédiate.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {FUTURE_RESEARCH_PILLARS.map((pillar) => (
                        <article
                          key={pillar.id}
                          className="border border-[#262C36] bg-[#151921] p-4"
                        >
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="font-mono text-[#E0653B] tabular-nums">
                              {pillar.number} · {pillar.domain}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-base font-semibold text-[#F3F5F7]">
                            {pillar.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[#B0B8C4]">
                            {pillar.description}
                          </p>
                          <div className="mt-3 border-t border-[#262C36] pt-2 text-[11px] text-[#8B95A5]">
                            {pillar.horizon}
                          </div>
                        </article>
                      ))}
                    </div>

                    {/* Memorable Closing Ambition Statement */}
                    <blockquote className="mt-10 border-y border-[#262C36] py-8">
                      <p className="headline-balance font-display text-2xl font-medium leading-[1.25] text-[#F3F5F7]">
                        « Construire demande déjà de maîtriser la matière, le
                        temps et l’imprévu. Le logiciel de construction de demain
                        ne doit pas ajouter une couche de complexité : il doit
                        rendre le chantier, l’ouvrage et l’entreprise enfin
                        lisibles d’un seul tenant. »
                      </p>
                      <footer className="mt-4 text-xs text-[#8B95A5]">
                        Virdel — Vision produit et recherche architecturale
                      </footer>
                    </blockquote>
                  </div>
                )}

                {/* Editorial Key Takeaway Hairline Box (No thick border-l-4) */}
                <div
                  className={`mt-8 border p-4 text-xs leading-relaxed ${
                    chapterDark
                      ? 'border-[#262C36] bg-[#151921] text-[#C9D1DC]'
                      : 'border-[#D9DDE2] bg-[#FFFFFF] text-[#374151]'
                  }`}
                >
                  <span
                    className={`font-medium ${
                      chapterDark ? 'text-[#F3F5F7]' : 'text-[#111418]'
                    }`}
                  >
                    {chapter.keyInsight.label} :{' '}
                  </span>
                  <span>{chapter.keyInsight.statement}</span>
                </div>
              </motion.section>
            );
          })}

          {/* PROVENANCE, ACCESSIBILITY & COLOPHON FOOTER */}
          <footer
            className={`px-6 py-12 pb-24 text-xs sm:px-8 lg:px-10 lg:pb-14 ${
              isDarkChapter
                ? 'bg-[#0E1116] text-[#8B95A5]'
                : 'bg-[#ECEEF0] text-[#4B5563]'
            }`}
          >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <div
                  className={`font-display text-sm font-semibold ${
                    isDarkChapter ? 'text-[#F3F5F7]' : 'text-[#111418]'
                  }`}
                >
                  Virdel — Note de transparence
                </div>
                <p className="mt-2 leading-relaxed">
                  Cette expérience interactive est un manifeste prospectif
                  autonome. L’ensemble des données financières, documents de
                  chantier, identités (SCI Verrière, Maison Atelier) et scénarios
                  d’enquête présentés sont fictifs et conçus à des fins
                  d’illustration.
                </p>
              </div>
              <div>
                <div
                  className={`font-medium ${
                    isDarkChapter ? 'text-[#F3F5F7]' : 'text-[#111418]'
                  }`}
                >
                  Provenance & accessibilité
                </div>
                <p className="mt-2 leading-relaxed">
                  Typographies sous licence libre SIL OFL : Bricolage Grotesque,
                  DM Sans et IBM Plex Mono. Géométrie architecturale et textures
                  3D générées de manière procédurale avec Three.js, doublées d’une
                  coupe schématique 2D accessible sans WebGL ni animation.
                </p>
                <p className="mt-2 font-mono text-[11px] tabular-nums">
                  Clavier : touches 1–7 (chapitres) · ← / → · H (masquer dock) ·
                  R (recadrer)
                </p>
              </div>
            </div>
          </footer>
        </div>
      </main>

      {/* Mobile Compact Bottom Chapter Navigation Rail (48px tall; total sticky with 56px header = 104px <= 15% of 844px) */}
      <nav
        aria-label="Navigation rapide entre chapitres sur mobile"
        className={`fixed inset-x-0 bottom-0 z-40 flex h-12 items-center justify-between border-t px-4 lg:hidden ${
          isDarkChapter
            ? 'border-[#262C36] bg-[#0E1116] text-[#F3F5F7]'
            : 'border-[#D9DDE2] bg-[#FFFFFF] text-[#111418]'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            if (activeChapterIndex > 0) {
              jumpToChapter(NARRATIVE_CHAPTERS[activeChapterIndex - 1].id);
            }
          }}
          disabled={activeChapterIndex === 0}
          aria-label="Chapitre précédent"
          className="flex h-10 items-center gap-1 px-2 text-xs font-medium disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Précédent</span>
        </button>

        <span className="truncate font-mono text-xs tabular-nums">
          {activeChapter.number} / 07 · {activeChapter.navLabel}
        </span>

        <button
          type="button"
          onClick={() => {
            if (activeChapterIndex < NARRATIVE_CHAPTERS.length - 1) {
              jumpToChapter(NARRATIVE_CHAPTERS[activeChapterIndex + 1].id);
            }
          }}
          disabled={activeChapterIndex === NARRATIVE_CHAPTERS.length - 1}
          aria-label="Chapitre suivant"
          className="flex h-10 items-center gap-1 px-2 text-xs font-medium disabled:opacity-35"
        >
          <span>Suivant</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
