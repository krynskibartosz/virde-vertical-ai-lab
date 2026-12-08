import * as THREE from 'three';
import { BUILDING_HOTSPOTS, type AssemblyLayer } from '../narrative-data';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface ExplodedLayerHandle {
  id: AssemblyLayer['id'];
  group: THREE.Group;
  baseX: number;
  explodeFactor: number;
  highlightMaterials: THREE.MeshStandardMaterial[];
}

export interface ArchitecturalModelHandles {
  root: THREE.Group;
  cutawayWallGroup: THREE.Group;
  cutawayMaterials: THREE.Material[];
  roofGroup: THREE.Group;
  mepGroup: THREE.Group;
  siteGroup: THREE.Group;
  phase2SiteGroup: THREE.Group;
  phase3FinishGroup: THREE.Group;
  intelligenceGroup: THREE.Group;
  futureGroup: THREE.Group;
  explodedLayers: ExplodedLayerHandle[];
  hotspotProxies: THREE.Mesh[];
  hotspotAnchors: Map<string, THREE.Vector3>;
  plinthMaterial: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createIBeamGeometry(length: number): THREE.ExtrudeGeometry {
  const w = 0.22;
  const h = 0.24;
  const tf = 0.025;
  const tw = 0.018;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2 + tf);
  shape.lineTo(tw / 2, -h / 2 + tf);
  shape.lineTo(tw / 2, h / 2 - tf);
  shape.lineTo(w / 2, h / 2 - tf);
  shape.lineTo(w / 2, h / 2);
  shape.lineTo(-w / 2, h / 2);
  shape.lineTo(-w / 2, h / 2 - tf);
  shape.lineTo(-tw / 2, h / 2 - tf);
  shape.lineTo(-tw / 2, -h / 2 + tf);
  shape.lineTo(-w / 2, -h / 2 + tf);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

function createArchitecturalTree(
  x: number,
  z: number,
  scale: number,
  trunkMat: THREE.Material,
  foliageMat: THREE.Material,
  geometriesToDispose: THREE.BufferGeometry[],
): THREE.Group {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  const trunkGeo = new THREE.CylinderGeometry(0.06 * scale, 0.1 * scale, 1.3 * scale, 8);
  geometriesToDispose.push(trunkGeo);
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.65 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const c1Geo = new THREE.DodecahedronGeometry(0.72 * scale, 1);
  const c2Geo = new THREE.DodecahedronGeometry(0.55 * scale, 1);
  const c3Geo = new THREE.DodecahedronGeometry(0.42 * scale, 1);
  geometriesToDispose.push(c1Geo, c2Geo, c3Geo);

  const c1 = new THREE.Mesh(c1Geo, foliageMat);
  c1.position.set(0, 1.65 * scale, 0);
  c1.scale.set(1.1, 0.85, 1.0);
  c1.castShadow = true;
  tree.add(c1);

  const c2 = new THREE.Mesh(c2Geo, foliageMat);
  c2.position.set(0.32 * scale, 1.98 * scale, 0.18 * scale);
  c2.castShadow = true;
  tree.add(c2);

  const c3 = new THREE.Mesh(c3Geo, foliageMat);
  c3.position.set(-0.28 * scale, 1.88 * scale, -0.22 * scale);
  c3.castShadow = true;
  tree.add(c3);

  return tree;
}

function createMaquetteWorker(
  x: number,
  y: number,
  z: number,
  bodyMat: THREE.Material,
  helmetMat: THREE.Material,
  geometriesToDispose: THREE.BufferGeometry[],
): THREE.Group {
  const figure = new THREE.Group();
  figure.position.set(x, y, z);

  const baseGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.04, 12);
  const legsGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.62, 10);
  const torsoGeo = new THREE.CylinderGeometry(0.11, 0.09, 0.48, 10);
  const headGeo = new THREE.SphereGeometry(0.09, 10, 10);
  const hatGeo = new THREE.SphereGeometry(0.105, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
  geometriesToDispose.push(baseGeo, legsGeo, torsoGeo, headGeo, hatGeo);

  const base = new THREE.Mesh(baseGeo, bodyMat);
  base.position.y = 0.02;
  const legs = new THREE.Mesh(legsGeo, bodyMat);
  legs.position.y = 0.35;
  const torso = new THREE.Mesh(torsoGeo, bodyMat);
  torso.position.y = 0.88;
  const head = new THREE.Mesh(headGeo, bodyMat);
  head.position.y = 1.24;
  const hat = new THREE.Mesh(hatGeo, helmetMat);
  hat.position.y = 1.26;

  figure.add(base, legs, torso, head, hat);
  return figure;
}

export function buildArchitecturalModel(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): ArchitecturalModelHandles {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // --- Shared Calibrated PBR Materials ---
  const plinthMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.plinthGridMap,
      roughness: 0.88,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  );

  const plinthSideMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd0d6,
      roughness: 0.85,
      metalness: 0.04,
    }),
  );

  const limestoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.limestoneMap,
      bumpMap: textures.limestoneBump,
      bumpScale: 0.04,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );

  const concreteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.concreteMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.02,
      roughness: 0.82,
      metalness: 0.04,
    }),
  );

  const oakFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc8a378,
      roughness: 0.62,
      metalness: 0.04,
    }),
  );

  const timberStructuralMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd1a26c,
      roughness: 0.72,
      metalness: 0.02,
    }),
  );

  const claddingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.timberMap,
      bumpMap: textures.timberBump,
      bumpScale: 0.03,
      roughness: 0.76,
      metalness: 0.02,
    }),
  );

  const darkMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262c34,
      roughness: 0.34,
      metalness: 0.78,
    }),
  );

  const steelBeamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b4450,
      roughness: 0.38,
      metalness: 0.74,
    }),
  );

  const zincRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.zincMap,
      bumpMap: textures.zincBump,
      bumpScale: 0.03,
      roughness: 0.42,
      metalness: 0.62,
    }),
  );

  const terracottaRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8a5b46,
      roughness: 0.86,
      metalness: 0.03,
    }),
  );

  const plasterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf1f2f4,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdce8f2,
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.85,
      ior: 1.5,
      thickness: 0.12,
      depthWrite: false,
    }),
  );

  const accentVermilionMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc84b24,
      emissive: 0x5c1f0c,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      metalness: 0.2,
    }),
  );

  const hydronicBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c5282,
      roughness: 0.35,
      metalness: 0.45,
    }),
  );

  const galvaDuctMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb0b8c2,
      roughness: 0.28,
      metalness: 0.82,
    }),
  );

  const treeTrunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6f5b48, roughness: 0.9 }),
  );
  const treeFoliageMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7b8779, roughness: 0.88 }),
  );

  // =========================================================================
  // 1. ARCHITECTURAL SITE PLINTH & SURROUNDING MAQUETTE CONTEXT (y <= 0)
  // =========================================================================
  const plinthBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(13.8, 0.36, 10.6)),
    plinthSideMat,
  );
  plinthBase.position.set(0, -0.18, 0);
  plinthBase.receiveShadow = true;
  root.add(plinthBase);

  const plinthTop = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(13.76, 10.56)),
    plinthMaterial,
  );
  plinthTop.rotation.x = -Math.PI / 2;
  plinthTop.position.set(0, 0.005, 0);
  plinthTop.receiveShadow = true;
  root.add(plinthTop);

  // Soft contact shadow directly under building footprint
  const contactShadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(10.6, 7.6)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadowMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      }),
    ),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(-0.2, 0.014, 0);
  root.add(contactShadow);

  // Low limestone courtyard garden wall (3-part composite with coping stone)
  const gardenWall = new THREE.Group();
  const gwBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.2, 0.72, 0.28)),
    limestoneMat,
  );
  gwBody.position.set(4.1, 0.36, 3.6);
  gwBody.castShadow = true;
  gwBody.receiveShadow = true;
  const gwCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.32, 0.08, 0.34)),
    concreteMat,
  );
  gwCap.position.set(4.1, 0.76, 3.6);
  gwCap.castShadow = true;
  gardenWall.add(gwBody, gwCap);
  root.add(gardenWall);

  // Architectural scale trees around site perimeter (grounded flush at y=0)
  root.add(createArchitecturalTree(-5.4, -3.2, 1.05, treeTrunkMat, treeFoliageMat, geometries));
  root.add(createArchitecturalTree(-5.2, 2.8, 0.85, treeTrunkMat, treeFoliageMat, geometries));
  root.add(createArchitecturalTree(5.4, -3.0, 0.92, treeTrunkMat, treeFoliageMat, geometries));

  // =========================================================================
  // 2. FOUNDATION SLAB & STRUCTURAL SHELL (Existing Stone Wing + Extension)
  // =========================================================================
  // Continuous foundation concrete slab (grounded at y = 0.02..0.24)
  const foundationSlab = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(8.2, 0.22, 5.0)),
    concreteMat,
  );
  foundationSlab.position.set(-0.4, 0.13, 0);
  foundationSlab.castShadow = true;
  foundationSlab.receiveShadow = true;
  root.add(foundationSlab);

  // Existing Historic Wing (x: -4.4 to -0.7, z: -2.4 to 2.4)
  // West gable wall (limestone)
  const westWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.42, 4.9, 4.8)),
    limestoneMat,
  );
  westWall.position.set(-4.25, 2.69, 0);
  westWall.castShadow = true;
  westWall.receiveShadow = true;
  root.add(westWall);

  // West gable triangle peak
  const westGableShape = new THREE.Shape();
  westGableShape.moveTo(-2.4, 0);
  westGableShape.lineTo(2.4, 0);
  westGableShape.lineTo(0, 1.65);
  westGableShape.closePath();
  const westGableGeo = trackGeo(
    new THREE.ExtrudeGeometry(westGableShape, { depth: 0.42, bevelEnabled: false }),
  );
  westGableGeo.rotateY(Math.PI / 2);
  const westGable = new THREE.Mesh(westGableGeo, limestoneMat);
  westGable.position.set(-4.46, 5.14, 0);
  westGable.castShadow = true;
  root.add(westGable);

  // North back wall (Historic stone wing + Extension concrete/timber back)
  const northStoneWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 4.9, 0.38)),
    limestoneMat,
  );
  northStoneWall.position.set(-2.5, 2.69, -2.22);
  northStoneWall.castShadow = true;
  northStoneWall.receiveShadow = true;
  root.add(northStoneWall);

  const northExtWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.1, 4.65, 0.28)),
    claddingMat,
  );
  northExtWall.position.set(1.4, 2.56, -2.26);
  northExtWall.castShadow = true;
  northExtWall.receiveShadow = true;
  root.add(northExtWall);

  // Structural partition / opening between historic stone wing and extension (x = -0.65)
  const pierNorth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.38, 4.9, 1.1)),
    limestoneMat,
  );
  pierNorth.position.set(-0.65, 2.69, -1.65);
  pierNorth.castShadow = true;
  root.add(pierNorth);

  const pierSouth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.38, 4.9, 0.85)),
    limestoneMat,
  );
  pierSouth.position.set(-0.65, 2.69, 1.85);
  pierSouth.castShadow = true;
  root.add(pierSouth);

  // HEA 220 Steel I-Beam spanning the structural opening (Hero structural detail!)
  const heaBeam = new THREE.Mesh(trackGeo(createIBeamGeometry(2.85)), steelBeamMat);
  heaBeam.position.set(-0.65, 2.55, 0.16);
  heaBeam.castShadow = true;
  root.add(heaBeam);

  // R+1 Floor Slab (Historic wing + Mezzanine extension with stair void)
  const upperSlabWest = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.6, 0.2, 4.4)),
    concreteMat,
  );
  upperSlabWest.position.set(-2.45, 2.74, 0);
  upperSlabWest.castShadow = true;
  upperSlabWest.receiveShadow = true;
  root.add(upperSlabWest);

  const upperSlabEast = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.75, 0.2, 3.0)),
    timberStructuralMat,
  );
  upperSlabEast.position.set(1.38, 2.74, -0.7);
  upperSlabEast.castShadow = true;
  upperSlabEast.receiveShadow = true;
  root.add(upperSlabEast);

  // Exposed structural timber posts in the extension
  const postGeo = trackGeo(new THREE.BoxGeometry(0.16, 4.6, 0.16));
  const postCoords: [number, number][] = [
    [1.35, -2.0],
    [1.35, 2.05],
    [3.15, -2.0],
    [3.15, 2.05],
  ];
  for (const [px, pz] of postCoords) {
    const post = new THREE.Mesh(postGeo, timberStructuralMat);
    post.position.set(px, 2.54, pz);
    post.castShadow = true;
    root.add(post);
  }

  // =========================================================================
  // 3. INTERIOR ROOMS & SECOND OEUVRE (Multi-room architectural readability)
  // =========================================================================
  const phase3FinishGroup = new THREE.Group();
  root.add(phase3FinishGroup);

  // Ground floor oak parquet in Atelier / Séjour (offset +0.02 above slab to prevent Z-fighting)
  const atelierParquet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.0, 0.04, 4.25)),
    oakFloorMat,
  );
  atelierParquet.position.set(1.35, 0.26, 0.0);
  atelierParquet.receiveShadow = true;
  phase3FinishGroup.add(atelierParquet);

  // Upper floor oak finish on mezzanine
  const mezzFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.65, 0.04, 2.9)),
    oakFloorMat,
  );
  mezzFloor.position.set(1.36, 2.86, -0.7);
  mezzFloor.receiveShadow = true;
  phase3FinishGroup.add(mezzFloor);

  // Mezzanine glass balustrade (top rail + glass pane)
  const balustradeGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.6, 0.92, 0.03)),
    glassMat,
  );
  balustradeGlass.position.set(1.36, 3.34, 0.78);
  balustradeGlass.renderOrder = 2;
  const balustradeRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.62, 0.05, 0.06)),
    darkMetalMat,
  );
  balustradeRail.position.set(1.36, 3.82, 0.78);
  phase3FinishGroup.add(balustradeGlass, balustradeRail);

  // Quarter-turn Steel & Oak Staircase connecting RDC Atelier to R+1 Mezzanine
  const stairGroup = new THREE.Group();
  const stringerGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.2, 2.7));
  const stringer = new THREE.Mesh(stringerGeo, darkMetalMat);
  stringer.position.set(0.35, 1.55, 0.85);
  stringer.rotation.z = -Math.atan2(2.5, 2.2);
  stringer.rotation.y = Math.PI / 2;
  stairGroup.add(stringer);

  const treadGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.05, 0.88));
  for (let i = 0; i < 11; i++) {
    const tread = new THREE.Mesh(treadGeo, oakFloorMat);
    tread.position.set(-0.4 + i * 0.2, 0.45 + i * 0.22, 1.32);
    tread.castShadow = true;
    stairGroup.add(tread);
  }
  phase3FinishGroup.add(stairGroup);

  // Kitchen Island Block in Atelier RDC
  const islandGroup = new THREE.Group();
  const islandBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.7, 0.86, 0.78)),
    plasterMat,
  );
  islandBase.position.set(1.75, 0.71, -0.85);
  islandBase.castShadow = true;
  const islandTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.78, 0.06, 0.84)),
    concreteMat,
  );
  islandTop.position.set(1.75, 1.17, -0.85);
  islandGroup.add(islandBase, islandTop);
  phase3FinishGroup.add(islandGroup);

  // Architectural work table on R+1 Mezzanine
  const deskTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.45, 0.05, 0.72)),
    oakFloorMat,
  );
  deskTop.position.set(1.65, 3.62, -0.95);
  const deskLegL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.04, 0.72, 0.64)),
    darkMetalMat,
  );
  deskLegL.position.set(0.98, 3.24, -0.95);
  const deskLegR = deskLegL.clone();
  deskLegR.position.x = 2.32;
  phase3FinishGroup.add(deskTop, deskLegL, deskLegR);

  // Interior Partition for R+1 Bathroom (Historic Wing Upper Floor)
  const bathPartition = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 2.1, 2.4)),
    plasterMat,
  );
  bathPartition.position.set(-2.2, 3.9, -0.8);
  phase3FinishGroup.add(bathPartition);

  // Local Technique Equipment (Always visible in historic RDC corner)
  const techRoomGroup = new THREE.Group();
  const pacUnit = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.68, 1.48, 0.62)),
    plasterMat,
  );
  pacUnit.position.set(-3.45, 0.98, -1.55);
  pacUnit.castShadow = true;
  const pacPanel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.22, 0.04)),
    darkMetalMat,
  );
  pacPanel.position.set(-3.45, 1.42, -1.23);

  const vmcBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.75, 0.56, 0.52)),
    galvaDuctMat,
  );
  vmcBox.position.set(-2.35, 2.02, -1.65);

  const manifoldBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.62, 0.55, 0.16)),
    darkMetalMat,
  );
  manifoldBox.position.set(-2.35, 1.02, -1.85);
  techRoomGroup.add(pacUnit, pacPanel, vmcBox, manifoldBox);
  root.add(techRoomGroup);

  // =========================================================================
  // 4. FRONT CUTAWAY FACADE WALL (Slides/fades cleanly for interior views)
  // =========================================================================
  const cutawayWallGroup = new THREE.Group();
  const cutStoneMat = trackMat(limestoneMat.clone());
  cutStoneMat.transparent = true;
  const cutTimberMat = trackMat(claddingMat.clone());
  cutTimberMat.transparent = true;
  const cutFrameMat = trackMat(darkMetalMat.clone());
  cutFrameMat.transparent = true;
  const cutGlassMat = trackMat(glassMat.clone());
  const cutawayMaterials: THREE.Material[] = [
    cutStoneMat,
    cutTimberMat,
    cutFrameMat,
    cutGlassMat,
  ];

  // Historic wing south stone wall with two window apertures
  const southStoneLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.15, 4.9, 0.36)),
    cutStoneMat,
  );
  southStoneLeft.position.set(-3.82, 2.69, 2.22);
  const southStoneMid = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.95, 4.9, 0.36)),
    cutStoneMat,
  );
  southStoneMid.position.set(-1.95, 2.69, 2.22);
  const southStoneSpandrel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.4, 1.1, 0.36)),
    cutStoneMat,
  );
  southStoneSpandrel.position.set(-2.85, 2.75, 2.22);
  const southStoneTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 0.65, 0.36)),
    cutStoneMat,
  );
  southStoneTop.position.set(-2.5, 4.82, 2.22);
  cutawayWallGroup.add(southStoneLeft, southStoneMid, southStoneSpandrel, southStoneTop);

  // Extension south facade: Upper timber cladding + Ground floor panoramic glazed bay
  const extUpperFacade = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.0, 2.1, 0.22)),
    cutTimberMat,
  );
  extUpperFacade.position.set(1.42, 3.85, 2.26);
  cutawayWallGroup.add(extUpperFacade);

  // Panoramic aluminum bay frame + glass panes
  const bayGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.7, 2.42, 0.04)),
    cutGlassMat,
  );
  bayGlass.position.set(1.42, 1.48, 2.24);
  bayGlass.renderOrder = 3;
  cutawayWallGroup.add(bayGlass);

  const mullionGeo = trackGeo(new THREE.BoxGeometry(0.08, 2.52, 0.14));
  for (const mx of [-0.42, 0.5, 1.42, 2.34, 3.26]) {
    const mullion = new THREE.Mesh(mullionGeo, cutFrameMat);
    mullion.position.set(mx, 1.48, 2.24);
    cutawayWallGroup.add(mullion);
  }
  const transom = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 0.09, 0.14)),
    cutFrameMat,
  );
  transom.position.set(1.42, 2.72, 2.24);
  cutawayWallGroup.add(transom);

  root.add(cutawayWallGroup);

  // =========================================================================
  // 5. MEP TECHNICAL NETWORKS (Hydronic heating loops + Double-flux VMC ducts)
  // =========================================================================
  const mepGroup = new THREE.Group();
  root.add(mepGroup);

  // Hydronic underfloor heating supply loop (vermilion)
  const hydronicHotPts = [
    new THREE.Vector3(-2.35, 1.0, -1.78),
    new THREE.Vector3(-2.35, 0.34, -1.78),
    new THREE.Vector3(-0.3, 0.34, -1.55),
    new THREE.Vector3(2.6, 0.34, -1.55),
    new THREE.Vector3(2.6, 0.34, -0.7),
    new THREE.Vector3(0.0, 0.34, -0.7),
    new THREE.Vector3(0.0, 0.34, 0.25),
    new THREE.Vector3(2.6, 0.34, 0.25),
    new THREE.Vector3(2.6, 0.34, 1.15),
    new THREE.Vector3(0.1, 0.34, 1.15),
  ];
  const hotCurve = new THREE.CatmullRomCurve3(hydronicHotPts, false, 'catmullrom', 0.12);
  const hotPipe = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(hotCurve, 80, 0.032, 8, false)),
    accentVermilionMat,
  );
  mepGroup.add(hotPipe);

  // Hydronic return loop (slate-blue)
  const hydronicColdPts = [
    new THREE.Vector3(0.1, 0.34, 1.38),
    new THREE.Vector3(2.8, 0.34, 1.38),
    new THREE.Vector3(2.8, 0.34, -0.15),
    new THREE.Vector3(-0.2, 0.34, -0.15),
    new THREE.Vector3(-2.12, 0.34, -1.78),
    new THREE.Vector3(-2.12, 1.0, -1.78),
  ];
  const coldCurve = new THREE.CatmullRomCurve3(hydronicColdPts, false, 'catmullrom', 0.12);
  const coldPipe = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(coldCurve, 64, 0.032, 8, false)),
    hydronicBlueMat,
  );
  mepGroup.add(coldPipe);

  // Galvanized VMC Double-Flux Ducting (ceiling plenum & riser)
  const vmcMainCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-2.35, 2.28, -1.6),
      new THREE.Vector3(-1.3, 2.38, -1.55),
      new THREE.Vector3(0.2, 2.38, -1.55),
      new THREE.Vector3(2.15, 2.38, -1.55),
      new THREE.Vector3(2.15, 2.38, 0.35),
    ],
    false,
    'catmullrom',
    0.15,
  );
  const vmcDuct = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(vmcMainCurve, 56, 0.09, 12, false)),
    galvaDuctMat,
  );
  mepGroup.add(vmcDuct);

  // Upper floor VMC branch riser
  const vmcRiserCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-1.3, 2.38, -1.55),
      new THREE.Vector3(-1.3, 4.15, -1.55),
      new THREE.Vector3(1.65, 4.15, -1.55),
    ],
    false,
    'catmullrom',
    0.12,
  );
  const vmcRiser = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(vmcRiserCurve, 40, 0.075, 10, false)),
    galvaDuctMat,
  );
  mepGroup.add(vmcRiser);

  // =========================================================================
  // 6. ROOF ASSEMBLY (Historic Clay Roof + Standing-Seam Zinc Extension Roof)
  // =========================================================================
  const roofGroup = new THREE.Group();
  root.add(roofGroup);

  // Historic wing pitched roof slopes
  const slopeAngle = Math.atan2(1.65, 2.55);
  const slopeLen = Math.hypot(1.65, 2.55) + 0.25;

  const histRoofN = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.15, 0.16, slopeLen)),
    terracottaRoofMat,
  );
  histRoofN.position.set(-2.5, 5.95, -1.32);
  histRoofN.rotation.x = -slopeAngle;
  histRoofN.castShadow = true;

  const histRoofS = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.15, 0.16, slopeLen)),
    terracottaRoofMat,
  );
  histRoofS.position.set(-2.5, 5.95, 1.32);
  histRoofS.rotation.x = slopeAngle;
  histRoofS.castShadow = true;
  roofGroup.add(histRoofN, histRoofS);

  // Contemporary Standing-Seam Zinc Extension Roof (asymmetric mono/duo pitch + skylight)
  const zincSlopeAngle = Math.atan2(1.35, 2.55);
  const zincSlopeLen = Math.hypot(1.35, 2.55) + 0.28;

  const zincRoofN = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.25, 0.18, zincSlopeLen)),
    zincRoofMat,
  );
  zincRoofN.position.set(1.48, 5.45, -1.28);
  zincRoofN.rotation.x = -zincSlopeAngle;
  zincRoofN.castShadow = true;

  const zincRoofS = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.25, 0.18, zincSlopeLen)),
    zincRoofMat,
  );
  zincRoofS.position.set(1.48, 5.45, 1.28);
  zincRoofS.rotation.x = zincSlopeAngle;
  zincRoofS.castShadow = true;

  // Roof skylight frame on South zinc slope
  const skylightFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.15, 0.16, 0.95)),
    darkMetalMat,
  );
  skylightFrame.position.set(1.48, 5.56, 1.18);
  skylightFrame.rotation.x = zincSlopeAngle;

  const skylightGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.0, 0.06, 0.82)),
    glassMat,
  );
  skylightGlass.position.set(1.48, 5.62, 1.18);
  skylightGlass.rotation.x = zincSlopeAngle;

  // Exposed Douglas fir rafters under extension roof
  const rafterGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.18, 4.6));
  for (let r = 0; r < 5; r++) {
    const rafter = new THREE.Mesh(rafterGeo, timberStructuralMat);
    rafter.position.set(-0.2 + r * 0.85, 4.78, 0);
    roofGroup.add(rafter);
  }

  // Zinc ridge cap
  const ridgeCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.28, 0.12, 0.2)),
    darkMetalMat,
  );
  ridgeCap.position.set(1.48, 6.18, 0);

  roofGroup.add(zincRoofN, zincRoofS, skylightFrame, skylightGlass, ridgeCap);

  // =========================================================================
  // 7. 6-LAYER EXPLODABLE EAST WALL ASSEMBLY (Chapter 4 — Construction Knowledge)
  // =========================================================================
  const explodedLayers: ExplodedLayerHandle[] = [];
  const wallH = 4.45;
  const wallD = 4.45;
  const wallCenterY = 2.48;
  const wallBaseX = 3.32;

  const makeLayerHandle = (
    id: AssemblyLayer['id'],
    baseX: number,
    explodeFactor: number,
    mat: THREE.MeshStandardMaterial,
  ): { group: THREE.Group; mat: THREE.MeshStandardMaterial } => {
    const g = new THREE.Group();
    g.position.set(baseX, 0, 0);
    root.add(g);
    explodedLayers.push({
      id,
      group: g,
      baseX,
      explodeFactor,
      highlightMaterials: [mat],
    });
    return { group: g, mat };
  };

  // Layer 6 (Innermost): Parement intérieur BA13
  {
    const mat = trackMat(plasterMat.clone());
    const { group } = makeLayerHandle('parement-interieur', wallBaseX - 0.14, 0.0, mat);
    const panel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, wallH, wallD)), mat);
    panel.position.set(0, wallCenterY, 0);
    group.add(panel);
  }

  // Layer 5: Vide technique (horizontal battens + conduit strip)
  {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65, metalness: 0.25 }),
    );
    const { group } = makeLayerHandle('vide-technique', wallBaseX - 0.08, 0.55, mat);
    const battenGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.08, wallD - 0.1));
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(battenGeo, mat);
      b.position.set(0, 0.65 + i * 0.74, 0);
      group.add(b);
    }
    const conduit = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.025, 0.025, wallH - 0.4, 8)),
      accentVermilionMat,
    );
    conduit.position.set(0, wallCenterY, -0.8);
    group.add(conduit);
  }

  // Layer 4: Membrane frein-vapeur hygrovariable (translucent slate-blue technical membrane)
  {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2c5282,
        roughness: 0.45,
        metalness: 0.1,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      }),
    );
    const { group } = makeLayerHandle('frein-vapeur', wallBaseX - 0.02, 1.15, mat);
    const membrane = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.015, wallH, wallD)),
      mat,
    );
    membrane.position.set(0, wallCenterY, 0);
    group.add(membrane);
  }

  // Layer 3: Isolant fibre de bois haute densité
  {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.insulationMap,
        roughness: 0.95,
        metalness: 0.0,
      }),
    );
    const { group } = makeLayerHandle('isolant', wallBaseX + 0.07, 1.85, mat);
    // 4 distinct insulation batts fitting between studs
    const battGeo = trackGeo(new THREE.BoxGeometry(0.14, wallH - 0.24, 0.92));
    for (let i = 0; i < 4; i++) {
      const batt = new THREE.Mesh(battGeo, mat);
      batt.position.set(0, wallCenterY, -1.56 + i * 1.04);
      batt.castShadow = true;
      group.add(batt);
    }
  }

  // Layer 2: Ossature bois Douglas porteuse (real framed vertical studs + top/bottom plates)
  {
    const mat = trackMat(timberStructuralMat.clone());
    const { group } = makeLayerHandle('ossature', wallBaseX + 0.11, 2.6, mat);
    const studGeo = trackGeo(new THREE.BoxGeometry(0.15, wallH - 0.16, 0.09));
    for (let i = 0; i < 5; i++) {
      const stud = new THREE.Mesh(studGeo, mat);
      stud.position.set(0, wallCenterY, -2.08 + i * 1.04);
      stud.castShadow = true;
      group.add(stud);
    }
    const plateGeo = trackGeo(new THREE.BoxGeometry(0.15, 0.1, wallD));
    const bottomPlate = new THREE.Mesh(plateGeo, mat);
    bottomPlate.position.set(0, 0.3, 0);
    const topPlate = new THREE.Mesh(plateGeo, mat);
    topPlate.position.set(0, wallCenterY + wallH / 2 - 0.05, 0);
    const midNogging = new THREE.Mesh(plateGeo, mat);
    midNogging.position.set(0, wallCenterY, 0);
    group.add(bottomPlate, topPlate, midNogging);
  }

  // Layer 1 (Outermost): Bardage Douglas & lame d'air ventilée
  {
    const mat = trackMat(claddingMat.clone());
    const { group } = makeLayerHandle('bardage-exterieur', wallBaseX + 0.26, 3.4, mat);
    const claddingPanel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, wallH + 0.18, wallD + 0.12)),
      mat,
    );
    claddingPanel.position.set(0, wallCenterY + 0.05, 0);
    claddingPanel.castShadow = true;
    group.add(claddingPanel);
  }

  // =========================================================================
  // 8. CONSTRUCTION SITE LAYER (Chapter 2: Scaffolding, Materials, Laser, Workers)
  // =========================================================================
  const siteGroup = new THREE.Group();
  root.add(siteGroup);

  const phase2SiteGroup = new THREE.Group();
  siteGroup.add(phase2SiteGroup);

  // Modular Steel Scaffolding along East facade (InstancedMesh poles + timber decks)
  const scafMetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c8694, roughness: 0.42, metalness: 0.72 }),
  );
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 4.4, 8));
  const polePositions: [number, number][] = [
    [4.2, -2.0],
    [4.2, 0.0],
    [4.2, 2.0],
    [5.1, -2.0],
    [5.1, 0.0],
    [5.1, 2.0],
  ];
  const poleInstances = new THREE.InstancedMesh(poleGeo, scafMetalMat, polePositions.length);
  const dummy = new THREE.Object3D();
  polePositions.forEach(([px, pz], idx) => {
    dummy.position.set(px, 2.2, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poleInstances.setMatrixAt(idx, dummy.matrix);
  });
  poleInstances.instanceMatrix.needsUpdate = true;
  poleInstances.computeBoundingSphere();
  phase2SiteGroup.add(poleInstances);

  // Scaffolding timber walk decks (2 levels) + toe boards
  const deckGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.06, 4.1));
  for (const dy of [1.95, 3.65]) {
    const deck = new THREE.Mesh(deckGeo, timberStructuralMat);
    deck.position.set(4.65, dy, 0);
    deck.castShadow = true;
    const guardRail = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 4.1, 6)),
      scafMetalMat,
    );
    guardRail.rotation.x = Math.PI / 2;
    guardRail.position.set(5.1, dy + 0.92, 0);
    phase2SiteGroup.add(deck, guardRail);
  }

  // Material Pallet: Stacked Wood-Fiber Insulation Bales (grounded at y=0)
  const palletGroup = new THREE.Group();
  palletGroup.position.set(3.2, 0.01, 3.45);
  const palletWood = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.2, 0.12, 0.95)),
    timberStructuralMat,
  );
  palletWood.position.y = 0.06;
  const baleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.insulationMap,
      roughness: 0.94,
    }),
  );
  for (let b = 0; b < 3; b++) {
    const bale = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.12, 0.24, 0.88)), baleMat);
    bale.position.set(0, 0.24 + b * 0.25, 0);
    bale.castShadow = true;
    palletGroup.add(bale);
  }
  palletGroup.add(palletWood);
  siteGroup.add(palletGroup);

  // Precision Tripod Laser Level casting a subtle red hairline
  const laserGroup = new THREE.Group();
  laserGroup.position.set(1.6, 0.01, 3.55);
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.018, 1.18, 6));
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(legGeo, darkMetalMat);
    leg.position.set(Math.cos(ang) * 0.22, 0.56, Math.sin(ang) * 0.22);
    leg.rotation.z = Math.cos(ang) * 0.24;
    leg.rotation.x = -Math.sin(ang) * 0.24;
    laserGroup.add(leg);
  }
  const laserHead = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.16)),
    accentVermilionMat,
  );
  laserHead.position.y = 1.18;
  const laserBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.6, 0.012, 0.012)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe0522b,
        transparent: true,
        opacity: 0.65,
      }),
    ),
  );
  laserBeam.position.set(0.2, 1.22, -1.25);
  laserGroup.add(laserHead, laserBeam);
  siteGroup.add(laserGroup);

  // Minimalist architectural scale worker figures (grounded cleanly)
  const workerWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.7 }),
  );
  siteGroup.add(createMaquetteWorker(4.65, 1.98, 0.8, workerWoodMat, accentVermilionMat, geometries));
  siteGroup.add(createMaquetteWorker(1.9, 0.01, 3.1, workerWoodMat, accentVermilionMat, geometries));
  siteGroup.add(createMaquetteWorker(-1.2, 0.24, 0.6, workerWoodMat, accentVermilionMat, geometries));

  // =========================================================================
  // 9. INTELLIGENCE INVESTIGATION LAYER (Chapter 5 & 6)
  // =========================================================================
  const intelligenceGroup = new THREE.Group();
  root.add(intelligenceGroup);

  // Highlighted zone box around North-East Roof/Facade Junction (where vapor-barrier is missing)
  const junctionBoxGeo = trackGeo(new THREE.BoxGeometry(1.25, 1.15, 2.2));
  const junctionEdges = trackGeo(new THREE.EdgesGeometry(junctionBoxGeo));
  const junctionWire = new THREE.LineSegments(
    junctionEdges,
    trackMat(new THREE.LineBasicMaterial({ color: 0xe0653b })),
  );
  junctionWire.position.set(3.05, 4.15, -0.45);
  intelligenceGroup.add(junctionWire);

  const junctionFill = new THREE.Mesh(
    junctionBoxGeo,
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe0653b,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
    ),
  );
  junctionFill.position.copy(junctionWire.position);
  intelligenceGroup.add(junctionFill);

  // Analytical relation arcs linking the problem junction to MEP & RDC Atelier (Option B)
  const arcToMep = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.9, 4.15, -0.5),
    new THREE.Vector3(0.4, 5.1, -1.3),
    new THREE.Vector3(-2.3, 2.05, -1.55),
  ]);
  const arcToMepMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(arcToMep, 36, 0.025, 8, false)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe0653b,
        transparent: true,
        opacity: 0.85,
      }),
    ),
  );
  const arcToRdc = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.9, 3.85, -0.2),
    new THREE.Vector3(1.9, 2.8, 1.1),
    new THREE.Vector3(0.65, 1.1, 0.95),
  ]);
  const arcToRdcMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(arcToRdc, 36, 0.022, 8, false)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x6392c9,
        transparent: true,
        opacity: 0.85,
      }),
    ),
  );
  intelligenceGroup.add(arcToMepMesh, arcToRdcMesh);

  // =========================================================================
  // 10. FUTURE PHYSICAL INTELLIGENCE LAYER (Chapter 7 — Research Horizon)
  // =========================================================================
  const futureGroup = new THREE.Group();
  root.add(futureGroup);

  const datumGrid = new THREE.GridHelper(11.6, 20, 0xe0653b, 0x3b4859);
  datumGrid.position.set(0, 2.88, 0);
  futureGroup.add(datumGrid);

  const sensorCoords: [number, number, number][] = [
    [3.15, 4.15, -0.45], // Roof-wall junction thermal flux
    [3.25, 2.1, 0.8], // Wall cavity hygrometry
    [-2.35, 2.05, -1.55], // VMC airflow
    [-0.65, 2.55, 0.16], // HEA structural strain
    [1.35, 0.36, 0.4], // Slab moisture / underfloor temp
  ];
  const sensorGeo = trackGeo(new THREE.OctahedronGeometry(0.14, 0));
  const sensorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0653b,
      emissive: 0xc84b24,
      emissiveIntensity: 0.6,
      roughness: 0.25,
      metalness: 0.5,
    }),
  );
  const stemMat = trackMat(
    new THREE.LineBasicMaterial({ color: 0x6392c9, transparent: true, opacity: 0.6 }),
  );
  for (const [sx, sy, sz] of sensorCoords) {
    const node = new THREE.Mesh(sensorGeo, sensorMat);
    node.position.set(sx, sy, sz);
    futureGroup.add(node);

    const stemGeo = trackGeo(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(sx, 0.02, sz),
        new THREE.Vector3(sx, sy, sz),
      ]),
    );
    futureGroup.add(new THREE.Line(stemGeo, stemMat));
  }

  // =========================================================================
  // 11. RAYCASTABLE HOTSPOT PROXIES
  // =========================================================================
  const hotspotProxies: THREE.Mesh[] = [];
  const hotspotAnchors = new Map<string, THREE.Vector3>();
  const proxyGeo = trackGeo(new THREE.SphereGeometry(0.45, 10, 10));
  const proxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

  for (const hs of BUILDING_HOTSPOTS) {
    const pos = new THREE.Vector3(...hs.worldPosition);
    hotspotAnchors.set(hs.id, pos);
    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.position.copy(pos);
    proxy.userData.hotspotId = hs.id;
    root.add(proxy);
    hotspotProxies.push(proxy);
  }

  return {
    root,
    cutawayWallGroup,
    cutawayMaterials,
    roofGroup,
    mepGroup,
    siteGroup,
    phase2SiteGroup,
    phase3FinishGroup,
    intelligenceGroup,
    futureGroup,
    explodedLayers,
    hotspotProxies,
    hotspotAnchors,
    plinthMaterial,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
