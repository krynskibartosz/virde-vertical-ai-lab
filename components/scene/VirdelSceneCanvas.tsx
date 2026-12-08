'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Layers,
  RotateCcw,
  Scissors,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BUILDING_HOTSPOTS,
  type AssemblyLayer,
  type BuildingHotspot,
  type ChapterId,
} from '@/lib/narrative-data';
import type { SceneOverrides, ScenePreset } from '@/lib/narrative-state';
import { createProceduralTextureSet } from '@/lib/scene/proceduralTextures';
import {
  buildArchitecturalModel,
  type ArchitecturalModelHandles,
} from '@/lib/scene/buildingBuilder';
import ArchitecturalFallback2D from './ArchitecturalFallback2D';

interface VirdelSceneCanvasProps {
  activeChapterId: ChapterId;
  chapterTitle: string;
  sceneConfig: ScenePreset;
  overrides: SceneOverrides;
  onUpdateOverrides: (next: Partial<SceneOverrides>) => void;
  onResetOverrides: () => void;
  selectedHotspotId: string | null;
  onSelectHotspot: (hotspot: BuildingHotspot | null) => void;
  selectedLayerId: AssemblyLayer['id'] | null;
  freeExplore: boolean;
  onToggleFreeExplore: (next?: boolean) => void;
  viewMode: '3d' | '2d';
  onToggleViewMode: (mode: '3d' | '2d') => void;
}

const LIGHT_BG = new THREE.Color(0xeceff2);
const DARK_BG = new THREE.Color(0x0e1116);
const _projVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _targetBg = new THREE.Color();
const _vermilionEmissive = new THREE.Color(0xc84b24);
const _zeroEmissive = new THREE.Color(0x000000);

function detectWebGlCapabilities(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof window === 'undefined') {
    return { supported: true, isSoftwareGl: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export default function VirdelSceneCanvas({
  activeChapterId,
  chapterTitle,
  sceneConfig,
  overrides,
  onUpdateOverrides,
  onResetOverrides,
  selectedHotspotId,
  onSelectHotspot,
  selectedLayerId,
  freeExplore,
  onToggleFreeExplore,
  viewMode,
  onToggleViewMode,
}: VirdelSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hotspotBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [hudCollapsed, setHudCollapsed] = useState(false);

  // Store latest reactive values in refs so WebGLRenderer is initialized ONCE
  const configRef = useRef(sceneConfig);
  const chapterRef = useRef(activeChapterId);
  const selectedLayerRef = useRef(selectedLayerId);
  const freeExploreRef = useRef(freeExplore);
  const onSelectHotspotRef = useRef(onSelectHotspot);
  const onToggleFreeExploreRef = useRef(onToggleFreeExplore);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const triggerCameraPresetRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    configRef.current = sceneConfig;
    chapterRef.current = activeChapterId;
    selectedLayerRef.current = selectedLayerId;
    freeExploreRef.current = freeExplore;
    onSelectHotspotRef.current = onSelectHotspot;
    onToggleFreeExploreRef.current = onToggleFreeExplore;
    requestRenderRef.current?.();
  }, [
    sceneConfig,
    activeChapterId,
    selectedLayerId,
    freeExplore,
    onSelectHotspot,
    onToggleFreeExplore,
  ]);

  // Keyboard shortcut 'H' to toggle bottom control dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        triggerCameraPresetRef.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (viewMode === '2d') return;
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectWebGlCapabilities();
    if (!supported) {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
        preserveDrawingBuffer: isSoftwareGl,
      });
    } catch {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 300);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const currentBg = new THREE.Color(
      configRef.current.theme === 'dark' ? DARK_BG : LIGHT_BG,
    );
    scene.background = currentBg;
    scene.fog = new THREE.FogExp2(currentBg.getHex(), 0.018);

    // Mandatory studio environment reflection (RoomEnvironment) on all devices
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Warm/cool 3-point architectural studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xe4eef8, 0x7c756c, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.55);
    keyLight.position.set(11, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    const d = 9.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcbdcf0, 0.55);
    rimLight.position.set(-10, 8, -9);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.2, 90);
    camera.position.set(...configRef.current.cameraPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...configRef.current.cameraTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.minDistance = 5.5;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.update();

    const textures = createProceduralTextureSet(
      renderer.capabilities.getMaxAnisotropy(),
    );
    const model: ArchitecturalModelHandles = buildArchitecturalModel(
      textures,
      isSoftwareGl,
    );
    scene.add(model.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animated scalar state for smooth damping
    const anim = {
      cutaway: configRef.current.cutawayAmount,
      roofLift: configRef.current.roofLift,
      explode: configRef.current.explodeAmount,
      userDrivingCamera: false,
      lastTime: performance.now(),
    };

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let pendingSize: { w: number; h: number } | null = null;

    const updateProjectedHotspots = () => {
      const rectW = renderer.domElement.clientWidth;
      const rectH = renderer.domElement.clientHeight;
      if (rectW <= 0 || rectH <= 0) return;

      for (const hs of BUILDING_HOTSPOTS) {
        const btn = hotspotBtnRefs.current[hs.id];
        if (!btn) continue;
        const anchor = model.hotspotAnchors.get(hs.id);
        if (!anchor) continue;

        _projVec.copy(anchor);
        // Apply dynamic offsets for roof & exploded envelope anchors
        if (hs.id === 'hs-roof') {
          _projVec.y += anim.roofLift * 1.6;
        } else if (hs.id === 'hs-envelope') {
          _projVec.x += anim.explode * 1.4;
        }
        _projVec.project(camera);

        const isVisible =
          _projVec.z < 1 &&
          _projVec.x > -0.94 &&
          _projVec.x < 0.94 &&
          _projVec.y > -0.88 &&
          _projVec.y < 0.88;

        if (!isVisible) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
        } else {
          const sx = (_projVec.x * 0.5 + 0.5) * rectW;
          const sy = (-_projVec.y * 0.5 + 0.5) * rectH;
          btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
          btn.style.opacity = '1';
          btn.style.pointerEvents = 'auto';
        }
      }
    };

    const applyModelState = (dt: number): boolean => {
      const cfg = configRef.current;
      const instant = prefersReducedMotion || isSoftwareGl;
      const lambda = 6.5;

      const step = (cur: number, target: number) =>
        instant ? target : THREE.MathUtils.damp(cur, target, lambda, dt);

      anim.cutaway = step(anim.cutaway, cfg.cutawayAmount);
      anim.roofLift = step(anim.roofLift, cfg.roofLift);
      anim.explode = step(anim.explode, cfg.explodeAmount);

      let moving =
        Math.abs(anim.cutaway - cfg.cutawayAmount) > 0.004 ||
        Math.abs(anim.roofLift - cfg.roofLift) > 0.004 ||
        Math.abs(anim.explode - cfg.explodeAmount) > 0.004;

      // Apply cutaway facade translation & opacity
      model.cutawayWallGroup.position.z = anim.cutaway * 1.65;
      const wallOpacity = THREE.MathUtils.clamp(1 - anim.cutaway * 1.05, 0, 1);
      model.cutawayWallGroup.visible = wallOpacity > 0.04;
      for (const mat of model.cutawayMaterials) {
        if ('opacity' in mat) {
          (mat as THREE.MeshStandardMaterial).opacity = wallOpacity;
        }
      }

      // Apply roof lift
      model.roofGroup.position.y = anim.roofLift * 2.1;

      // Apply 6-layer wall explosion & layer highlight
      const activeLayer = selectedLayerRef.current;
      for (const layer of model.explodedLayers) {
        layer.group.position.x =
          layer.baseX + anim.explode * layer.explodeFactor * 0.62;
        for (const mat of layer.highlightMaterials) {
          const isSelected = activeLayer === layer.id;
          mat.emissive.copy(isSelected ? _vermilionEmissive : _zeroEmissive);
          mat.emissiveIntensity = isSelected ? 0.42 : 0;
        }
      }

      // Toggle architectural layers
      model.mepGroup.visible = cfg.showMep;
      model.siteGroup.visible = cfg.showSite;
      model.phase2SiteGroup.visible = cfg.showSite && cfg.phase !== 'phase3';
      model.phase3FinishGroup.visible = cfg.phase === 'phase3' || !cfg.showSite;
      model.intelligenceGroup.visible = cfg.showIntelligence;
      model.futureGroup.visible = cfg.showFutureSensors;

      // Background & fog theme transition
      _targetBg.copy(cfg.theme === 'dark' ? DARK_BG : LIGHT_BG);
      if (instant) {
        currentBg.copy(_targetBg);
      } else {
        currentBg.lerp(_targetBg, 1 - Math.exp(-5.0 * dt));
        if (
          Math.abs(currentBg.r - _targetBg.r) +
            Math.abs(currentBg.g - _targetBg.g) +
            Math.abs(currentBg.b - _targetBg.b) >
          0.004
        ) {
          moving = true;
        }
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(currentBg);
      }
      // Subtle plinth tint adjustment for dark analytical chapters
      model.plinthMaterial.color.setHex(
        cfg.theme === 'dark' ? 0x626b78 : 0xffffff,
      );
      hemiLight.intensity = cfg.theme === 'dark' ? 0.72 : 0.95;

      // Scripted camera framing unless user manually grabbed OrbitControls
      if (!anim.userDrivingCamera && !freeExploreRef.current) {
        _targetCamPos.set(...cfg.cameraPos);
        _targetLookAt.set(...cfg.cameraTarget);
        if (instant) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetLookAt);
        } else {
          const alpha = 1 - Math.exp(-4.8 * dt);
          camera.position.lerp(_targetCamPos, alpha);
          controls.target.lerp(_targetLookAt, alpha);
          if (
            camera.position.distanceTo(_targetCamPos) > 0.03 ||
            controls.target.distanceTo(_targetLookAt) > 0.03
          ) {
            moving = true;
          }
        }
      }

      controls.update();
      return moving;
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        if (pendingSize) {
          camera.aspect = pendingSize.w / pendingSize.h;
          camera.updateProjectionMatrix();
          renderer.setSize(pendingSize.w, pendingSize.h);
          pendingSize = null;
        }
        const now = performance.now();
        const dt = Math.min((now - anim.lastTime) / 1000, 0.05);
        anim.lastTime = now;

        const stillMoving = applyModelState(dt);
        renderer.render(scene, camera);
        updateProjectedHotspots();

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillMoving) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    triggerCameraPresetRef.current = () => {
      anim.userDrivingCamera = false;
      onToggleFreeExploreRef.current(false);
      requestRender();
    };

    // OrbitControls events
    const onControlStart = () => {
      anim.userDrivingCamera = true;
      if (!freeExploreRef.current) {
        onToggleFreeExploreRef.current(true);
      }
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Raycasting on click for 3D hotspot proxy selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };
    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(
        ev.clientX - pointerDownPos.x,
        ev.clientY - pointerDownPos.y,
      );
      if (dist > 6) return; // Drag orbit, not click
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(model.hotspotProxies, false);
      if (hits.length > 0) {
        const hsId = hits[0].object.userData.hotspotId as string;
        const found = BUILDING_HOTSPOTS.find((h) => h.id === hsId) || null;
        onSelectHotspotRef.current(found);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver for crisp responsive viewport (deferred into render pass so buffer is never blank)
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 280);
        const h = Math.max(Math.floor(entry.contentRect.height), 260);
        pendingSize = { w, h };
        requestRender();
      }
    });
    resizeObserver.observe(container);

    // Synchronous initial paint so first frame is immediately ready on mount
    applyModelState(0.016);
    renderer.render(scene, camera);
    updateProjectedHotspots();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      requestRenderRef.current = null;
      triggerCameraPresetRef.current = null;
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      model.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [viewMode]);

  // Reset userDrivingCamera when user exits freeExplore programmatically
  useEffect(() => {
    if (!freeExplore) {
      triggerCameraPresetRef.current?.();
    }
  }, [freeExplore, activeChapterId]);

  const isDark = sceneConfig.theme === 'dark';

  if (viewMode === '2d' || webglUnavailable || contextLost) {
    return (
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden transition-colors duration-500 ${
          isDark ? 'bg-[#0E1116] text-[#F3F5F7]' : 'bg-[#ECEFF2] text-[#111418]'
        }`}
        data-testid="architectural-viewport"
        data-render-mode="2d"
      >
        <ArchitecturalFallback2D
          activeChapterId={activeChapterId}
          sceneConfig={sceneConfig}
          selectedHotspotId={selectedHotspotId}
          onSelectHotspot={onSelectHotspot}
          selectedLayerId={selectedLayerId}
        />
        <div className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 border px-3 py-2 text-xs shadow-sm bg-[#FFFFFF] text-[#111418] border-[#D9DDE2]">
          <span className="whitespace-nowrap text-[#4B5563]">
            {webglUnavailable
              ? 'Mode schématique 2D (WebGL indisponible)'
              : 'Mode schématique 2D actif'}
          </span>
          {!webglUnavailable && (
            <button
              type="button"
              onClick={() => onToggleViewMode('3d')}
              className="whitespace-nowrap border border-[#111418] bg-[#111418] px-3 py-1 font-medium text-white hover:bg-[#262C36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24]"
            >
              Revenir en 3D
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden transition-colors duration-500 ${
        isDark ? 'bg-[#0E1116]' : 'bg-[#ECEFF2]'
      }`}
      data-testid="architectural-viewport"
      data-render-mode="3d"
      data-chapter={activeChapterId}
    >
      {/* Dedicated isolated WebGL mount container */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label={`Maquette architecturale 3D interactive — ${chapterTitle}`}
      />

      {/* Minimal Top-Left Architectural Plate Caption */}
      <div
        className={`pointer-events-none absolute left-4 top-4 z-10 border px-3 py-2 text-xs ${
          isDark
            ? 'border-[#262C36] bg-[#151921] text-[#F3F5F7]'
            : 'border-[#D9DDE2] bg-[#FFFFFF] text-[#111418]'
        }`}
      >
        <div className="flex items-baseline gap-2">
          <span className="font-medium">{chapterTitle}</span>
          <span
            className={`font-mono text-[10px] tabular-nums ${
              isDark ? 'text-[#8B95A5]' : 'text-[#6B7280]'
            }`}
          >
            · {freeExplore ? 'Libre' : 'Guidé'}
          </span>
        </div>
      </div>

      {/* Projected Accessible 3D Hotspot Pins (Compact numbered pins; expand on hover/focus/selection) */}
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-label="Points d'information de la maquette"
      >
        {BUILDING_HOTSPOTS.map((hs) => {
          const isSelected = selectedHotspotId === hs.id;
          const isRelevant = hs.chapterRelevance.includes(activeChapterId);
          return (
            <button
              key={hs.id}
              ref={(el) => {
                hotspotBtnRefs.current[hs.id] = el;
              }}
              type="button"
              onClick={() => onSelectHotspot(isSelected ? null : hs)}
              aria-label={`Inspecter ${hs.label} (${hs.roomOrElement})`}
              aria-pressed={isSelected}
              style={{ opacity: 0 }}
              className={`group absolute left-0 top-0 flex h-7 min-w-7 items-center justify-center gap-1.5 border px-1.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                isSelected
                  ? 'z-30 border-[#C84B24] bg-[#C84B24] px-2.5 text-white'
                  : isRelevant
                    ? isDark
                      ? 'z-20 border-[#E0653B] bg-[#151921] text-[#F3F5F7] hover:z-30 hover:bg-[#C84B24] hover:px-2.5 hover:text-white'
                      : 'z-20 border-[#111418] bg-[#FFFFFF] text-[#111418] hover:z-30 hover:border-[#C84B24] hover:bg-[#C84B24] hover:px-2.5 hover:text-white'
                    : isDark
                      ? 'z-10 border-[#262C36] bg-[#151921]/85 text-[#8B95A5] hover:z-30 hover:border-[#E0653B] hover:px-2.5 hover:text-white'
                      : 'z-10 border-[#CFD5DC] bg-[#FFFFFF]/85 text-[#6B7280] hover:z-30 hover:border-[#111418] hover:px-2.5 hover:text-[#111418]'
              }`}
            >
              <span>{hs.code}</span>
              <span
                className={`max-w-[155px] truncate font-sans text-[11px] font-normal ${
                  isSelected ? 'inline' : 'hidden group-hover:inline group-focus-visible:inline'
                }`}
              >
                {hs.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Center Occlusion, No backdrop-blur) */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex w-[min(94%,740px)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setHudCollapsed((c) => !c)}
          aria-expanded={!hudCollapsed}
          aria-label={
            hudCollapsed
              ? 'Afficher les commandes de la maquette'
              : 'Masquer les commandes de la maquette'
          }
          className={`pointer-events-auto mb-1.5 flex items-center gap-1.5 border px-3 py-1 text-[11px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
            isDark
              ? 'border-[#262C36] bg-[#151921] text-[#B0B8C4] hover:text-white'
              : 'border-[#D9DDE2] bg-[#FFFFFF] text-[#4B5563] hover:text-[#111418]'
          }`}
        >
          {hudCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Commandes maquette</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Masquer</span>
            </>
          )}
        </button>

        {!hudCollapsed && (
          <div
            className={`pointer-events-auto flex w-full flex-wrap items-center justify-between gap-2 border px-3.5 py-2.5 text-xs ${
              isDark
                ? 'border-[#262C36] bg-[#151921] text-[#F3F5F7]'
                : 'border-[#D9DDE2] bg-[#FFFFFF] text-[#111418]'
            }`}
          >
            {/* Cutaway & MEP & Free Explore toggles */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateOverrides({
                    cutawayAmount: sceneConfig.cutawayAmount > 0.5 ? 0 : 0.92,
                  })
                }
                aria-pressed={sceneConfig.cutawayAmount > 0.5}
                className={`flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                  sceneConfig.cutawayAmount > 0.5
                    ? 'border-[#C84B24] bg-[#C84B24] text-white'
                    : isDark
                      ? 'border-[#262C36] bg-[#0E1116] text-[#B0B8C4] hover:text-white'
                      : 'border-[#D9DDE2] bg-[#F4F5F6] text-[#4B5563] hover:text-[#111418]'
                }`}
              >
                <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Coupe</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateOverrides({ showMep: !sceneConfig.showMep })
                }
                aria-pressed={sceneConfig.showMep}
                className={`flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                  sceneConfig.showMep
                    ? 'border-[#2C5282] bg-[#2C5282] text-white'
                    : isDark
                      ? 'border-[#262C36] bg-[#0E1116] text-[#B0B8C4] hover:text-white'
                      : 'border-[#D9DDE2] bg-[#F4F5F6] text-[#4B5563] hover:text-[#111418]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Réseaux</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFreeExplore()}
                aria-pressed={freeExplore}
                className={`flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                  freeExplore
                    ? 'border-[#C84B24] bg-[#C84B24] text-white'
                    : isDark
                      ? 'border-[#262C36] bg-[#0E1116] text-[#B0B8C4] hover:text-white'
                      : 'border-[#D9DDE2] bg-[#F4F5F6] text-[#4B5563] hover:text-[#111418]'
                }`}
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{freeExplore ? 'Libre actif' : 'Exploration libre'}</span>
              </button>
            </div>

            {/* Wall Assembly Explode Slider */}
            <label className="flex items-center gap-2 text-xs whitespace-nowrap">
              <SlidersHorizontal
                className={`h-3.5 w-3.5 ${
                  isDark ? 'text-[#8B95A5]' : 'text-[#6B7280]'
                }`}
                aria-hidden="true"
              />
              <span className={isDark ? 'text-[#B0B8C4]' : 'text-[#4B5563]'}>
                Éclaté paroi
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(sceneConfig.explodeAmount * 100)}
                onChange={(e) =>
                  onUpdateOverrides({
                    explodeAmount: Number(e.target.value) / 100,
                  })
                }
                aria-label="Niveau d'éclaté de la paroi ossature bois"
                className="h-1.5 w-20 cursor-pointer accent-[#C84B24]"
              />
              <span className="w-8 text-right font-mono text-[11px] tabular-nums">
                {Math.round(sceneConfig.explodeAmount * 100)}%
              </span>
            </label>

            {/* Reset & 2D Fallback Switch */}
            <div className="flex items-center gap-1.5">
              {(overrides.cutawayAmount !== null ||
                overrides.explodeAmount !== null ||
                overrides.roofLift !== null ||
                overrides.showMep !== null ||
                freeExplore) && (
                <button
                  type="button"
                  onClick={() => {
                    onResetOverrides();
                    triggerCameraPresetRef.current?.();
                  }}
                  aria-label="Réinitialiser la vue du chapitre"
                  className={`flex items-center gap-1 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                    isDark
                      ? 'border-[#262C36] bg-[#0E1116] text-[#B0B8C4] hover:text-white'
                      : 'border-[#D9DDE2] bg-[#F4F5F6] text-[#4B5563] hover:text-[#111418]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Recadrer</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleViewMode('2d')}
                className={`flex items-center gap-1 border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C84B24] ${
                  isDark
                    ? 'border-[#262C36] bg-[#0E1116] text-[#B0B8C4] hover:text-white'
                    : 'border-[#D9DDE2] bg-[#F4F5F6] text-[#4B5563] hover:text-[#111418]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Schéma 2D</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
