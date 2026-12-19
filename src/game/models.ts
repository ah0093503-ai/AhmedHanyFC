import * as THREE from 'three';
import { GameTextureSet, JerseyKitOptions } from './textures';
import {
  BallStyle,
  GameMode,
  Language,
  PitchDimensions,
  StadiumTheme,
} from './types';
import { COPY } from './i18n';

export interface PlayerVisual {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  selectionRing: THREE.Mesh;
  aimArrow: THREE.Mesh;
  teammateRing: THREE.Mesh;
  overheadCursor: THREE.Mesh;
  overheadNameSprite: THREE.Sprite;
  nextSwitchCursor: THREE.Mesh;
  powerBarGroup: THREE.Group;
  powerBarFill: THREE.Mesh;
  powerBarMat: THREE.MeshBasicMaterial;
  shadowDisc: THREE.Mesh;
  dispose: () => void;
}

export interface StadiumVisual {
  root: THREE.Group;
  crowdMesh: THREE.InstancedMesh;
  crowdHeadMesh: THREE.InstancedMesh;
  crowdBaseMatrices: THREE.Matrix4[];
  crowdHeadBaseMatrices: THREE.Matrix4[];
  crowdBanners: { mesh: THREE.Mesh; baseY: number; phase: number }[];
  leftNetMesh: THREE.Mesh;
  rightNetMesh: THREE.Mesh;
  cornerFlags: THREE.Mesh[];
  pitchMat: THREE.MeshStandardMaterial;
  beamMat: THREE.MeshBasicMaterial | null;
  lampGlowMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export interface TrophyVisual {
  root: THREE.Group;
  cupGroup: THREE.Group;
  haloMesh: THREE.Mesh;
  dispose: () => void;
}

export interface TrainingPropsVisual {
  root: THREE.Group;
  targetRing: THREE.Mesh;
  targetGlow: THREE.Mesh;
  cones: THREE.Group[];
  dispose: () => void;
}

export interface OpenWorldPortalItem {
  mode: GameMode;
  label: string;
  x: number;
  z: number;
  ringMesh: THREE.Mesh;
  beaconMesh: THREE.Mesh;
  signSprite: THREE.Sprite;
}

export interface OpenWorldHubVisual {
  root: THREE.Group;
  portals: OpenWorldPortalItem[];
  dispose: () => void;
}

export interface BallVisual {
  root: THREE.Group;
  ballMesh: THREE.Mesh;
  shadowDisc: THREE.Mesh;
  setStyle: (style: BallStyle) => void;
  dispose: () => void;
}

export function createBallModel(
  textures: GameTextureSet,
  initialStyle: BallStyle = 'ucl_star',
): BallVisual {
  const root = new THREE.Group();
  const radius = 0.23;

  let currentMap = textures.createBallTexture(initialStyle);
  const ballGeo = new THREE.SphereGeometry(radius, 28, 22);
  const ballMat = new THREE.MeshStandardMaterial({
    map: currentMap,
    roughness: 0.36,
    metalness: 0.08,
  });
  const ballMesh = new THREE.Mesh(ballGeo, ballMat);
  ballMesh.castShadow = true;
  ballMesh.receiveShadow = true;
  root.add(ballMesh);

  const shadowGeo = new THREE.PlaneGeometry(0.68, 0.68);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowTexture,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.position.y = 0.016;

  return {
    root,
    ballMesh,
    shadowDisc,
    setStyle: (style: BallStyle) => {
      const nextMap = textures.createBallTexture(style);
      ballMat.map = nextMap;
      ballMat.roughness = style === 'classic_leather' ? 0.52 : 0.36;
      ballMat.metalness = 0.08;
      ballMat.needsUpdate = true;
      currentMap = nextMap;
      void currentMap;
    },
    dispose: () => {
      ballGeo.dispose();
      ballMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
    },
  };
}

export interface PlayerVisualOptions {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  shortsColor?: string;
  socksColor?: string;
  skinTone: string;
  hairColor: string;
  number: number;
  isCaptain: boolean;
  isGoalkeeper: boolean;
  isReferee?: boolean;
  kitOpts?: JerseyKitOptions;
  textures: GameTextureSet;
}

export function createPlayerModel(opts: PlayerVisualOptions): PlayerVisual {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T) => {
    materials.push(m);
    return m;
  };

  const nKey = opts.name.toLowerCase();
  const isRonaldo = nKey.includes('ronaldo') || nKey.includes('cr7');
  const isMessi = nKey.includes('messi');
  const isSalah = nKey.includes('salah');
  const isHaaland = nKey.includes('haaland');
  const isNeymar = nKey.includes('neymar');
  const isMbappe = nKey.includes('mbapp');
  const isVini = nKey.includes('vinicius') || nKey.includes('vini');
  const isLeao = nKey.includes('leão') || nKey.includes('leao');
  const isBenzema = nKey.includes('benzema');
  const isKane = nKey.includes('kane');
  const isYamal = nKey.includes('yamal');
  const isBellingham = nKey.includes('bellingham');
  const isZizo = nKey.includes('zizo');
  const isHakimi = nKey.includes('hakimi');
  const isDeBruyne = nKey.includes('bruyne');
  const isSaka = nKey.includes('saka');
  const isPalmer = nKey.includes('palmer');
  const isKoulibaly = nKey.includes('koulibaly');

  // Iconic athletic proportions scaled around y=0 so cleats stay grounded
  if (isRonaldo) {
    bodyGroup.scale.set(1.045, 1.05, 1.03);
  } else if (isHaaland || isKoulibaly) {
    bodyGroup.scale.set(1.08, 1.07, 1.06);
  } else if (isKane || isBenzema || isBellingham) {
    bodyGroup.scale.set(1.04, 1.035, 1.02);
  } else if (isMessi) {
    bodyGroup.scale.set(0.985, 0.945, 0.985);
  } else if (isNeymar || isYamal || isSalah) {
    bodyGroup.scale.set(0.975, 0.97, 0.975);
  } else if (isMbappe || isVini || isHakimi || isLeao) {
    bodyGroup.scale.set(1.01, 1.015, 1.01);
  }

  const jerseyTex = opts.textures.createJerseyTexture(
    opts.primaryColor,
    opts.secondaryColor,
    opts.number,
    opts.isCaptain,
    opts.kitOpts,
  );

  const jerseyMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: jerseyTex,
      roughness: 0.68,
      metalness: 0.04,
    }),
  );
  const collarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.isReferee ? '#475569' : opts.secondaryColor,
      roughness: 0.58,
      metalness: 0.06,
    }),
  );
  const shortsMat = trackMat(
    new THREE.MeshStandardMaterial({
      color:
        opts.shortsColor ??
        (opts.isGoalkeeper || opts.isReferee ? '#0f172a' : '#f8fafc'),
      roughness: 0.72,
      metalness: 0.03,
    }),
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.skinTone,
      roughness: 0.52,
      metalness: 0.02,
    }),
  );
  const resolvedHairColor = isHaaland
    ? '#e6cf8b'
    : isDeBruyne
      ? '#c89b63'
      : isPalmer
        ? '#bfa36f'
        : isNeymar
          ? '#4a3728'
          : isRonaldo
            ? '#161311'
            : opts.hairColor;
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: resolvedHairColor,
      roughness: isRonaldo ? 0.48 : 0.86,
      metalness: isRonaldo ? 0.14 : 0.04,
    }),
  );
  const hairHighlightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.68,
      metalness: 0.12,
    }),
  );
  const bootColor = isRonaldo
    ? '#f8fafc'
    : isMessi
      ? '#38bdf8'
      : isNeymar
        ? '#f43f5e'
        : isMbappe
          ? '#fb7185'
          : isSalah
            ? '#10b981'
            : isHaaland
              ? '#f97316'
              : opts.isCaptain
                ? '#f59e0b'
                : opts.isReferee
                  ? '#0f172a'
                  : '#111827';
  const bootAccentColor = isRonaldo
    ? '#facc15'
    : isMessi
      ? '#f8fafc'
      : opts.isCaptain
        ? '#ffffff'
        : opts.secondaryColor;
  const bootMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: bootColor,
      roughness: 0.25,
      metalness: isRonaldo || opts.isCaptain ? 0.42 : 0.32,
    }),
  );
  const bootAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: bootAccentColor,
      roughness: 0.28,
      metalness: 0.3,
    }),
  );
  const sockMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.socksColor ?? opts.primaryColor,
      roughness: 0.72,
      metalness: 0.03,
    }),
  );
  const sockBandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.secondaryColor,
      roughness: 0.58,
      metalness: 0.06,
    }),
  );
  const tapeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.75,
      metalness: 0.02,
    }),
  );
  const gloveMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.isGoalkeeper ? '#bef264' : opts.skinTone,
      roughness: opts.isGoalkeeper ? 0.36 : 0.52,
      metalness: 0.04,
    }),
  );
  const scleraMat = trackMat(
    new THREE.MeshBasicMaterial({ color: '#f8fafc' }),
  );
  const irisMat = trackMat(
    new THREE.MeshBasicMaterial({ color: '#171717' }),
  );
  const mouthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#8c4b47',
      roughness: 0.65,
      metalness: 0.02,
    }),
  );
  const stubbleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isMessi ? '#5c3c28' : isRonaldo ? '#1a1715' : resolvedHairColor,
      roughness: 0.9,
      metalness: 0.02,
      transparent: true,
      opacity: isSalah || isBenzema ? 0.85 : isMessi ? 0.76 : 0.45,
    }),
  );

  // 1. Sculpted Athletic V-Taper Torso (LatheGeometry) + Collar + Shoulder Deltoids
  const torsoProfile = [
    new THREE.Vector2(0.01, 0.99),
    new THREE.Vector2(0.172, 0.99),
    new THREE.Vector2(0.166, 1.1),
    new THREE.Vector2(0.188, 1.22),
    new THREE.Vector2(0.222, 1.35),
    new THREE.Vector2(0.214, 1.45),
    new THREE.Vector2(0.115, 1.5),
    new THREE.Vector2(0.01, 1.505),
  ];
  const torsoGeo = trackGeo(new THREE.LatheGeometry(torsoProfile, 24));
  torsoGeo.computeBoundingSphere();
  const torso = new THREE.Mesh(torsoGeo, jerseyMat);
  torso.scale.set(isRonaldo ? 1.19 : 1.12, 1, isRonaldo ? 0.75 : 0.72);
  torso.rotation.y = Math.PI;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  const collarGeo = trackGeo(new THREE.TorusGeometry(0.084, 0.018, 8, 20));
  collarGeo.rotateX(Math.PI / 2 + 0.14);
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.set(0, 1.495, 0.01);
  bodyGroup.add(collar);

  const deltoidGeo = trackGeo(new THREE.SphereGeometry(0.082, 10, 8));
  [-0.225, 0.225].forEach((sx) => {
    const deltoid = new THREE.Mesh(deltoidGeo, jerseyMat);
    deltoid.position.set(isRonaldo ? sx * 1.05 : sx, 1.415, 0);
    deltoid.scale.set(isRonaldo ? 1.12 : 1.05, 0.95, 0.92);
    bodyGroup.add(deltoid);
  });

  // 2. Fitted Pelvis / Waistband + Neck
  const pelvisProfile = [
    new THREE.Vector2(0.01, 0.88),
    new THREE.Vector2(0.184, 0.89),
    new THREE.Vector2(0.182, 1.0),
    new THREE.Vector2(0.168, 1.02),
    new THREE.Vector2(0.01, 1.02),
  ];
  const pelvisGeo = trackGeo(new THREE.LatheGeometry(pelvisProfile, 20));
  pelvisGeo.computeBoundingSphere();
  const pelvis = new THREE.Mesh(pelvisGeo, shortsMat);
  pelvis.scale.set(1.08, 1, 0.76);
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  bodyGroup.add(pelvis);

  const neckGeo = trackGeo(
    new THREE.CylinderGeometry(isRonaldo ? 0.059 : 0.055, isRonaldo ? 0.072 : 0.068, 0.125, 10),
  );
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.set(0, 1.535, 0.005);
  bodyGroup.add(neck);

  // 3. Pro-Proportioned Athletic Head, Jawline, Realistic Facial Features & Sculpted Star Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.695, 0.01);
  bodyGroup.add(headGroup);

  const craniumGeo = trackGeo(new THREE.SphereGeometry(0.114, 22, 18));
  const cranium = new THREE.Mesh(craniumGeo, skinMat);
  cranium.scale.set(isRonaldo ? 0.86 : 0.89, isRonaldo ? 1.16 : 1.13, 0.98);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const jawGeo = trackGeo(new THREE.SphereGeometry(0.082, 16, 12));
  const jaw = new THREE.Mesh(jawGeo, skinMat);
  jaw.position.set(0, -0.056, isRonaldo ? 0.024 : 0.018);
  jaw.scale.set(isRonaldo ? 0.79 : 0.83, isRonaldo ? 1.0 : 0.95, 0.95);
  headGroup.add(jaw);

  // Star-specific beards (Cristiano stays iconic clean-shaven sculpted jaw!)
  const hasFullBeard = isSalah || isBenzema || isMessi || isKoulibaly;
  const hasLightStubble =
    !isRonaldo &&
    !isHaaland &&
    !isMbappe &&
    !isYamal &&
    !isVini &&
    !isPalmer &&
    (opts.isCaptain || isNeymar || isKane || isZizo || isHakimi || opts.number === 9);
  if (hasFullBeard || hasLightStubble) {
    const beardGeo = trackGeo(
      new THREE.SphereGeometry(
        hasFullBeard ? 0.085 : 0.083,
        14,
        10,
        0,
        Math.PI * 2,
        Math.PI * (hasFullBeard ? 0.48 : 0.56),
        Math.PI * (hasFullBeard ? 0.52 : 0.44),
      ),
    );
    const beard = new THREE.Mesh(beardGeo, stubbleMat);
    beard.position.set(0, -0.056, 0.022);
    beard.scale.set(hasFullBeard ? 0.88 : 0.84, hasFullBeard ? 1.02 : 0.96, 0.98);
    headGroup.add(beard);
  }

  // Sculpted nose bridge + tip
  const noseBridgeGeo = trackGeo(
    new THREE.CylinderGeometry(0.008, isRonaldo ? 0.012 : 0.013, isRonaldo ? 0.048 : 0.042, 8),
  );
  const nose = new THREE.Mesh(noseBridgeGeo, skinMat);
  nose.position.set(0, -0.008, isRonaldo ? 0.111 : 0.106);
  nose.rotation.x = -0.22;
  headGroup.add(nose);

  // Subtle realistic mouth
  const mouthGeo = trackGeo(new THREE.CapsuleGeometry(0.0045, 0.024, 4, 6));
  mouthGeo.rotateZ(Math.PI / 2);
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  mouth.position.set(0, -0.052, 0.095);
  headGroup.add(mouth);

  const earGeo = trackGeo(new THREE.SphereGeometry(0.021, 8, 8));
  [-0.101, 0.101].forEach((ex) => {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(ex, -0.005, 0);
    ear.scale.set(0.5, 1.15, 0.85);
    headGroup.add(ear);
  });

  // Layered realistic eyes (white sclera + dark iris) + star-shaped eyebrows
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.0145, 10, 8));
  const irisGeo = trackGeo(new THREE.SphereGeometry(0.0085, 8, 8));
  const browGeo = trackGeo(
    new THREE.CapsuleGeometry(isRonaldo ? 0.0052 : 0.0042, 0.026, 3, 6),
  );
  browGeo.rotateZ(Math.PI / 2);

  [-0.036, 0.036].forEach((ex, idx) => {
    const sclera = new THREE.Mesh(scleraGeo, scleraMat);
    sclera.position.set(ex, 0.015, 0.094);
    sclera.scale.set(1.15, 0.72, 0.55);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(irisGeo, irisMat);
    iris.position.set(ex, 0.015, 0.101);
    iris.scale.set(0.95, 0.95, 0.6);
    headGroup.add(iris);

    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(ex, 0.035, 0.098);
    brow.rotation.z =
      isRonaldo
        ? idx === 0
          ? -0.11
          : 0.11
        : idx === 0
          ? 0.08
          : -0.08;
    headGroup.add(brow);
  });

  // Sculpted Pro Footballer Hair per real player likeness
  if (isSalah) {
    // Voluminous curly afro-crown for Mohamed Salah
    const curlCoreGeo = trackGeo(new THREE.SphereGeometry(0.126, 16, 12));
    const curlCore = new THREE.Mesh(curlCoreGeo, hairMat);
    curlCore.position.set(0, 0.056, -0.018);
    curlCore.scale.set(1.06, 0.88, 1.08);
    headGroup.add(curlCore);
    const curlPuffGeo = trackGeo(new THREE.SphereGeometry(0.048, 8, 8));
    [
      [-0.075, 0.09, 0.03],
      [0.075, 0.09, 0.03],
      [0, 0.125, 0.01],
      [-0.04, 0.11, -0.065],
      [0.04, 0.11, -0.065],
      [0, 0.108, 0.062],
    ].forEach(([cx, cy, cz]) => {
      const puff = new THREE.Mesh(curlPuffGeo, hairMat);
      puff.position.set(cx, cy, cz);
      headGroup.add(puff);
    });
  } else if (isHaaland) {
    // Blonde swept-back hair + iconic topknot bun for Erling Haaland
    const hairCapGeo = trackGeo(
      new THREE.SphereGeometry(0.118, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    );
    const hair = new THREE.Mesh(hairCapGeo, hairMat);
    hair.position.set(0, 0.02, -0.015);
    hair.scale.set(0.92, 1.08, 1.05);
    hair.rotation.x = -0.32;
    headGroup.add(hair);
    const bunGeo = trackGeo(new THREE.SphereGeometry(0.042, 10, 8));
    const bun = new THREE.Mesh(bunGeo, hairMat);
    bun.position.set(0, 0.035, -0.135);
    bun.scale.set(0.85, 0.85, 1.25);
    headGroup.add(bun);
  } else if (isLeao || isYamal) {
    // Textured braids / curly top fade
    const capGeo = trackGeo(
      new THREE.SphereGeometry(0.117, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    );
    const cap = new THREE.Mesh(capGeo, hairMat);
    cap.position.set(0, 0.028, -0.008);
    cap.scale.set(0.94, 1.05, 1.02);
    headGroup.add(cap);
    const lockGeo = trackGeo(new THREE.CapsuleGeometry(0.014, 0.068, 4, 6));
    [-0.06, -0.025, 0.025, 0.06].forEach((lx) => {
      const lock = new THREE.Mesh(lockGeo, hairMat);
      lock.position.set(lx, isLeao ? 0.01 : 0.088, isLeao ? -0.11 : 0.045);
      lock.rotation.x = isLeao ? 0.25 : 0.9;
      headGroup.add(lock);
    });
  } else if (isRonaldo) {
    // Iconic CR7: sharp fade sides + glossy swept-up pompadour wave!
    const cr7CapGeo = trackGeo(
      new THREE.SphereGeometry(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.44),
    );
    const cr7Cap = new THREE.Mesh(cr7CapGeo, hairMat);
    cr7Cap.position.set(0, 0.025, -0.01);
    cr7Cap.scale.set(0.87, 1.08, 1.0);
    cr7Cap.rotation.x = -0.18;
    headGroup.add(cr7Cap);

    const cr7PompadourGeo = trackGeo(new THREE.CapsuleGeometry(0.036, 0.088, 6, 12));
    cr7PompadourGeo.rotateX(Math.PI / 2 - 0.22);
    const cr7Pompadour = new THREE.Mesh(cr7PompadourGeo, hairMat);
    cr7Pompadour.position.set(0, 0.114, 0.032);
    cr7Pompadour.scale.set(1.22, 0.88, 1.15);
    headGroup.add(cr7Pompadour);

    const cr7CrestGeo = trackGeo(new THREE.SphereGeometry(0.052, 12, 10));
    const cr7Crest = new THREE.Mesh(cr7CrestGeo, hairMat);
    cr7Crest.position.set(0.01, 0.125, 0.055);
    cr7Crest.scale.set(1.05, 0.62, 1.18);
    headGroup.add(cr7Crest);
  } else if (isMbappe || isKoulibaly || isBenzema || isSaka) {
    // Ultra-clean tight pro buzz fade
    const buzzGeo = trackGeo(
      new THREE.SphereGeometry(0.114, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    );
    const buzz = new THREE.Mesh(buzzGeo, hairMat);
    buzz.position.set(0, 0.02, -0.008);
    buzz.scale.set(0.9, 1.1, 0.99);
    buzz.rotation.x = -0.18;
    headGroup.add(buzz);
  } else if (isNeymar) {
    // Neymar styled highlighted quiff
    const nCapGeo = trackGeo(
      new THREE.SphereGeometry(0.114, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
    );
    const nCap = new THREE.Mesh(nCapGeo, hairMat);
    nCap.position.set(0, 0.02, -0.01);
    nCap.scale.set(0.9, 1.07, 1.0);
    headGroup.add(nCap);
    const quiffGeo = trackGeo(new THREE.SphereGeometry(0.06, 12, 10));
    const quiff = new THREE.Mesh(quiffGeo, hairHighlightMat);
    quiff.position.set(0.012, 0.116, 0.042);
    quiff.scale.set(1.12, 0.72, 1.15);
    headGroup.add(quiff);
  } else {
    // Classic clean fade + textured top volume for Messi, Ahmed Hany, Bellingham, Zaki, Ibrahim & friends
    const hairCapGeo = trackGeo(
      new THREE.SphereGeometry(0.119, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    );
    const hair = new THREE.Mesh(hairCapGeo, hairMat);
    hair.position.set(0, 0.016, -0.012);
    hair.scale.set(0.91, 1.09, 1.02);
    hair.rotation.x = -0.24;
    headGroup.add(hair);

    const hairFrontGeo = trackGeo(
      new THREE.CapsuleGeometry(opts.isCaptain || isMessi || isPalmer ? 0.036 : 0.03, 0.072, 5, 10),
    );
    hairFrontGeo.rotateZ(Math.PI / 2);
    const hairFront = new THREE.Mesh(hairFrontGeo, hairMat);
    hairFront.position.set(isMessi ? 0.01 : 0, 0.094, 0.044);
    hairFront.scale.set(1.0, 0.92, 1.1);
    headGroup.add(hairFront);

    if (opts.isCaptain || isMessi || isBellingham || isZizo) {
      const hairTopWaveGeo = trackGeo(new THREE.SphereGeometry(0.068, 12, 10));
      const hairTopWave = new THREE.Mesh(hairTopWaveGeo, hairMat);
      hairTopWave.position.set(0, 0.105, 0.02);
      hairTopWave.scale.set(1.18, 0.55, 1.15);
      headGroup.add(hairTopWave);
    }
  }

  // 4 & 5. 2-Segment Articulated Athletic Legs (Thigh/Shorts -> Knee Pivot -> Calf/Sock -> Extruded Cleat)
  const cleatShape = new THREE.Shape();
  cleatShape.moveTo(-0.064, 0);
  cleatShape.lineTo(0.16, 0);
  cleatShape.quadraticCurveTo(0.175, 0.025, 0.145, 0.045);
  cleatShape.lineTo(0.055, 0.078);
  cleatShape.lineTo(-0.048, 0.088);
  cleatShape.quadraticCurveTo(-0.072, 0.055, -0.064, 0);
  const cleatGeo = trackGeo(
    new THREE.ExtrudeGeometry(cleatShape, {
      depth: 0.078,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2,
    }),
  );
  // Rotate so shape X maps to +Z (forward) and extrusion depth centers on X
  cleatGeo.rotateY(-Math.PI / 2);
  cleatGeo.translate(0.039, -0.482, 0);
  cleatGeo.computeBoundingSphere();

  const shortsLegProfile = [
    new THREE.Vector2(0.088, -0.23),
    new THREE.Vector2(0.095, -0.14),
    new THREE.Vector2(0.104, 0.01),
    new THREE.Vector2(0.01, 0.02),
  ];
  const shortsLegGeo = trackGeo(new THREE.LatheGeometry(shortsLegProfile, 16));
  shortsLegGeo.computeBoundingSphere();

  const thighSkinGeo = trackGeo(
    new THREE.CylinderGeometry(0.076, 0.06, 0.26, 12),
  );
  const kneeCapGeo = trackGeo(new THREE.SphereGeometry(0.058, 10, 10));

  const calfProfile = [
    new THREE.Vector2(0.042, -0.415),
    new THREE.Vector2(0.04, -0.365),
    new THREE.Vector2(0.054, -0.26),
    new THREE.Vector2(0.07, -0.14),
    new THREE.Vector2(0.062, -0.04),
    new THREE.Vector2(0.057, 0.01),
  ];
  const calfGeo = trackGeo(new THREE.LatheGeometry(calfProfile, 16));
  calfGeo.computeBoundingSphere();
  const sockBandGeo = trackGeo(
    new THREE.CylinderGeometry(0.064, 0.062, 0.045, 14),
  );
  const soleStripeGeo = trackGeo(new THREE.BoxGeometry(0.104, 0.018, 0.18));

  const buildLeg = (side: -1 | 1) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.112, 0.935, 0);

    const shortsLeg = new THREE.Mesh(shortsLegGeo, shortsMat);
    shortsLeg.castShadow = true;
    shortsLeg.frustumCulled = false;
    legGroup.add(shortsLeg);

    const thighSkin = new THREE.Mesh(thighSkinGeo, skinMat);
    thighSkin.position.y = -0.27;
    thighSkin.frustumCulled = false;
    legGroup.add(thighSkin);

    const kneeGroup = new THREE.Group();
    kneeGroup.position.y = -0.4;
    legGroup.add(kneeGroup);

    const kneeCap = new THREE.Mesh(kneeCapGeo, skinMat);
    kneeCap.frustumCulled = false;
    kneeGroup.add(kneeCap);

    const calf = new THREE.Mesh(calfGeo, sockMat);
    calf.castShadow = true;
    calf.frustumCulled = false;
    kneeGroup.add(calf);

    const sockBand = new THREE.Mesh(sockBandGeo, sockBandMat);
    sockBand.position.y = -0.042;
    sockBand.frustumCulled = false;
    kneeGroup.add(sockBand);

    const boot = new THREE.Mesh(cleatGeo, bootMat);
    boot.frustumCulled = false;
    kneeGroup.add(boot);

    const bootAccent = new THREE.Mesh(soleStripeGeo, bootAccentMat);
    bootAccent.position.set(0, -0.474, 0.045);
    bootAccent.frustumCulled = false;
    kneeGroup.add(bootAccent);

    bodyGroup.add(legGroup);
    return { legGroup, kneeGroup };
  };

  const leftLegBuilt = buildLeg(-1);
  const rightLegBuilt = buildLeg(1);
  const leftLeg = leftLegBuilt.legGroup;
  const rightLeg = rightLegBuilt.legGroup;
  const leftKnee = leftLegBuilt.kneeGroup;
  const rightKnee = rightLegBuilt.kneeGroup;

  // 6 & 7. 2-Segment Articulated Athletic Arms (Upper Arm -> Elbow Pivot -> Forearm -> Wrist Tape -> Hand / GK Glove)
  const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.06, 0.18, 10));
  const bicepGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.044, 0.13, 10));
  const elbowSphereGeo = trackGeo(new THREE.SphereGeometry(0.043, 8, 6));
  const forearmGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.031, 0.22, 10));
  const wristTapeGeo = trackGeo(
    new THREE.CylinderGeometry(0.035, 0.034, 0.04, 8),
  );
  const handGeo = trackGeo(
    opts.isGoalkeeper
      ? new THREE.BoxGeometry(0.062, 0.095, 0.078)
      : new THREE.SphereGeometry(0.039, 10, 8),
  );
  const thumbGeo = trackGeo(new THREE.CapsuleGeometry(0.012, 0.028, 4, 6));
  const armbandGeo = trackGeo(
    new THREE.CylinderGeometry(0.056, 0.054, 0.055, 10),
  );
  const armbandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      roughness: 0.28,
      metalness: 0.6,
    }),
  );

  const buildArm = (side: -1 | 1) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.25, 1.415, 0);
    armGroup.rotation.z = side * 0.14;

    const sleeve = new THREE.Mesh(sleeveGeo, jerseyMat);
    sleeve.position.y = -0.075;
    armGroup.add(sleeve);

    const bicep = new THREE.Mesh(bicepGeo, skinMat);
    bicep.position.y = -0.195;
    armGroup.add(bicep);

    if (opts.isCaptain && side === -1) {
      const band = new THREE.Mesh(armbandGeo, armbandMat);
      band.position.y = -0.195;
      armGroup.add(band);
    }

    const elbowGroup = new THREE.Group();
    elbowGroup.position.y = -0.26;
    armGroup.add(elbowGroup);

    const elbowCap = new THREE.Mesh(elbowSphereGeo, skinMat);
    elbowGroup.add(elbowCap);

    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.position.y = -0.11;
    forearm.castShadow = true;
    elbowGroup.add(forearm);

    const tape = new THREE.Mesh(wristTapeGeo, tapeMat);
    tape.position.y = -0.21;
    elbowGroup.add(tape);

    const hand = new THREE.Mesh(handGeo, gloveMat);
    hand.position.set(0, -0.25, 0.012);
    if (!opts.isGoalkeeper) {
      hand.scale.set(0.8, 1.15, 1.08);
    }
    elbowGroup.add(hand);

    if (opts.isGoalkeeper) {
      const thumb = new THREE.Mesh(thumbGeo, gloveMat);
      thumb.position.set(-side * 0.032, -0.235, 0.045);
      thumb.rotation.x = 0.5;
      elbowGroup.add(thumb);
    }

    bodyGroup.add(armGroup);
    return { armGroup, elbowGroup };
  };

  const leftArmBuilt = buildArm(-1);
  const rightArmBuilt = buildArm(1);
  const leftArm = leftArmBuilt.armGroup;
  const rightArm = rightArmBuilt.armGroup;
  const leftElbow = leftArmBuilt.elbowGroup;
  const rightElbow = rightArmBuilt.elbowGroup;

  // 8. Ground Contact Shadow Disc
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(1.15, 1.15));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: opts.textures.contactShadowTexture,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
  );
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.position.y = 0.022;
  shadowDisc.renderOrder = 2;
  root.add(shadowDisc);

  // 9. Active Player Selection Ring + Teammate Support Ring + Aim Arrow
  const ringGeo = trackGeo(new THREE.RingGeometry(0.46, 0.62, 36));
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: opts.isCaptain ? '#facc15' : '#38bdf8',
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  const selectionRing = new THREE.Mesh(ringGeo, ringMat);
  selectionRing.position.y = 0.052;
  selectionRing.renderOrder = 4;
  selectionRing.visible = false;
  root.add(selectionRing);

  const mateRingGeo = trackGeo(new THREE.RingGeometry(0.4, 0.49, 28));
  mateRingGeo.rotateX(-Math.PI / 2);
  const mateRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#10b981',
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const teammateRing = new THREE.Mesh(mateRingGeo, mateRingMat);
  teammateRing.position.y = 0.042;
  teammateRing.renderOrder = 3;
  teammateRing.visible = false;
  root.add(teammateRing);

  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, 0.34);
  arrowShape.lineTo(0.18, 0);
  arrowShape.lineTo(-0.18, 0);
  arrowShape.closePath();
  const arrowGeo = trackGeo(new THREE.ShapeGeometry(arrowShape));
  arrowGeo.rotateX(Math.PI / 2);
  const arrowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#facc15',
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  const aimArrow = new THREE.Mesh(arrowGeo, arrowMat);
  aimArrow.position.set(0, 0.056, 0.66);
  aimArrow.renderOrder = 5;
  aimArrow.visible = false;
  root.add(aimArrow);

  // 10. PES/Mobile Soccer 2027 Overhead Nameplate + Lime-Green Inverted Triangle Cursor
  const cursorGeo = trackGeo(new THREE.ConeGeometry(0.15, 0.22, 3));
  cursorGeo.rotateX(Math.PI);
  const cursorMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#a3e635',
      transparent: true,
      opacity: 0.96,
    }),
  );
  const overheadCursor = new THREE.Mesh(cursorGeo, cursorMat);
  overheadCursor.position.set(0, 2.12, 0);
  overheadCursor.visible = false;
  root.add(overheadCursor);

  const nameTex = opts.textures.createNameplateTexture(opts.name);
  const nameSpriteMat = trackMat(
    new THREE.SpriteMaterial({
      map: nameTex,
      transparent: true,
      depthTest: false,
    }),
  );
  const overheadNameSprite = new THREE.Sprite(nameSpriteMat);
  overheadNameSprite.scale.set(2.3, 0.56, 1);
  overheadNameSprite.position.set(0, 2.54, 0);
  overheadNameSprite.visible = false;
  root.add(overheadNameSprite);

  const nextCursorGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.16, 3));
  nextCursorGeo.rotateX(Math.PI);
  const nextCursorMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#cbd5e1',
      wireframe: true,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const nextSwitchCursor = new THREE.Mesh(nextCursorGeo, nextCursorMat);
  nextSwitchCursor.position.set(0, 2.08, 0);
  nextSwitchCursor.visible = false;
  root.add(nextSwitchCursor);

  // 11. PES Floating On-Pitch Power Gauge
  const powerBarGroup = new THREE.Group();
  powerBarGroup.position.set(0, 0.068, -0.78);
  powerBarGroup.renderOrder = 6;
  powerBarGroup.visible = false;

  const pbBgGeo = trackGeo(new THREE.PlaneGeometry(1.12, 0.18));
  pbBgGeo.rotateX(-Math.PI / 2);
  const pbBgMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#090f17',
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const pbBg = new THREE.Mesh(pbBgGeo, pbBgMat);
  powerBarGroup.add(pbBg);

  const pbFillGeo = trackGeo(new THREE.PlaneGeometry(1.04, 0.11));
  pbFillGeo.rotateX(-Math.PI / 2);
  pbFillGeo.translate(0.52, 0, 0);
  const powerBarMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#22c55e',
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const powerBarFill = new THREE.Mesh(pbFillGeo, powerBarMat);
  powerBarFill.position.set(-0.52, 0.004, 0);
  powerBarGroup.add(powerBarFill);
  root.add(powerBarGroup);

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    selectionRing,
    aimArrow,
    teammateRing,
    overheadCursor,
    overheadNameSprite,
    nextSwitchCursor,
    powerBarGroup,
    powerBarFill,
    powerBarMat,
    shadowDisc,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      nameTex.dispose();
    },
  };
}

function createStreetArena(
  theme: StadiumTheme,
  dims: PitchDimensions,
  textures: GameTextureSet,
): StadiumVisual {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T) => {
    materials.push(m);
    return m;
  };

  // 1. Sky Dome
  const skyTex = textures.createSkyTexture(theme);
  const skyGeo = trackGeo(new THREE.SphereGeometry(145, 24, 16));
  const skyMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
    }),
  );
  root.add(new THREE.Mesh(skyGeo, skyMat));

  // 2. Vast Outer Street Asphalt Floor fading cleanly into fog
  const outerGroundGeo = trackGeo(new THREE.PlaneGeometry(260, 260));
  outerGroundGeo.rotateX(-Math.PI / 2);
  const outerGroundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: theme === 'daylight_classic' ? '#2c333d' : '#161c24',
      roughness: 0.94,
      metalness: 0.04,
    }),
  );
  const outerGround = new THREE.Mesh(outerGroundGeo, outerGroundMat);
  outerGround.position.y = -0.14;
  outerGround.receiveShadow = true;
  root.add(outerGround);

  // 3. Main Street Asphalt Court with Painted Shared-Goal Box at +hl
  const streetTex = textures.createStreetAsphaltTexture(dims, theme);
  const pitchGeo = trackGeo(
    new THREE.PlaneGeometry(dims.halfLength * 2 + 1.4, dims.halfWidth * 2 + 1.4),
  );
  pitchGeo.rotateX(-Math.PI / 2);
  const pitchMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: streetTex,
      normalMap: textures.pitchNormalMap,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughness: 0.86,
      metalness: 0.04,
    }),
  );
  const pitchMesh = new THREE.Mesh(pitchGeo, pitchMat);
  pitchMesh.position.y = 0;
  pitchMesh.receiveShadow = true;
  root.add(pitchMesh);

  // 4. Concrete Sidewalks & Alternating Yellow/Black Street Curbs
  const sidewalkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: theme === 'daylight_classic' ? '#94a3b8' : '#475569',
      roughness: 0.9,
      metalness: 0.04,
    }),
  );
  const curbYellowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.65,
      metalness: 0.05,
    }),
  );
  const curbDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.72,
      metalness: 0.05,
    }),
  );

  const sideWalkLen = dims.halfLength * 2 + 18;
  const sideWalkGeo = trackGeo(new THREE.BoxGeometry(sideWalkLen, 0.24, 5.2));
  [-1, 1].forEach((zDir) => {
    const sw = new THREE.Mesh(sideWalkGeo, sidewalkMat);
    sw.position.set(0, 0.12, zDir * (dims.halfWidth + 3.0));
    sw.receiveShadow = true;
    root.add(sw);
  });

  // Painted curb blocks along street court sidelines
  const curbBlockGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.22, 0.34));
  const curbCount = Math.floor((dims.halfLength * 2 + 2) / 2.2);
  for (let i = 0; i < curbCount; i++) {
    const cx = -dims.halfLength - 0.5 + i * 2.2;
    const mat = i % 2 === 0 ? curbYellowMat : curbDarkMat;
    [-1, 1].forEach((zDir) => {
      const curb = new THREE.Mesh(curbBlockGeo, mat);
      curb.position.set(cx, 0.11, zDir * (dims.halfWidth + 0.38));
      curb.receiveShadow = true;
      root.add(curb);
    });
  }

  // Low rebound wall / street barrier behind -hl (NO second goal!)
  const wallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.8,
      metalness: 0.15,
    }),
  );
  const backWallGeo = trackGeo(
    new THREE.BoxGeometry(0.45, 1.05, dims.halfWidth * 2 + 1.6),
  );
  const backWall = new THREE.Mesh(backWallGeo, wallMat);
  backWall.position.set(-(dims.halfLength + 0.42), 0.525, 0);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);

  // Sidewalk behind +hl goal
  const endWalkGeo = trackGeo(new THREE.BoxGeometry(5.8, 0.24, dims.halfWidth * 2 + 10));
  const endWalk = new THREE.Mesh(endWalkGeo, sidewalkMat);
  endWalk.position.set(dims.halfLength + 4.4, 0.12, 0);
  endWalk.receiveShadow = true;
  root.add(endWalk);

  // 5. ONLY ONE Shared Goal at +hl
  const postMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.22,
      metalness: 0.8,
    }),
  );
  const netMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      wireframe: true,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
    }),
  );

  const goalGroup = new THREE.Group();
  const gx = dims.halfLength;
  const hw = dims.goalHalfWidth;
  const gh = dims.goalHeight;
  const gd = dims.goalDepth;
  const postR = 0.088;

  const vPostGeo = trackGeo(new THREE.CylinderGeometry(postR, postR, gh, 14));
  const leftPost = new THREE.Mesh(vPostGeo, postMat);
  leftPost.position.set(gx, gh / 2, -hw);
  leftPost.castShadow = true;
  goalGroup.add(leftPost);

  const rightPost = new THREE.Mesh(vPostGeo, postMat);
  rightPost.position.set(gx, gh / 2, hw);
  rightPost.castShadow = true;
  goalGroup.add(rightPost);

  const crossbarGeo = trackGeo(
    new THREE.CylinderGeometry(postR, postR, hw * 2 + postR * 2, 14),
  );
  crossbarGeo.rotateX(Math.PI / 2);
  const crossbar = new THREE.Mesh(crossbarGeo, postMat);
  crossbar.position.set(gx, gh, 0);
  crossbar.castShadow = true;
  goalGroup.add(crossbar);

  const backX = gx + gd;
  const backPostGeo = trackGeo(
    new THREE.CylinderGeometry(postR * 0.65, postR * 0.65, gh, 10),
  );
  [-hw, hw].forEach((pz) => {
    const bp = new THREE.Mesh(backPostGeo, postMat);
    bp.position.set(backX, gh / 2, pz);
    goalGroup.add(bp);

    const topBarGeo = trackGeo(
      new THREE.CylinderGeometry(postR * 0.65, postR * 0.65, gd, 10),
    );
    topBarGeo.rotateZ(Math.PI / 2);
    const tb = new THREE.Mesh(topBarGeo, postMat);
    tb.position.set(gx + gd / 2, gh, pz);
    goalGroup.add(tb);
  });

  const backNetGeo = trackGeo(new THREE.PlaneGeometry(hw * 2, gh, 16, 10));
  backNetGeo.rotateY(Math.PI / 2);
  const rightNetMesh = new THREE.Mesh(backNetGeo, netMat);
  rightNetMesh.position.set(backX, gh / 2, 0);
  goalGroup.add(rightNetMesh);

  const topNetGeo = trackGeo(new THREE.PlaneGeometry(gd, hw * 2, 10, 16));
  topNetGeo.rotateX(Math.PI / 2);
  const topNet = new THREE.Mesh(topNetGeo, netMat);
  topNet.position.set(gx + gd / 2, gh, 0);
  goalGroup.add(topNet);

  const sideNetGeo = trackGeo(new THREE.PlaneGeometry(gd, gh, 10, 10));
  [-hw, hw].forEach((pz) => {
    const sn = new THREE.Mesh(sideNetGeo, netMat);
    sn.position.set(gx + gd / 2, gh / 2, pz);
    goalGroup.add(sn);
  });
  root.add(goalGroup);

  // Dummy unadded leftNetMesh so FootballEngine ripple reference stays safe
  const leftNetMesh = new THREE.Mesh(trackGeo(new THREE.BufferGeometry()), netMat);

  // 6. Neighborhood Apartment Buildings, Balconies & Glowing Windows (Far -Z & behind +hl)
  const buildingPalettes = ['#cbd5e1', '#d6c3a5', '#b89f82', '#94a3b8', '#c7b299'];
  const buildingMats = buildingPalettes.map((hex) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.88,
        metalness: 0.05,
      }),
    ),
  );
  const windowLitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: new THREE.Color('#fbbf24'),
      emissiveIntensity: theme === 'daylight_classic' ? 0.25 : 1.15,
      roughness: 0.3,
    }),
  );
  const windowDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.4,
      metalness: 0.25,
    }),
  );
  const balconyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#475569',
      roughness: 0.72,
      metalness: 0.35,
    }),
  );
  const shopAwningMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#dc2626',
      roughness: 0.65,
    }),
  );

  const crowdPositions: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    sectionBias: number;
  }[] = [];

  const farRowZ = -(dims.halfWidth + 8.6);
  const winGeo = trackGeo(new THREE.BoxGeometry(0.92, 1.1, 0.14));
  const balcGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.22, 0.95));
  const railGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.52, 0.12));

  let bxCursor = -dims.halfLength - 7;
  let bIdx = 0;
  while (bxCursor < dims.halfLength + 9) {
    const bw = 5.4 + (bIdx % 3) * 1.25;
    const bh = 8.5 + (bIdx % 4) * 2.6;
    const bd = 5.6;
    const bCenterX = bxCursor + bw / 2;
    const bMat = buildingMats[bIdx % buildingMats.length];

    const bGeo = trackGeo(new THREE.BoxGeometry(bw, bh, bd));
    const bMesh = new THREE.Mesh(bGeo, bMat);
    bMesh.position.set(bCenterX, bh / 2, farRowZ - bd / 2);
    bMesh.castShadow = true;
    bMesh.receiveShadow = true;
    root.add(bMesh);

    // Street-level shop awning on some buildings
    if (bIdx % 2 === 0) {
      const awnGeo = trackGeo(new THREE.BoxGeometry(bw * 0.84, 0.28, 1.15));
      const awn = new THREE.Mesh(awnGeo, shopAwningMat);
      awn.position.set(bCenterX, 2.75, farRowZ + 0.55);
      awn.rotation.x = 0.22;
      root.add(awn);
    }

    // Windows & balconies with watching neighborhood fans
    const floors = Math.floor((bh - 1.5) / 2.6);
    for (let fl = 1; fl <= floors; fl++) {
      const fy = 1.6 + fl * 2.55;
      const cols = bw > 6.2 ? 3 : 2;
      for (let c = 0; c < cols; c++) {
        const wx = bCenterX + (c - (cols - 1) / 2) * 1.95;
        const lit = (bIdx + fl + c) % 3 !== 0;
        const win = new THREE.Mesh(winGeo, lit ? windowLitMat : windowDarkMat);
        win.position.set(wx, fy, farRowZ + 0.05);
        root.add(win);
      }

      if (fl <= 2) {
        const balcY = fy - 0.85;
        const balc = new THREE.Mesh(balcGeo, balconyMat);
        balc.position.set(bCenterX, balcY, farRowZ + 0.48);
        root.add(balc);

        const rail = new THREE.Mesh(railGeo, curbDarkMat);
        rail.position.set(bCenterX, balcY + 0.36, farRowZ + 0.9);
        root.add(rail);

        [-0.55, 0.55].forEach((ox) => {
          crowdPositions.push({
            x: bCenterX + ox,
            y: balcY + 0.34,
            z: farRowZ + 0.5,
            rotY: 0,
            sectionBias: bIdx % 2,
          });
        });
      }
    }

    bxCursor += bw + 0.45;
    bIdx += 1;
  }

  // Side apartment buildings behind +hl goal
  for (let bi = 0; bi < 3; bi++) {
    const gz = -8.5 + bi * 8.5;
    const bh = 9.5 + (bi % 2) * 3.0;
    const bGeo = trackGeo(new THREE.BoxGeometry(5.8, bh, 7.0));
    const bMesh = new THREE.Mesh(bGeo, buildingMats[(bi + 2) % buildingMats.length]);
    bMesh.position.set(dims.halfLength + 10.2, bh / 2, gz);
    bMesh.castShadow = true;
    root.add(bMesh);

    for (let fl = 1; fl <= 2; fl++) {
      const fy = 1.8 + fl * 2.6;
      const win = new THREE.Mesh(winGeo, windowLitMat);
      win.rotation.y = -Math.PI / 2;
      win.position.set(dims.halfLength + 7.25, fy, gz);
      root.add(win);
    }
  }

  // 7. Street Lamp Posts along Sidewalks
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.4,
      metalness: 0.72,
    }),
  );
  const lampGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: new THREE.Color('#fbbf24'),
      emissiveIntensity: theme === 'daylight_classic' ? 0.45 : 1.9,
      roughness: 0.2,
    }),
  );
  const lampPoleGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 6.2, 8));
  const lampArmGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.12, 1.3));
  const lampBulbGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.16, 0.62));

  [-1, 1].forEach((zDir) => {
    for (let lx = -dims.halfLength + 1.5; lx <= dims.halfLength + 1.5; lx += 8.6) {
      const pole = new THREE.Mesh(lampPoleGeo, steelMat);
      pole.position.set(lx, 3.1, zDir * (dims.halfWidth + 4.4));
      root.add(pole);

      const arm = new THREE.Mesh(lampArmGeo, steelMat);
      arm.position.set(lx, 6.1, zDir * (dims.halfWidth + 3.85));
      root.add(arm);

      const bulb = new THREE.Mesh(lampBulbGeo, lampGlowMat);
      bulb.position.set(lx, 6.0, zDir * (dims.halfWidth + 3.35));
      root.add(bulb);
    }
  });

  // 8. Street Crowd Lining Both Sidewalks & Behind Goal (kept low on +Z near camera!)
  for (let x = -dims.halfLength - 0.5; x <= dims.halfLength + 1.5; x += 0.88) {
    // Far sidewalk (2 rows)
    crowdPositions.push({
      x: x + (Math.random() - 0.5) * 0.2,
      y: 0.46,
      z: -(dims.halfWidth + 1.45) + (Math.random() - 0.5) * 0.22,
      rotY: 0,
      sectionBias: x < 0 ? 0 : 1,
    });
    if (Math.random() > 0.2) {
      crowdPositions.push({
        x: x + (Math.random() - 0.5) * 0.22,
        y: 0.46,
        z: -(dims.halfWidth + 2.45) + (Math.random() - 0.5) * 0.22,
        rotY: 0,
        sectionBias: x < 0 ? 1 : 0,
      });
    }
    // Near sidewalk (single low curb row so camera is completely unobstructed)
    if (Math.random() > 0.25) {
      crowdPositions.push({
        x: x + (Math.random() - 0.5) * 0.22,
        y: 0.46,
        z: dims.halfWidth + 1.75 + (Math.random() - 0.5) * 0.2,
        rotY: Math.PI,
        sectionBias: x < 0 ? 0 : 1,
      });
    }
  }
  // Fans cheering behind the shared goal (+hl)
  for (let z = -dims.halfWidth; z <= dims.halfWidth; z += 0.92) {
    crowdPositions.push({
      x: dims.halfLength + 2.8 + (Math.random() - 0.5) * 0.25,
      y: 0.46,
      z: z + (Math.random() - 0.5) * 0.2,
      rotY: -Math.PI / 2,
      sectionBias: z < 0 ? 0 : 1,
    });
  }
  // Fans cheering behind the -hl barrier
  for (let z = -dims.halfWidth + 0.6; z <= dims.halfWidth - 0.6; z += 1.05) {
    crowdPositions.push({
      x: -(dims.halfLength + 1.45) + (Math.random() - 0.5) * 0.2,
      y: 0.24,
      z: z + (Math.random() - 0.5) * 0.2,
      rotY: Math.PI / 2,
      sectionBias: z < 0 ? 1 : 0,
    });
  }

  const fanTorsoGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.16, 0.44, 6));
  fanTorsoGeo.scale(1.12, 1, 0.68);
  const fanTorsoMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.78,
      metalness: 0.04,
    }),
  );
  const crowdMesh = new THREE.InstancedMesh(
    fanTorsoGeo,
    fanTorsoMat,
    crowdPositions.length,
  );

  const fanHeadGeo = trackGeo(new THREE.SphereGeometry(0.105, 7, 6));
  const fanHeadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.65,
      metalness: 0.02,
    }),
  );
  const crowdHeadMesh = new THREE.InstancedMesh(
    fanHeadGeo,
    fanHeadMat,
    crowdPositions.length,
  );

  const dummy = new THREE.Object3D();
  const streetShirtColors = [
    new THREE.Color('#dc2626'),
    new THREE.Color('#0284c7'),
    new THREE.Color('#f59e0b'),
    new THREE.Color('#10b981'),
    new THREE.Color('#f8fafc'),
    new THREE.Color('#1e293b'),
    new THREE.Color('#ec4899'),
  ];
  const skinTones = [
    new THREE.Color('#e0b088'),
    new THREE.Color('#d49a6f'),
    new THREE.Color('#b87e54'),
    new THREE.Color('#8d5a3b'),
    new THREE.Color('#f1c8a5'),
  ];
  const crowdBaseMatrices: THREE.Matrix4[] = [];
  const crowdHeadBaseMatrices: THREE.Matrix4[] = [];

  crowdPositions.forEach((p, idx) => {
    const s = 0.88 + Math.random() * 0.22;
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rotY + (Math.random() - 0.5) * 0.35, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    crowdMesh.setMatrixAt(idx, dummy.matrix);
    crowdBaseMatrices.push(dummy.matrix.clone());
    crowdMesh.setColorAt(
      idx,
      streetShirtColors[(idx + p.sectionBias) % streetShirtColors.length],
    );

    dummy.position.set(p.x, p.y + 0.31 * s, p.z);
    dummy.scale.set(s, s * 1.08, s);
    dummy.updateMatrix();
    crowdHeadMesh.setMatrixAt(idx, dummy.matrix);
    crowdHeadBaseMatrices.push(dummy.matrix.clone());
    crowdHeadMesh.setColorAt(idx, skinTones[idx % skinTones.length]);
  });
  crowdMesh.instanceMatrix.needsUpdate = true;
  if (crowdMesh.instanceColor) crowdMesh.instanceColor.needsUpdate = true;
  crowdMesh.computeBoundingSphere();
  root.add(crowdMesh);

  crowdHeadMesh.instanceMatrix.needsUpdate = true;
  if (crowdHeadMesh.instanceColor) crowdHeadMesh.instanceColor.needsUpdate = true;
  crowdHeadMesh.computeBoundingSphere();
  root.add(crowdHeadMesh);

  // 9. Street Player Name Banners (Ahmed, Zaki, Ibrahim, El-Sayed, Mano, Youssef, Mazen, Abdelrahman)
  const streetBanners = [
    { label: 'AHMED HANY', bg: '#991b1b', fg: '#ffffff', accent: '#facc15' },
    { label: 'ZAKI', bg: '#0f172a', fg: '#f8fafc', accent: '#38bdf8' },
    { label: 'IBRAHIM', bg: '#065f46', fg: '#ffffff', accent: '#34d399' },
    { label: 'EL-SAYED', bg: '#7c2d12', fg: '#fef3c7', accent: '#fbbf24' },
    { label: 'MANO', bg: '#9a3412', fg: '#ffffff', accent: '#fdba74' },
    { label: 'YOUSSEF', bg: '#1e3a8a', fg: '#ffffff', accent: '#60a5fa' },
    { label: 'MAZEN', bg: '#701a75', fg: '#fdf4ff', accent: '#f472b6' },
    { label: 'ABDELRAHMAN', bg: '#064e3b', fg: '#ecfdf5', accent: '#2dd4bf' },
  ];
  const bannerTextures: THREE.CanvasTexture[] = [];
  const bannerMaterials = streetBanners.map((spec) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = spec.bg;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
      ctx.fillStyle = spec.fg;
      ctx.font = '900 48px "Oswald", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.label, c.width / 2, c.height / 2 + 2, c.width - 56);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    bannerTextures.push(tex);
    return trackMat(
      new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.DoubleSide,
      }),
    );
  });

  const bannerGeo = trackGeo(new THREE.PlaneGeometry(2.6, 0.84));
  const crowdBanners: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];
  for (let i = 0; i < streetBanners.length; i++) {
    const bx = -dims.halfLength + 1.5 + i * ((dims.halfLength * 2 - 2) / 7);
    const by = 1.65 + (i % 2) * 0.35;
    const bz = -(dims.halfWidth + 2.8);
    const mesh = new THREE.Mesh(bannerGeo, bannerMaterials[i]);
    mesh.position.set(bx, by, bz);
    root.add(mesh);
    crowdBanners.push({ mesh, baseY: by, phase: i * 0.9 });
  }

  return {
    root,
    crowdMesh,
    crowdHeadMesh,
    crowdBaseMatrices,
    crowdHeadBaseMatrices,
    crowdBanners,
    leftNetMesh,
    rightNetMesh,
    cornerFlags: [],
    pitchMat,
    beamMat: null,
    lampGlowMat,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      bannerTextures.forEach((t) => t.dispose());
      streetTex.dispose();
      skyTex.dispose();
    },
  };
}

export function createStadium(
  mode: GameMode,
  theme: StadiumTheme,
  dims: PitchDimensions,
  textures: GameTextureSet,
): StadiumVisual {
  if (mode === 'shared_goal') {
    return createStreetArena(theme, dims, textures);
  }
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T) => {
    materials.push(m);
    return m;
  };

  // 1. Procedural Sky Dome
  const skyTex = textures.createSkyTexture(theme);
  const skyGeo = trackGeo(new THREE.SphereGeometry(145, 24, 16));
  const skyMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
    }),
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  root.add(skyDome);

  // 1b. Real Stadium Photo Panoramic Upper Bowl Backdrop
  const panoTex = textures.createStadiumPanoramaTexture(theme);
  const panoRadius = dims.halfLength + 34;
  const panoGeo = trackGeo(
    new THREE.CylinderGeometry(panoRadius, panoRadius, 24, 48, 1, true),
  );
  const panoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: panoTex,
      side: THREE.BackSide,
      fog: true,
    }),
  );
  const panoMesh = new THREE.Mesh(panoGeo, panoMat);
  panoMesh.position.y = 11.5;
  root.add(panoMesh);

  // 2. Vast Outer Ground Apron
  const outerGroundGeo = trackGeo(new THREE.PlaneGeometry(260, 260));
  outerGroundGeo.rotateX(-Math.PI / 2);
  const outerGroundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color:
        theme === 'daylight_classic'
          ? '#1e293b'
          : theme === 'grand_dome'
            ? '#1c2430'
            : '#0d151d',
      roughness: 0.92,
      metalness: 0.05,
    }),
  );
  const outerGround = new THREE.Mesh(outerGroundGeo, outerGroundMat);
  outerGround.position.y = -0.14;
  outerGround.receiveShadow = true;
  root.add(outerGround);

  const isCompactArena =
    mode === '2v2' || mode === '1v1' || mode === 'ahmed_vs_zaki';

  // Track / Turf Apron
  const apronW = dims.halfLength * 2 + 9.5;
  const apronD = dims.halfWidth * 2 + 8.5;
  const apronGeo = trackGeo(new THREE.PlaneGeometry(apronW, apronD));
  apronGeo.rotateX(-Math.PI / 2);
  const apronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: isCompactArena ? '#1e293b' : '#14532d',
      roughness: 0.84,
      metalness: 0.04,
    }),
  );
  const apron = new THREE.Mesh(apronGeo, apronMat);
  apron.position.y = -0.06;
  apron.receiveShadow = true;
  root.add(apron);

  // 3. Normal & Roughness-Mapped Realistic Football Pitch
  const pitchTex = textures.createPitchTexture(
    dims,
    theme,
    mode === 'open_world',
  );
  const pitchGeo = trackGeo(
    new THREE.PlaneGeometry(dims.halfLength * 2 + 1.4, dims.halfWidth * 2 + 1.4),
  );
  pitchGeo.rotateX(-Math.PI / 2);
  const pitchMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: pitchTex,
      normalMap: textures.pitchNormalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: textures.pitchRoughnessMap,
      roughness: 0.85,
      metalness: 0.02,
    }),
  );
  const pitchMesh = new THREE.Mesh(pitchGeo, pitchMat);
  pitchMesh.position.y = 0;
  pitchMesh.receiveShadow = true;
  root.add(pitchMesh);

  // 4. Perimeter LED Ad Boards with AhmedHanyFC & Superstars
  const boardH = isCompactArena ? 0.9 : 1.05;
  const ledMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.ledBoardTexture,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: textures.ledBoardTexture,
      emissiveIntensity: theme === 'daylight_classic' ? 0.22 : 0.42,
      roughness: 0.32,
      metalness: 0.2,
    }),
  );
  const boardFrameMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.5,
      metalness: 0.65,
    }),
  );

  const sideLen = dims.halfLength * 2 + 0.6;
  const sideBoardGeo = trackGeo(new THREE.BoxGeometry(sideLen, boardH, 0.24));
  [-1, 1].forEach((zDir) => {
    const board = new THREE.Mesh(sideBoardGeo, [
      boardFrameMat,
      boardFrameMat,
      boardFrameMat,
      boardFrameMat,
      ledMat,
      ledMat,
    ]);
    board.position.set(
      0,
      boardH / 2,
      zDir * (dims.halfWidth + (isCompactArena ? 0.22 : 1.3)),
    );
    board.receiveShadow = true;
    root.add(board);
  });

  const endSegLen = dims.halfWidth - dims.goalHalfWidth - 0.15;
  if (endSegLen > 0.5) {
    const endBoardGeo = trackGeo(new THREE.BoxGeometry(0.24, boardH, endSegLen));
    [-1, 1].forEach((xDir) => {
      [-1, 1].forEach((zDir) => {
        const board = new THREE.Mesh(endBoardGeo, [
          ledMat,
          ledMat,
          boardFrameMat,
          boardFrameMat,
          boardFrameMat,
          boardFrameMat,
        ]);
        board.position.set(
          xDir * (dims.halfLength + (isCompactArena ? 0.22 : 1.3)),
          boardH / 2,
          zDir * (dims.goalHalfWidth + endSegLen / 2 + 0.15),
        );
        root.add(board);
      });
    });
  }

  // 5. Corner Flags
  const cornerFlags: THREE.Mesh[] = [];
  const flagPoleGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 1.35, 8));
  const flagClothGeo = trackGeo(new THREE.PlaneGeometry(0.45, 0.3));
  flagClothGeo.translate(0.225, 0, 0);
  const flagPoleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 }),
  );
  const flagClothMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      side: THREE.DoubleSide,
      roughness: 0.6,
    }),
  );

  [-dims.halfLength, dims.halfLength].forEach((fx) => {
    [-dims.halfWidth, dims.halfWidth].forEach((fz) => {
      const pole = new THREE.Mesh(flagPoleGeo, flagPoleMat);
      pole.position.set(fx, 0.675, fz);
      root.add(pole);

      const cloth = new THREE.Mesh(flagClothGeo, flagClothMat);
      cloth.position.set(fx, 1.18, fz);
      root.add(cloth);
      cornerFlags.push(cloth);
    });
  });

  // 6. Goals
  const postMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.2,
      metalness: 0.82,
    }),
  );
  const netMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      wireframe: true,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
    }),
  );

  const buildGoal = (side: -1 | 1): THREE.Mesh => {
    const goalGroup = new THREE.Group();
    const gx = side * dims.halfLength;
    const hw = dims.goalHalfWidth;
    const h = dims.goalHeight;
    const d = dims.goalDepth;
    const postR = 0.088;

    const vPostGeo = trackGeo(new THREE.CylinderGeometry(postR, postR, h, 14));
    const leftPost = new THREE.Mesh(vPostGeo, postMat);
    leftPost.position.set(gx, h / 2, -hw);
    leftPost.castShadow = true;
    goalGroup.add(leftPost);

    const rightPost = new THREE.Mesh(vPostGeo, postMat);
    rightPost.position.set(gx, h / 2, hw);
    rightPost.castShadow = true;
    goalGroup.add(rightPost);

    const crossbarGeo = trackGeo(
      new THREE.CylinderGeometry(postR, postR, hw * 2 + postR * 2, 14),
    );
    crossbarGeo.rotateX(Math.PI / 2);
    const crossbar = new THREE.Mesh(crossbarGeo, postMat);
    crossbar.position.set(gx, h, 0);
    crossbar.castShadow = true;
    goalGroup.add(crossbar);

    const backX = gx + side * d;
    const backPostGeo = trackGeo(
      new THREE.CylinderGeometry(postR * 0.65, postR * 0.65, h, 10),
    );
    [-hw, hw].forEach((pz) => {
      const bp = new THREE.Mesh(backPostGeo, postMat);
      bp.position.set(backX, h / 2, pz);
      goalGroup.add(bp);

      const topBarGeo = trackGeo(
        new THREE.CylinderGeometry(postR * 0.65, postR * 0.65, d, 10),
      );
      topBarGeo.rotateZ(Math.PI / 2);
      const tb = new THREE.Mesh(topBarGeo, postMat);
      tb.position.set(gx + (side * d) / 2, h, pz);
      goalGroup.add(tb);
    });

    const backNetGeo = trackGeo(new THREE.PlaneGeometry(hw * 2, h, 16, 10));
    backNetGeo.rotateY(Math.PI / 2);
    const backNet = new THREE.Mesh(backNetGeo, netMat);
    backNet.position.set(backX, h / 2, 0);
    goalGroup.add(backNet);

    const topNetGeo = trackGeo(new THREE.PlaneGeometry(d, hw * 2, 10, 16));
    topNetGeo.rotateX(Math.PI / 2);
    const topNet = new THREE.Mesh(topNetGeo, netMat);
    topNet.position.set(gx + (side * d) / 2, h, 0);
    goalGroup.add(topNet);

    const sideNetGeo = trackGeo(new THREE.PlaneGeometry(d, h, 10, 10));
    [-hw, hw].forEach((pz) => {
      const sn = new THREE.Mesh(sideNetGeo, netMat);
      sn.position.set(gx + (side * d) / 2, h / 2, pz);
      goalGroup.add(sn);
    });

    root.add(goalGroup);
    return backNet;
  };

  const leftNetMesh = buildGoal(-1);
  const rightNetMesh = buildGoal(1);

  // 7. Two Giant Elevated Jumbotron Screens with Ahmed Hany & Superstars
  const jumboScreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.jumbotronTexture,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: textures.jumbotronTexture,
      emissiveIntensity: theme === 'daylight_classic' ? 0.25 : 0.48,
      roughness: 0.25,
      metalness: 0.1,
    }),
  );
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.42,
      metalness: 0.78,
    }),
  );

  const screenW = isCompactArena ? 11.5 : 15;
  const screenH = screenW * 0.5;
  const screenGeo = trackGeo(new THREE.BoxGeometry(0.45, screenH, screenW));
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.34, 7.5, 10));

  [-1, 1].forEach((side) => {
    const jGroup = new THREE.Group();
    const xPos = side * (dims.halfLength + 11.2);
    jGroup.position.set(xPos, 0, 0);

    const screen = new THREE.Mesh(screenGeo, [
      jumboScreenMat,
      jumboScreenMat,
      steelMat,
      steelMat,
      steelMat,
      steelMat,
    ]);
    screen.position.y = 8.4 + screenH / 2;
    jGroup.add(screen);

    [-screenW * 0.32, screenW * 0.32].forEach((pz) => {
      const pillar = new THREE.Mesh(pillarGeo, steelMat);
      pillar.position.set(0, 4.2, pz);
      jGroup.add(pillar);
    });

    root.add(jGroup);
  });

  // 8. 4-Sided Stadium Bowl + Roof Canopy + Ribbon LED
  const standMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: theme === 'daylight_classic' ? '#7f1d1d' : '#18222d',
      roughness: 0.85,
      metalness: 0.12,
    }),
  );
  const canopyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: theme === 'daylight_classic' ? '#e2e8f0' : '#0f172a',
      roughness: 0.38,
      metalness: 0.72,
    }),
  );
  const ribbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.ledBoardTexture,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: textures.ledBoardTexture,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    }),
  );

  const standLen = dims.halfLength * 2 + 12;
  const tierDepth = 1.55;
  const tierHeight = 0.86;
  const sideTierGeo = trackGeo(new THREE.BoxGeometry(standLen, tierHeight, tierDepth));
  const endStandWidth = dims.halfWidth * 2 + 6;
  const endTierGeo = trackGeo(
    new THREE.BoxGeometry(tierDepth, tierHeight, endStandWidth),
  );
  const aisleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#475569',
      roughness: 0.9,
      metalness: 0.05,
    }),
  );
  const aisleGeo = trackGeo(new THREE.BoxGeometry(1.15, tierHeight + 0.03, tierDepth + 0.04));

  const crowdPositions: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    sectionBias: number;
  }[] = [];

  [-1, 1].forEach((zDir) => {
    const maxTiers = zDir === 1 ? 5 : 7;
    for (let t = 0; t < maxTiers; t++) {
      const tier = new THREE.Mesh(sideTierGeo, standMat);
      const tz = zDir * (dims.halfWidth + 2.4 + t * (tierDepth - 0.12));
      const ty = tierHeight / 2 + t * tierHeight;
      tier.position.set(0, ty, tz);
      root.add(tier);

      // Stadium stair aisles every 11m
      for (let ax = -dims.halfLength; ax <= dims.halfLength; ax += 11) {
        const stair = new THREE.Mesh(aisleGeo, aisleMat);
        stair.position.set(ax, ty + 0.01, tz - zDir * 0.02);
        root.add(stair);
      }

      for (let x = -dims.halfLength - 3; x <= dims.halfLength + 3; x += 0.78) {
        // Leave narrow gap on stair aisles
        const nearAisle = Math.abs(((x + 55) % 11) - 0) < 0.7;
        if (!nearAisle && Math.random() > 0.07) {
          crowdPositions.push({
            x: x + (Math.random() - 0.5) * 0.18,
            y: ty + tierHeight / 2 + 0.23,
            z: tz + (Math.random() - 0.5) * 0.24,
            rotY: zDir === -1 ? 0 : Math.PI,
            sectionBias: x < 0 ? 0 : 1,
          });
        }
      }
    }

    // Keep upper LED ribbon and roof canopy strictly on the far broadcast stand
    // so camera angles on the near side never get blocked or covered
    if (zDir === -1) {
      const ribbonGeo = trackGeo(new THREE.BoxGeometry(standLen, 0.78, 0.3));
      const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
      const roofZ = zDir * (dims.halfWidth + 12.6);
      ribbon.position.set(0, 6.8, roofZ - zDir * 0.6);
      root.add(ribbon);

      const canopyGeo = trackGeo(new THREE.BoxGeometry(standLen + 2, 0.35, 6.8));
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.set(0, 9.8, roofZ - zDir * 0.4);
      canopy.rotation.x = zDir * -0.12;
      root.add(canopy);
    }
  });

  [-1, 1].forEach((xDir) => {
    for (let t = 0; t < 5; t++) {
      const tier = new THREE.Mesh(endTierGeo, standMat);
      const tx = xDir * (dims.halfLength + 3.0 + t * (tierDepth - 0.12));
      const ty = tierHeight / 2 + t * tierHeight;
      tier.position.set(tx, ty, 0);
      root.add(tier);

      for (let z = -dims.halfWidth - 1.5; z <= dims.halfWidth + 1.5; z += 0.86) {
        if (Math.random() > 0.1) {
          crowdPositions.push({
            x: tx + (Math.random() - 0.5) * 0.24,
            y: ty + tierHeight / 2 + 0.23,
            z: z + (Math.random() - 0.5) * 0.18,
            rotY: xDir === -1 ? Math.PI / 2 : -Math.PI / 2,
            sectionBias: xDir === -1 ? 0 : 1,
          });
        }
      }
    }
  });

  // 2-Part Instanced Fan Silhouettes (Torso/Shoulders + Skin-Toned Head)
  const fanTorsoGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.16, 0.44, 6));
  fanTorsoGeo.scale(1.12, 1, 0.68);
  const fanTorsoMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.78,
      metalness: 0.04,
    }),
  );
  const crowdMesh = new THREE.InstancedMesh(
    fanTorsoGeo,
    fanTorsoMat,
    crowdPositions.length,
  );

  const fanHeadGeo = trackGeo(new THREE.SphereGeometry(0.105, 7, 6));
  const fanHeadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.65,
      metalness: 0.02,
    }),
  );
  const crowdHeadMesh = new THREE.InstancedMesh(
    fanHeadGeo,
    fanHeadMat,
    crowdPositions.length,
  );

  const dummy = new THREE.Object3D();
  const homeFanPalette = [
    new THREE.Color('#dc2626'),
    new THREE.Color('#b91c1c'),
    new THREE.Color('#1e293b'),
    new THREE.Color('#f8fafc'),
    new THREE.Color('#f59e0b'),
    new THREE.Color('#334155'),
  ];
  const awayFanPalette = [
    new THREE.Color('#f8fafc'),
    new THREE.Color('#cbd5e1'),
    new THREE.Color('#1e293b'),
    new THREE.Color('#0284c7'),
    new THREE.Color('#475569'),
    new THREE.Color('#dc2626'),
  ];
  const skinTones = [
    new THREE.Color('#e0b088'),
    new THREE.Color('#d49a6f'),
    new THREE.Color('#b87e54'),
    new THREE.Color('#8d5a3b'),
    new THREE.Color('#f1c8a5'),
  ];
  const crowdBaseMatrices: THREE.Matrix4[] = [];
  const crowdHeadBaseMatrices: THREE.Matrix4[] = [];

  crowdPositions.forEach((p, idx) => {
    const s = 0.88 + Math.random() * 0.22;
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rotY + (Math.random() - 0.5) * 0.25, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    crowdMesh.setMatrixAt(idx, dummy.matrix);
    crowdBaseMatrices.push(dummy.matrix.clone());

    const sectPalette = p.sectionBias === 0 ? homeFanPalette : awayFanPalette;
    crowdMesh.setColorAt(
      idx,
      sectPalette[Math.floor(Math.random() * sectPalette.length)],
    );

    dummy.position.set(p.x, p.y + 0.31 * s, p.z);
    dummy.scale.set(s, s * 1.08, s);
    dummy.updateMatrix();
    crowdHeadMesh.setMatrixAt(idx, dummy.matrix);
    crowdHeadBaseMatrices.push(dummy.matrix.clone());
    crowdHeadMesh.setColorAt(idx, skinTones[idx % skinTones.length]);
  });
  crowdMesh.instanceMatrix.needsUpdate = true;
  if (crowdMesh.instanceColor) crowdMesh.instanceColor.needsUpdate = true;
  crowdMesh.computeBoundingSphere();
  root.add(crowdMesh);

  crowdHeadMesh.instanceMatrix.needsUpdate = true;
  if (crowdHeadMesh.instanceColor) crowdHeadMesh.instanceColor.needsUpdate = true;
  crowdHeadMesh.computeBoundingSphere();
  root.add(crowdHeadMesh);

  // 8b. Supporter Player Name Banners in Stands (English)
  const bannerSpecs: { label: string; bg: string; fg: string; accent: string }[] = [
    { label: 'AHMED HANY', bg: '#991b1b', fg: '#ffffff', accent: '#facc15' },
    { label: 'ZAKI', bg: '#0f172a', fg: '#f8fafc', accent: '#38bdf8' },
    { label: 'IBRAHIM RABI', bg: '#065f46', fg: '#ffffff', accent: '#34d399' },
    { label: 'RONALDO', bg: '#7c2d12', fg: '#fef3c7', accent: '#fbbf24' },
    { label: 'MESSI', bg: '#1e3a8a', fg: '#ffffff', accent: '#60a5fa' },
    { label: 'NEYMAR', bg: '#701a75', fg: '#fdf4ff', accent: '#f472b6' },
    { label: 'DEMBELE', bg: '#1e293b', fg: '#f8fafc', accent: '#fb7185' },
  ];
  const bannerTextures: THREE.CanvasTexture[] = [];
  const bannerMaterials: THREE.MeshBasicMaterial[] = bannerSpecs.map((spec) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = spec.bg;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
      ctx.fillStyle = spec.accent;
      ctx.fillRect(16, 16, 20, c.height - 32);
      ctx.fillRect(c.width - 36, 16, 20, c.height - 32);
      ctx.fillStyle = spec.fg;
      ctx.font = '900 54px "Oswald", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.label, c.width / 2, c.height / 2 + 3, c.width - 84);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    bannerTextures.push(tex);
    return trackMat(
      new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.DoubleSide,
      }),
    );
  });

  const bannerGeo = trackGeo(new THREE.PlaneGeometry(3.1, 0.96));
  const crowdBanners: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];

  // Far stand banners facing pitch
  const farBannerCount = 12;
  for (let i = 0; i < farBannerCount; i++) {
    const tRatio = (i + 0.5) / farBannerCount - 0.5;
    const bx = tRatio * (dims.halfLength * 2 + 2);
    const tierIdx = (i % 3) + 2;
    const bz = -(dims.halfWidth + 2.4 + tierIdx * (tierDepth - 0.12)) + 0.35;
    const by = tierHeight / 2 + tierIdx * tierHeight + 0.96;
    const mesh = new THREE.Mesh(
      bannerGeo,
      bannerMaterials[i % bannerMaterials.length],
    );
    mesh.position.set(bx, by, bz);
    mesh.rotation.y = 0;
    root.add(mesh);
    crowdBanners.push({ mesh, baseY: by, phase: i * 0.85 });
  }

  // Behind both goals banners
  [-1, 1].forEach((xDir, endIdx) => {
    for (let i = 0; i < 4; i++) {
      const zRatio = (i + 0.5) / 4 - 0.5;
      const bz = zRatio * (dims.halfWidth * 1.7);
      const tierIdx = (i % 2) + 2;
      const bx =
        xDir * (dims.halfLength + 3.0 + tierIdx * (tierDepth - 0.12)) -
        xDir * 0.35;
      const by = tierHeight / 2 + tierIdx * tierHeight + 0.98;
      const matIdx = (i + endIdx * 3) % bannerMaterials.length;
      const mesh = new THREE.Mesh(bannerGeo, bannerMaterials[matIdx]);
      mesh.position.set(bx, by, bz);
      mesh.rotation.y = xDir === -1 ? Math.PI / 2 : -Math.PI / 2;
      root.add(mesh);
      crowdBanners.push({ mesh, baseY: by, phase: i * 1.1 + endIdx * 2 });
    }
  });

  // 9. Four Corner Floodlight Towers
  const towerPoleGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.42, 18, 10));
  const lampHeadGeo = trackGeo(new THREE.BoxGeometry(3.1, 1.3, 0.45));
  const lampGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#fef9c3',
      emissive: new THREE.Color('#fef3c7'),
      emissiveIntensity: theme === 'daylight_classic' ? 0.4 : 1.6,
      roughness: 0.2,
    }),
  );
  const tx = dims.halfLength + 6;
  const tz = dims.halfWidth + 6.2;
  [
    [-tx, -tz],
    [tx, -tz],
    [-tx, tz],
    [tx, tz],
  ].forEach(([cx, cz]) => {
    const tower = new THREE.Group();
    tower.position.set(cx, 0, cz);

    const pole = new THREE.Mesh(towerPoleGeo, steelMat);
    pole.position.y = 9;
    tower.add(pole);

    const head = new THREE.Mesh(lampHeadGeo, lampGlowMat);
    head.position.y = 18;
    head.lookAt(-cx, 0, -cz);
    tower.add(head);

    root.add(tower);
  });

  return {
    root,
    crowdMesh,
    crowdHeadMesh,
    crowdBaseMatrices,
    crowdHeadBaseMatrices,
    crowdBanners,
    leftNetMesh,
    rightNetMesh,
    cornerFlags,
    pitchMat,
    beamMat: null,
    lampGlowMat,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      bannerTextures.forEach((t) => t.dispose());
      pitchTex.dispose();
      skyTex.dispose();
      panoTex.dispose();
    },
  };
}

export function createTrophyModel(): TrophyVisual {
  const root = new THREE.Group();
  const cupGroup = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T) => {
    materials.push(m);
    return m;
  };

  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: new THREE.Color('#b45309'),
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.88,
    }),
  );
  const brightGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.42,
      roughness: 0.16,
      metalness: 0.92,
    }),
  );
  const baseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.35,
      metalness: 0.55,
    }),
  );

  // Pedestal base tiers
  const base1 = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.46, 0.54, 0.22, 24)),
    baseMat,
  );
  base1.position.y = 0.11;
  base1.castShadow = true;
  cupGroup.add(base1);

  const base2 = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.36, 0.44, 0.16, 24)),
    goldMat,
  );
  base2.position.y = 0.3;
  base2.castShadow = true;
  cupGroup.add(base2);

  // Stem
  const stem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.14, 0.2, 0.46, 18)),
    goldMat,
  );
  stem.position.y = 0.6;
  stem.castShadow = true;
  cupGroup.add(stem);

  // Bowl
  const bowl = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.46, 0.18, 0.58, 24, 1, false)),
    brightGoldMat,
  );
  bowl.position.y = 1.06;
  bowl.castShadow = true;
  cupGroup.add(bowl);

  // Rim ring
  const rim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.45, 0.045, 10, 24)),
    brightGoldMat,
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.35;
  cupGroup.add(rim);

  // Classic Champions Cup Curved Handles
  [-1, 1].forEach((side) => {
    const handle = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.24, 0.036, 10, 20, Math.PI * 1.15)),
      goldMat,
    );
    handle.position.set(side * 0.44, 1.08, 0);
    handle.rotation.z = side === 1 ? -Math.PI * 0.56 : Math.PI * 0.41;
    cupGroup.add(handle);
  });

  // Glowing Star Crest on Cup Front
  const crest = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.11, 0)),
    brightGoldMat,
  );
  crest.position.set(0, 1.08, 0.34);
  cupGroup.add(crest);

  root.add(cupGroup);

  // Golden ground halo ring under ceremony podium
  const haloGeo = trackGeo(new THREE.RingGeometry(1.15, 1.48, 36));
  haloGeo.rotateX(-Math.PI / 2);
  const haloMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#facc15',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.y = 0.035;
  root.add(haloMesh);

  return {
    root,
    cupGroup,
    haloMesh,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export function createTrainingProps(): TrainingPropsVisual {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T) => {
    materials.push(m);
    return m;
  };

  // Bright Slalom Training Cones
  const coneBaseGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.04, 0.42));
  const coneBodyGeo = trackGeo(new THREE.ConeGeometry(0.16, 0.48, 12));
  const coneStripeGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.115, 0.1, 12));
  const coneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f97316',
      roughness: 0.42,
      metalness: 0.06,
    }),
  );
  const coneStripeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.35,
    }),
  );

  const cones: THREE.Group[] = [];
  const coneCoords: [number, number][] = [
    [-2.5, -2.6],
    [1.8, 2.4],
    [6.2, -2.5],
    [10.2, 2.2],
  ];
  coneCoords.forEach(([cx, cz]) => {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    const base = new THREE.Mesh(coneBaseGeo, coneMat);
    base.position.y = 0.02;
    base.castShadow = true;
    cg.add(base);

    const body = new THREE.Mesh(coneBodyGeo, coneMat);
    body.position.y = 0.26;
    body.castShadow = true;
    cg.add(body);

    const stripe = new THREE.Mesh(coneStripeGeo, coneStripeMat);
    stripe.position.y = 0.28;
    cg.add(stripe);

    root.add(cg);
    cones.push(cg);
  });

  // Glowing Training Target Ring on the pitch
  const targetRingGeo = trackGeo(new THREE.RingGeometry(1.15, 1.42, 32));
  targetRingGeo.rotateX(-Math.PI / 2);
  const targetRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#22c55e',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const targetRing = new THREE.Mesh(targetRingGeo, targetRingMat);
  targetRing.position.set(4, 0.032, 0);
  root.add(targetRing);

  const targetGlowGeo = trackGeo(new THREE.CircleGeometry(1.12, 32));
  targetGlowGeo.rotateX(-Math.PI / 2);
  const targetGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#22c55e',
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const targetGlow = new THREE.Mesh(targetGlowGeo, targetGlowMat);
  targetGlow.position.set(4, 0.028, 0);
  root.add(targetGlow);

  return {
    root,
    targetRing,
    targetGlow,
    cones,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export function createOpenWorldHub(
  textures: GameTextureSet,
  lang: Language,
): OpenWorldHubVisual {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const signTextures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T) => {
    materials.push(m);
    return m;
  };

  const t = COPY[lang];
  const portalDefs: {
    mode: GameMode;
    label: string;
    color: string;
    x: number;
    z: number;
  }[] = [
    { mode: 'training', label: t.modeTrainingTitle, color: '#22d3ee', x: -16.5, z: -13.2 },
    { mode: '1v1', label: t.mode1v1Title, color: '#38bdf8', x: -5.5, z: -13.5 },
    { mode: 'ahmed_vs_zaki', label: t.modeZakiTitle, color: '#fb7185', x: 5.5, z: -13.5 },
    { mode: '2v2', label: t.mode2v2Title, color: '#34d399', x: 16.5, z: -13.2 },
    { mode: '5v5', label: t.mode5v5Title, color: '#fbbf24', x: -16.5, z: 13.2 },
    { mode: 'penalties', label: t.modePenaltiesTitle, color: '#f97316', x: -5.5, z: 13.5 },
    { mode: 'free_kicks', label: t.modeFreeKicksTitle, color: '#818cf8', x: 5.5, z: 13.5 },
    { mode: 'tournament', label: t.modeTournamentTitle, color: '#facc15', x: 16.5, z: 13.2 },
  ];

  const ringGeo = trackGeo(new THREE.RingGeometry(1.45, 1.85, 32));
  ringGeo.rotateX(-Math.PI / 2);
  const discGeo = trackGeo(new THREE.CircleGeometry(1.42, 32));
  discGeo.rotateX(-Math.PI / 2);
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 2.35, 10));
  const beaconGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));

  const portals: OpenWorldPortalItem[] = portalDefs.map((def) => {
    const group = new THREE.Group();
    group.position.set(def.x, 0, def.z);

    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.035;
    group.add(ringMesh);

    const discMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.position.y = 0.025;
    group.add(discMesh);

    const pillarMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: def.color,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.6,
      }),
    );
    [-1.4, 1.4].forEach((px) => {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(px, 1.18, 0);
      pillar.castShadow = true;
      group.add(pillar);
    });

    const beaconMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 1.2,
        roughness: 0.2,
        metalness: 0.3,
      }),
    );
    const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
    beaconMesh.position.set(0, 2.65, 0);
    group.add(beaconMesh);

    const signTex = textures.createPortalSignTexture(def.label, def.color);
    signTextures.push(signTex);
    const signMat = trackMat(
      new THREE.SpriteMaterial({
        map: signTex,
        transparent: true,
        depthTest: false,
      }),
    );
    const signSprite = new THREE.Sprite(signMat);
    signSprite.scale.set(4.5, 1.12, 1);
    signSprite.position.set(0, 3.55, 0);
    group.add(signSprite);

    root.add(group);

    return {
      mode: def.mode,
      label: def.label,
      x: def.x,
      z: def.z,
      ringMesh,
      beaconMesh,
      signSprite,
    };
  });

  return {
    root,
    portals,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      signTextures.forEach((tex) => tex.dispose());
    },
  };
}
