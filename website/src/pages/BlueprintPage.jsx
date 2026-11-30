import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Move, Rotate3d, Maximize2, Minimize2 } from 'lucide-react';
import PanZoomViewport from '../components/PanZoomViewport';

const PARTS_INFO = {
  platine: {
    step: { fr: 'Étape 1', en: 'Step 1' },
    file: 'platine_g29.py',
    title: {
      fr: 'Platine arrière modulable (G29 / Universelle)',
      en: 'Modular Rear Adapter Plate (G29 / Universal)',
    },
    desc: {
      fr: "Se fixe à l'arrière sur le volant (4 trous oblongs entraxe 68 mm + bague de centrage G29). Reçoit 4 écrous M4 captifs côté arrière (-Z) qui servent d'interface universelle pour visser la base centrale.",
      en: 'Mounts to the wheelbase at the rear (4 slotted holes at 68 mm spacing + G29 centering collar). Holds 4 captive M4 hex nuts on the back (-Z) forming the universal interface to bolt the central base.',
    },
    specs: {
      fr: [
        ['Fixation volant', '4 × oblongs Ø6,2 mm (entraxe 68 mm, réglable)'],
        ['Interface base', '4 × écrous hexagonaux M4 captifs (±32, ±34 mm)'],
        ['Passage colonne', 'Ø54 mm centré (modifiable dans config.py)'],
      ],
      en: [
        ['Wheelbase mount', '4 × Ø6.2 mm slots (68 mm spacing, adjustable)'],
        ['Base interface', '4 × captive M4 hex nuts (±32, ±34 mm)'],
        ['Column bore', 'Ø54 mm centered (editable in config.py)'],
      ],
    },
  },
  base: {
    step: { fr: 'Étape 2', en: 'Step 2' },
    file: 'base_centrale.py',
    title: {
      fr: 'Base centrale + Berceau Pro Micro',
      en: 'Central Housing + Pro Micro Cradle',
    },
    desc: {
      fr: "Se visse par l'avant sur la platine (4 × M4×14). Contient le compartiment bas de l'Arduino Pro Micro (sortie USB vers le bas), les canaux de câblage latéraux et les 2 oreilles M4 recevant les supports de pivot.",
      en: 'Bolts from the front onto the adapter plate (4 × M4×14). Houses the lower Arduino Pro Micro bay (bottom USB cutout), side wire channels, and left/right M4 mounting ears for the pivot pods.',
    },
    specs: {
      fr: [
        ['Fixation platine', "4 × vis M4×14 depuis l'avant (+Z → -Z)"],
        ['Oreilles latérales', '4 × écrous M4 captifs (2 gauche, 2 droite)'],
        ['Électronique', 'Berceau Pro Micro 18 × 33 mm + fenêtre USB bas'],
      ],
      en: [
        ['Plate mounting', '4 × M4×14 bolts from front (+Z → -Z)'],
        ['Side ears', '4 × captive M4 hex nuts (2 left, 2 right)'],
        ['Electronics', '18 × 33 mm Pro Micro cradle + bottom USB window'],
      ],
    },
  },
  promicro: {
    step: { fr: 'Étape 3', en: 'Step 3' },
    file: 'arduino_pro_micro.py',
    title: {
      fr: 'Arduino Pro Micro (ATmega32U4)',
      en: 'Arduino Pro Micro (ATmega32U4)',
    },
    desc: {
      fr: 'Se glisse verticalement dans le berceau inférieur de la base centrale, port USB vers le bas. Repose sur 2 rails intérieurs qui laissent la place libre aux broches soudées par-dessous.',
      en: 'Slides vertically into the lower cradle of the central base with the USB port pointing down. Rests on 2 inner rails that keep clearance under the soldered header pins.',
    },
    specs: {
      fr: [
        ['Entrées utilisées', 'Pins 2, 3, 4, 5, 6, 7, 8, 9, 10, 16 + GND'],
        ['Résistances', 'Aucune (INPUT_PULLUP interne activé)'],
        ['Sortie câble', 'Port USB aligné sur la fenêtre inférieure (-Y)'],
      ],
      en: [
        ['Inputs used', 'Pins 2, 3, 4, 5, 6, 7, 8, 9, 10, 16 + GND'],
        ['Resistors', 'None needed (internal INPUT_PULLUP)'],
        ['Cable exit', 'USB port aligned with bottom cutout (-Y)'],
      ],
    },
  },
  pivots: {
    step: { fr: 'Étape 4', en: 'Step 4' },
    file: 'support_pivot.py',
    title: {
      fr: 'Supports de pivot (G/D) + 4 × KW12-3',
      en: 'Left & Right Pivot Pods + 4 × KW12-3',
    },
    desc: {
      fr: "S'emboîtent sur les oreilles latérales de la base centrale (2 × M4×14 par côté). Reçoivent chacun 2 micro-rupteurs KW12-3 sur plots surélevés (vis M2×12 + écrous M2 arrière) et intègrent la lame flexible de crantage à 3 positions.",
      en: 'Seat onto the side ears of the central base (2 × M4×14 per side). Each holds 2 KW12-3 microswitches on raised pedestals (M2×12 screws + rear M2 nuts) plus the 3D-printed 3-position detent blade.',
    },
    specs: {
      fr: [
        ['Fixation base', '2 × vis M4×14 par côté sur les oreilles'],
        ['Switchs KW12-3', '4 × KW12-3 montés par 8 × vis M2×12 + écrous M2'],
        ['Crantage', 'Lame flexible FDM + logement ressort Ø5 mm optionnel'],
      ],
      en: [
        ['Base mount', '2 × M4×14 bolts per side onto base ears'],
        ['KW12-3 switches', '4 × KW12-3 via 8 × M2×12 screws + M2 nuts'],
        ['Detent', 'FDM flexure blade + optional Ø5 mm pen spring pocket'],
      ],
    },
  },
  bras: {
    step: { fr: 'Étape 5', en: 'Step 5' },
    file: 'bras_commodo.py + encodeur_ec11.py',
    title: {
      fr: 'Bras creux (G/D) + 2 × EC11 + Molettes',
      en: 'Hollow Stalks (L/R) + 2 × EC11 + Knobs',
    },
    desc: {
      fr: "Chaque encodeur EC11 s'insère par la trappe arrière de la tête du bras, serré par son écrou M7 en bout. Les 4 fils 28 AWG traversent le bras creux et sortent près du pivot. Le bras s'enfile sur son axe M4×40 face aux galets KW12-3.",
      en: 'Each EC11 drops through the rear tip hatch and clamps via its front M7 nut. Four 28 AWG wires run down the hollow channel and exit behind the pivot. Each stalk pivots on an M4×40 bolt facing the KW12-3 rollers.',
    },
    specs: {
      fr: [
        ['Pivot mécanique', '1 × vis M4×40 par bras + écrou Nylstop dans le capot'],
        ['Encodeurs EC11', 'Canon M7 dans perçage Ø7,2 mm + molette D-shaft'],
        ['Câblage interne', '4 fils 28 AWG par bras (GND ponté C+SW2, A, B, SW)'],
      ],
      en: [
        ['Pivot axle', '1 × M4×40 bolt per stalk + Nylstop nut in cover'],
        ['EC11 encoders', 'M7 bushing in Ø7.2 mm bore + D-shaft knob'],
        ['Internal wiring', '4× 28 AWG wires per stalk (GND bridged C+SW2, A, B, SW)'],
      ],
    },
  },
  capots: {
    step: { fr: 'Étape 6', en: 'Step 6' },
    file: 'capots.py',
    title: {
      fr: 'Capots avant (Base + Pivots G/D) & Trappes EC11',
      en: 'Front Covers (Base + L/R Pivots) & EC11 Hatches',
    },
    desc: {
      fr: "Ferment l'ensemble par l'avant (+Z) avec des vis M4×16 lamées (écrous M4 glissés dans les fentes captives ou inserts). Les capots pivots maintiennent aussi l'axe M4 des bras en double cisaillement pour zéro jeu.",
      en: 'Close the enclosures from the front (+Z) using counterbored M4×16 bolts (captive M4 nut slots or inserts). The pivot covers also capture the M4 pivot bolts in double shear for zero play.',
    },
    specs: {
      fr: [
        ['Capot base', '4 × vis M4×16 lamées (têtes affleurantes)'],
        ['Capots pivots G/D', '8 × vis M4×16 + logement écrou M4 axe pivot'],
        ['Trappes EC11', '2 petites trappes clipsables à l\'arrière des têtes'],
      ],
      en: [
        ['Base cover', '4 × counterbored M4×16 bolts (flush heads)'],
        ['Pivot covers L/R', '8 × M4×16 bolts + M4 pivot axle nut pocket'],
        ['EC11 hatches', '2 snap-fit rear service covers on stalk tips'],
      ],
    },
  },
};

// =========================================================================
// MOTEUR 3D ORBITAL LÉGER POUR LA VUE ÉCLATÉE (ROTATION + PAN + ZOOM)
// =========================================================================
function project3D(x, y, z, yawDeg, pitchDeg, zoom, panX, panY) {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  // Rotation autour de Y (yaw), puis autour de X (pitch)
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;

  // Légère perspective douce
  const persp = 1100 / (1100 - z2);
  const sx = 410 + panX + x1 * zoom * persp;
  const syScreen = 255 + panY - y2 * zoom * persp;
  return { x: sx, y: syScreen, depth: z2 };
}

function buildBoxFaces(x0, x1, y0, y1, z0, z1, colors, partKey, hasCenterHole = false) {
  const verts = [
    [x0, y0, z0], // 0
    [x1, y0, z0], // 1
    [x1, y1, z0], // 2
    [x0, y1, z0], // 3
    [x0, y0, z1], // 4
    [x1, y0, z1], // 5
    [x1, y1, z1], // 6
    [x0, y1, z1], // 7
  ];

  // 6 faces avec sommets orientés CCW vus de l'extérieur
  const faceDefs = [
    { idx: [4, 5, 6, 7], fill: colors.front, holeZ: hasCenterHole ? z1 : null }, // +Z avant
    { idx: [1, 0, 3, 2], fill: colors.back || colors.right, holeZ: hasCenterHole ? z0 : null }, // -Z arrière
    { idx: [3, 7, 6, 2], fill: colors.top },   // +Y dessus
    { idx: [0, 1, 5, 4], fill: colors.bottom || colors.right }, // -Y dessous
    { idx: [5, 1, 2, 6], fill: colors.right }, // +X droite
    { idx: [0, 4, 7, 3], fill: colors.left || colors.front },   // -X gauche
  ];

  return faceDefs.map((f) => ({
    pts3d: f.idx.map((i) => verts[i]),
    fill: f.fill,
    stroke: colors.stroke,
    partKey,
    holeZ: f.holeZ ?? null,
  }));
}

function camPolygonPoints(cx, mirrorX, angleDeg) {
  const pts = [];
  const radRot = (angleDeg * Math.PI) / 180;
  const cosR = Math.cos(radRot);
  const sinR = Math.sin(radRot);
  for (let i = 0; i <= 72; i++) {
    const phi = -85 + (170 * i) / 72;
    const absPhi = Math.abs(phi);
    let r = 17.5;
    if (absPhi <= 21) {
      r = absPhi <= 18 ? 18.5 : 17.5 + (21 - absPhi) / 3;
      for (const c of [0, 16, -16]) {
        const d = Math.abs(phi - c);
        if (d < 4.2) r -= 1.6 * 0.5 * (1 + Math.cos((Math.PI * d) / 4.2));
      }
    }
    for (const l of [32, -32]) {
      const d = Math.abs(phi - l);
      if (d < 11) r = Math.max(r, 17.5 + (21.2 - 17.5) * 0.5 * (1 + Math.cos((Math.PI * d) / 11)));
    }
    const pr = (phi * Math.PI) / 180;
    let lx = -r * Math.cos(pr);
    let ly = r * Math.sin(pr);
    if (mirrorX) lx = -lx;
    const rx = lx * cosR - ly * sinR;
    const ry = lx * sinR + ly * cosR;
    pts.push(`${(cx + rx).toFixed(2)},${(-ry).toFixed(2)}`);
  }
  pts.push(`${cx.toFixed(2)},0`);
  return pts.join(' ');
}

export default function BlueprintPage({ lang, t }) {
  const [subTab, setSubTab] = useState('exploded');
  const [explodePct, setExplodePct] = useState(75);
  const [activePartKey, setActivePartKey] = useState('base');

  // Caméra 3D interactive pour la vue éclatée (Orbite + Pan + Zoom)
  const [cam3d, setCam3d] = useState({ yaw: -32, pitch: 22, zoom: 1.12, panX: 0, panY: 0 });
  const [navMode, setNavMode] = useState('orbit'); // 'orbit' | 'pan'
  const [expanded3d, setExpanded3d] = useState(false);
  const [dragging3d, setDragging3d] = useState(false);
  const viewport3dRef = useRef(null);
  const drag3dRef = useRef({ active: false, mode: 'orbit', startX: 0, startY: 0, orig: null, moved: false });

  // Calques Vue 2
  const [showWires, setShowWires] = useState(true);
  const [showScrews, setShowScrews] = useState(true);
  const [showDims, setShowDims] = useState(true);

  // États Simulateur Vue 3
  const [angG, setAngG] = useState(0);
  const [angD, setAngD] = useState(0);
  const [pulsed, setPulsed] = useState(null);
  const pulseTimer = useRef(null);

  const triggerPulse = (pin, label) => {
    setPulsed({ pin, label });
    clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => setPulsed(null), 650);
  };

  // Zoom molette non-passif sur la vue 3D éclatée
  useEffect(() => {
    const el = viewport3dRef.current;
    if (!el || subTab !== 'exploded') return;
    const onWheel = (ev) => {
      ev.preventDefault();
      const factor = ev.deltaY < 0 ? 1.13 : 1 / 1.13;
      setCam3d((prev) => ({
        ...prev,
        zoom: Math.min(4.5, Math.max(0.45, prev.zoom * factor)),
      }));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [subTab]);

  const on3dPointerDown = (ev) => {
    if (ev.target.closest('[data-pz-control="true"]')) return;
    const isPan = navMode === 'pan' || ev.button === 2 || ev.button === 1 || ev.shiftKey;
    drag3dRef.current = {
      active: true,
      mode: isPan ? 'pan' : 'orbit',
      startX: ev.clientX,
      startY: ev.clientY,
      orig: { ...cam3d },
      moved: false,
    };
    setDragging3d(true);
  };

  const on3dPointerMove = (ev) => {
    if (!drag3dRef.current.active) return;
    const dx = ev.clientX - drag3dRef.current.startX;
    const dy = ev.clientY - drag3dRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      drag3dRef.current.moved = true;
    }
    const orig = drag3dRef.current.orig;
    if (drag3dRef.current.mode === 'orbit') {
      setCam3d((prev) => ({
        ...prev,
        yaw: orig.yaw + dx * 0.45,
        pitch: Math.max(-85, Math.min(85, orig.pitch + dy * 0.45)),
      }));
    } else {
      setCam3d((prev) => ({
        ...prev,
        panX: orig.panX + dx,
        panY: orig.panY + dy,
      }));
    }
  };

  const on3dPointerUp = () => {
    drag3dRef.current.active = false;
    setDragging3d(false);
  };

  const resetCam3d = () => setCam3d({ yaw: -32, pitch: 22, zoom: 1.12, panX: 0, panY: 0 });
  const setPreset3d = (yaw, pitch) => setCam3d((prev) => ({ ...prev, yaw, pitch, panX: 0, panY: 0 }));

  const handleSelectPart3d = (key) => {
    if (drag3dRef.current.moved) return;
    setActivePartKey(key);
  };

  const camRightPts = useMemo(() => camPolygonPoints(82, false, 0), []);
  const camLeftPts = useMemo(() => camPolygonPoints(-82, true, 0), []);

  const bp = t.blueprint;
  const partInfo = PARTS_INFO[activePartKey];

  // Construction et tri en profondeur de toutes les faces 3D de la vue éclatée
  const rendered3D = useMemo(() => {
    const e = explodePct / 100;
    const zPlat = -88 * e;
    const zBase = 0;
    const zPM = 32 * e;
    const dxPiv = 44 * e;
    const zPiv = 6 * e;
    const zBras = 62 * e;
    const dxBras = 64 * e;
    const dxMol = 102 * e;
    const zCap = 110 * e;

    const cPlatine = { front: '#64748b', back: '#475569', top: '#94a3b8', bottom: '#334155', right: '#475569', left: '#64748b', stroke: '#1e293b' };
    const cBase = { front: '#334155', back: '#1e293b', top: '#475569', bottom: '#0f172a', right: '#1e293b', left: '#334155', stroke: '#0f172a' };
    const cCapot = { front: '#475569', back: '#334155', top: '#64748b', bottom: '#1e293b', right: '#334155', left: '#475569', stroke: '#0f172a' };
    const cPCB = { front: '#2563eb', back: '#1e40af', top: '#3b82f6', bottom: '#1e3a8a', right: '#1d4ed8', left: '#2563eb', stroke: '#1e3a8a' };
    const cUSB = { front: '#cbd5e1', back: '#94a3b8', top: '#e2e8f0', bottom: '#64748b', right: '#94a3b8', left: '#cbd5e1', stroke: '#334155' };
    const cKW = { front: '#dc2626', back: '#991b1b', top: '#ef4444', bottom: '#7f1d1d', right: '#b91c1c', left: '#dc2626', stroke: '#7f1d1d' };
    const cBras = { front: '#1f2937', back: '#111827', top: '#374151', bottom: '#030712', right: '#111827', left: '#1f2937', stroke: '#030712' };
    const cEC11 = { front: '#10b981', back: '#047857', top: '#34d399', bottom: '#065f46', right: '#059669', left: '#10b981', stroke: '#064e3b' };
    const cMol = { front: '#e11d48', back: '#9f1239', top: '#f43f5e', bottom: '#881337', right: '#be123c', left: '#e11d48', stroke: '#881337' };

    const allFaces = [
      // 1. Platine G29
      ...buildBoxFaces(-57, 57, -68, 56, zPlat - 8, zPlat, cPlatine, 'platine', true),
      // 2. Base centrale + oreilles
      ...buildBoxFaces(-60.5, -48, -26, 26, zBase, zBase + 8, cBase, 'base'),
      ...buildBoxFaces(48, 60.5, -26, 26, zBase, zBase + 8, cBase, 'base'),
      ...buildBoxFaces(-48, 48, -68, 48, zBase, zBase + 34, cBase, 'base', true),
      // 3. Arduino Pro Micro + USB
      ...buildBoxFaces(-9, 9, -64.5, -31.5, zBase + 7.5 + zPM, zBase + 9.5 + zPM, cPCB, 'promicro'),
      ...buildBoxFaces(-4.5, 4.5, -66, -58.5, zBase + 9.5 + zPM, zBase + 13 + zPM, cUSB, 'promicro'),
      // 4. Supports Pivot G/D + 4 × KW12-3
      ...buildBoxFaces(-105 - dxPiv, -48 - dxPiv, -38, 38, zPiv, zPiv + 34, cBase, 'pivots'),
      ...buildBoxFaces(-86 - dxPiv, -66 - dxPiv, 19, 29, zPiv + 17 + 16 * e, zPiv + 23 + 16 * e, cKW, 'pivots'),
      ...buildBoxFaces(-86 - dxPiv, -66 - dxPiv, -29, -19, zPiv + 17 + 16 * e, zPiv + 23 + 16 * e, cKW, 'pivots'),
      ...buildBoxFaces(48 + dxPiv, 105 + dxPiv, -38, 38, zPiv, zPiv + 34, cBase, 'pivots'),
      ...buildBoxFaces(66 + dxPiv, 86 + dxPiv, 19, 29, zPiv + 17 + 16 * e, zPiv + 23 + 16 * e, cKW, 'pivots'),
      ...buildBoxFaces(66 + dxPiv, 86 + dxPiv, -29, -19, zPiv + 17 + 16 * e, zPiv + 23 + 16 * e, cKW, 'pivots'),
      // 5. Bras G/D + EC11 + Molettes
      ...buildBoxFaces(-202 - dxBras, -82 - dxBras, -7.5, 7.5, zBras + 12, zBras + 27, cBras, 'bras'),
      ...buildBoxFaces(-216 - dxBras - 14 * e, -202 - dxBras - 14 * e, -6, 6, zBras + 14, zBras + 25, cEC11, 'bras'),
      ...buildBoxFaces(-235 - dxMol, -217 - dxMol, -11, 11, zBras + 10, zBras + 29, cMol, 'bras'),
      ...buildBoxFaces(82 + dxBras, 202 + dxBras, -7.5, 7.5, zBras + 12, zBras + 27, cBras, 'bras'),
      ...buildBoxFaces(202 + dxBras + 14 * e, 216 + dxBras + 14 * e, -6, 6, zBras + 14, zBras + 25, cEC11, 'bras'),
      ...buildBoxFaces(217 + dxMol, 235 + dxMol, -11, 11, zBras + 10, zBras + 29, cMol, 'bras'),
      // 6. Capots avant
      ...buildBoxFaces(-105 - dxPiv, -48 - dxPiv, -38, 38, zCap + 34, zCap + 39.5, cCapot, 'capots'),
      ...buildBoxFaces(-48, 48, -68, 48, zCap + 34, zCap + 39.5, cCapot, 'capots', true),
      ...buildBoxFaces(48 + dxPiv, 105 + dxPiv, -38, 38, zCap + 34, zCap + 39.5, cCapot, 'capots'),
    ];

    const proj = (x, y, z) =>
      project3D(x, y, z, cam3d.yaw, cam3d.pitch, cam3d.zoom, cam3d.panX, cam3d.panY);

    const visibleFaces = [];
    for (const f of allFaces) {
      const p2d = f.pts3d.map(([x, y, z]) => proj(x, y, z));
      // Produit vectoriel 2D pour backface culling (en SVG +Y est vers le bas)
      const cross =
        (p2d[1].x - p2d[0].x) * (p2d[2].y - p2d[0].y) -
        (p2d[1].y - p2d[0].y) * (p2d[2].x - p2d[0].x);
      if (cross >= 0) continue; // Face tournée à l'opposé de la caméra

      const avgDepth = (p2d[0].depth + p2d[1].depth + p2d[2].depth + p2d[3].depth) / 4;

      // Cercle central Ø54 mm projeté en polygone 20 points sur les faces avant/arrière de platine/base/capot
      let holePts = null;
      if (f.holeZ !== null) {
        const ring = [];
        for (let k = 0; k < 20; k++) {
          const a = (2 * Math.PI * k) / 20;
          const hp = proj(27 * Math.cos(a), 27 * Math.sin(a), f.holeZ);
          ring.push(`${hp.x.toFixed(1)},${hp.y.toFixed(1)}`);
        }
        holePts = ring.join(' ');
      }

      visibleFaces.push({
        points: p2d.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
        avgDepth,
        fill: f.fill,
        stroke: f.stroke,
        partKey: f.partKey,
        holePts,
      });
    }

    // Tri du plus loin au plus proche (painter's algorithm)
    visibleFaces.sort((a, b) => a.avgDepth - b.avgDepth);

    // Axes pointillés d'assemblage
    const axisMain = [proj(0, 0, zPlat - 24), proj(0, 0, zCap + 34)];
    const axisL = [proj(-(82 + dxPiv), 0, zPiv - 10), proj(-(82 + dxPiv), 0, zCap + 20)];
    const axisR = [proj(82 + dxPiv, 0, zPiv - 10), proj(82 + dxPiv, 0, zCap + 20)];

    // Repères de pièces accrochés aux vrais sommets 3D
    const labels = [
      { pt: proj(0, 56, zPlat - 4), txt: lang === 'fr' ? '1. Platine G29' : '1. G29 Plate', key: 'platine', dy: -20 },
      { pt: proj(0, 48, zBase + 17), txt: lang === 'fr' ? '2. Base Centrale' : '2. Central Base', key: 'base', dy: -22 },
      { pt: proj(0, -65, zBase + 10 + zPM), txt: '3. Pro Micro (USB)', key: 'promicro', dy: 24 },
      { pt: proj(78 + dxPiv, 38, zPiv + 22), txt: '4. Pivots + KW12-3', key: 'pivots', dy: -20 },
      { pt: proj(195 + dxBras, -12, zBras + 20), txt: lang === 'fr' ? '5. Bras + EC11' : '5. Stalk + EC11', key: 'bras', dy: 24 },
      { pt: proj(0, 48, zCap + 38), txt: lang === 'fr' ? '6. Capots M4' : '6. M4 Covers', key: 'capots', dy: -20 },
    ];

    return { visibleFaces, axisMain, axisL, axisR, labels };
  }, [explodePct, cam3d, lang]);

  // États simulateur
  const kwGH = angG <= -12;
  const kwGB = angG >= 12;
  const kwDH = angD <= -12;
  const kwDB = angD >= 12;
  const activePins = new Set();
  const activeMsgs = [];
  if (kwGH) { activePins.add('5'); activeMsgs.push(lang === 'fr' ? 'Btn 2 (Cligno G)' : 'Btn 2 (Left Blinker)'); }
  if (kwGB) { activePins.add('6'); activeMsgs.push(lang === 'fr' ? 'Btn 1 (Cligno D)' : 'Btn 1 (Right Blinker)'); }
  if (kwDH) { activePins.add('10'); activeMsgs.push(lang === 'fr' ? 'Btn 4 (Essuie −)' : 'Btn 4 (Wiper −)'); }
  if (kwDB) { activePins.add('16'); activeMsgs.push(lang === 'fr' ? 'Btn 3 (Essuie +)' : 'Btn 3 (Wiper +)'); }
  if (pulsed) { activePins.add(pulsed.pin); activeMsgs.push(pulsed.label); }

  const distCran = Math.min(Math.abs(angD), Math.abs(angD - 16), Math.abs(angD + 16));
  const flexShift = distCran > 2.5 ? -1.1 : 0;

  const leftPins = [
    { p: '10', fn: lang === 'fr' ? 'KW12 D Haut (Essuie −)' : 'KW12 R Top (Wiper −)', used: true },
    { p: '16', fn: lang === 'fr' ? 'KW12 D Bas (Essuie +)' : 'KW12 R Bot (Wiper +)', used: true },
    { p: '14', fn: lang === 'fr' ? 'Libre' : 'Free' },
    { p: '15', fn: lang === 'fr' ? 'Libre' : 'Free' },
    { p: 'A0', fn: lang === 'fr' ? 'Libre' : 'Free' },
    { p: 'A1', fn: lang === 'fr' ? 'Libre' : 'Free' },
    { p: 'A2', fn: lang === 'fr' ? 'Libre' : 'Free' },
    { p: 'A3', fn: lang === 'fr' ? 'Libre' : 'Free' },
    { p: 'VCC', fn: '5V' },
    { p: 'RST', fn: 'Reset' },
    { p: 'GND', fn: lang === 'fr' ? 'Masse commune' : 'Common GND', gnd: true },
    { p: 'RAW', fn: '—' },
  ];
  const rightPins = [
    { p: '9', fn: lang === 'fr' ? 'EC11 D · SW (Lave-gl.)' : 'EC11 R · SW (Washer)', used: true },
    { p: '8', fn: lang === 'fr' ? 'EC11 D · B' : 'EC11 R · B', used: true },
    { p: '7', fn: lang === 'fr' ? 'EC11 D · A (INT4)' : 'EC11 R · A (INT4)', used: true },
    { p: '6', fn: lang === 'fr' ? 'KW12 G Bas (Cligno D)' : 'KW12 L Bot (Right Bl.)', used: true },
    { p: '5', fn: lang === 'fr' ? 'KW12 G Haut (Cligno G)' : 'KW12 L Top (Left Bl.)', used: true },
    { p: '4', fn: lang === 'fr' ? 'EC11 G · SW (Phares)' : 'EC11 L · SW (Lights)', used: true },
    { p: '3', fn: lang === 'fr' ? 'EC11 G · B (INT0)' : 'EC11 L · B (INT0)', used: true },
    { p: '2', fn: lang === 'fr' ? 'EC11 G · A (INT1)' : 'EC11 L · A (INT1)', used: true },
    { p: 'GND', fn: lang === 'fr' ? 'Masse commune' : 'Common GND', gnd: true },
    { p: 'GND', fn: lang === 'fr' ? 'Masse commune' : 'Common GND', gnd: true },
    { p: 'RX', fn: lang === 'fr' ? 'Libre' : 'Free' },
    { p: 'TX', fn: lang === 'fr' ? 'Libre' : 'Free' },
  ];

  const hint3d =
    lang === 'fr'
      ? 'Glisser : Orbite 3D · Shift+Glisser ou Clic droit : Déplacer · Molette : Zoom · Double-clic : Reset'
      : 'Drag: 3D Orbit · Shift+Drag or Right-Click: Pan · Wheel: Zoom · Double-click: Reset';

  const hintPanZoom =
    lang === 'fr'
      ? 'Glisser : Déplacer · Molette / Pincer : Zoom · Double-clic : Reset'
      : 'Drag: Pan · Scroll / Pinch: Zoom · Double-click: Reset';

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="hero flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 style={{ margin: 0, fontSize: 21 }}>{bp.title}</h1>
          <p className="muted text-xs mt-2" style={{ marginBottom: 0 }}>{bp.subtitle}</p>
        </div>
        <div className="nav-tabs">
          <button className={`nav-btn ${subTab === 'exploded' ? 'active' : ''}`} onClick={() => setSubTab('exploded')}>
            {bp.tabExploded}
          </button>
          <button className={`nav-btn ${subTab === 'layout' ? 'active' : ''}`} onClick={() => setSubTab('layout')}>
            {bp.tabLayout}
          </button>
          <button className={`nav-btn ${subTab === 'sim' ? 'active' : ''}`} onClick={() => setSubTab('sim')}>
            {bp.tabSim}
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1 : VUE ÉCLATÉE 3D INTERACTIVE (ORBITE + PAN + ZOOM)          */}
      {/* ================================================================= */}
      {subTab === 'exploded' && (
        <div className="card stack">
          <div className="flex flex-wrap items-center justify-between gap-3" style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs muted font-semibold">
                {bp.explodeLabel}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={explodePct}
                  onChange={(ev) => setExplodePct(Number(ev.target.value))}
                  style={{ width: 150 }}
                />
                <span className="mono" style={{ color: 'var(--fg)', width: 42 }}>{explodePct} %</span>
              </label>
              <button className="btn btn-sm" onClick={() => setExplodePct(0)}>{bp.assembledBtn}</button>
              <button className="btn btn-sm" onClick={() => setExplodePct(80)}>{bp.explodedBtn}</button>
            </div>

            {/* Vues prédéfinies 3D */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button className="btn btn-sm" onClick={() => setPreset3d(-32, 22)}>Iso</button>
              <button className="btn btn-sm" onClick={() => setPreset3d(0, 0)}>{lang === 'fr' ? 'Face' : 'Front'}</button>
              <button className="btn btn-sm" onClick={() => setPreset3d(180, 10)}>{lang === 'fr' ? 'Arrière' : 'Back'}</button>
              <button className="btn btn-sm" onClick={() => setPreset3d(0, 72)}>{lang === 'fr' ? 'Dessus' : 'Top'}</button>
              <button className="btn btn-sm" onClick={() => setPreset3d(-25, -40)}>{lang === 'fr' ? 'Dessous (USB)' : 'Bottom (USB)'}</button>
            </div>
          </div>

          <div className="grid-blueprint">
            {/* Viewport 3D interactif */}
            <div
              ref={viewport3dRef}
              className="blueprint-box"
              style={{
                position: 'relative',
                overflow: 'hidden',
                height: expanded3d ? '76vh' : 500,
                padding: 0,
                cursor: dragging3d ? 'grabbing' : navMode === 'pan' ? 'grab' : 'move',
                touchAction: 'none',
              }}
              onPointerDown={on3dPointerDown}
              onPointerMove={on3dPointerMove}
              onPointerUp={on3dPointerUp}
              onPointerLeave={on3dPointerUp}
              onContextMenu={(ev) => ev.preventDefault()}
              onDoubleClick={resetCam3d}
            >
              {/* Contrôles flottants 3D */}
              <div
                data-pz-control="true"
                style={{
                  position: 'absolute',
                  top: 10,
                  right: 10,
                  zIndex: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: 4,
                  borderRadius: 9,
                  background: 'color-mix(in srgb, var(--card) 92%, transparent)',
                  border: '1px solid var(--border)',
                  backdropFilter: 'blur(6px)',
                }}
              >
                <button
                  type="button"
                  className={`btn btn-sm ${navMode === 'orbit' ? 'btn-primary' : ''}`}
                  style={{ padding: '4px 8px' }}
                  onClick={() => setNavMode('orbit')}
                  title={lang === 'fr' ? 'Mode Orbite 3D' : '3D Orbit Mode'}
                >
                  <Rotate3d size={14} />
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${navMode === 'pan' ? 'btn-primary' : ''}`}
                  style={{ padding: '4px 8px' }}
                  onClick={() => setNavMode('pan')}
                  title={lang === 'fr' ? 'Mode Déplacement (Pan)' : 'Pan Mode'}
                >
                  <Move size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ padding: '4px 7px' }}
                  onClick={() => setCam3d((p) => ({ ...p, zoom: Math.max(0.45, p.zoom / 1.2) }))}
                  title="Zoom −"
                >
                  <ZoomOut size={14} />
                </button>
                <span className="mono text-xs" style={{ minWidth: 42, textAlign: 'center' }}>
                  {Math.round((cam3d.zoom / 1.12) * 100)}%
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ padding: '4px 7px' }}
                  onClick={() => setCam3d((p) => ({ ...p, zoom: Math.min(4.5, p.zoom * 1.2) }))}
                  title="Zoom +"
                >
                  <ZoomIn size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ padding: '4px 7px' }}
                  onClick={resetCam3d}
                  title="Reset"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ padding: '4px 7px' }}
                  onClick={() => setExpanded3d((v) => !v)}
                  title={expanded3d ? 'Réduire' : 'Agrandir'}
                >
                  {expanded3d ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
              </div>

              {/* Bandeau d'aide discret */}
              <div
                data-pz-control="true"
                style={{
                  position: 'absolute',
                  bottom: 8,
                  left: 10,
                  zIndex: 10,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '3px 9px',
                  borderRadius: 6,
                  fontSize: 11,
                  color: 'var(--muted)',
                  background: 'color-mix(in srgb, var(--card) 85%, transparent)',
                  border: '1px solid var(--border)',
                  pointerEvents: 'none',
                }}
              >
                <Rotate3d size={12} />
                <span>{hint3d}</span>
              </div>

              <svg viewBox="0 0 820 510" style={{ width: '100%', height: '100%', display: 'block' }}>
                {/* Axes d'assemblage */}
                <line
                  x1={rendered3D.axisMain[0].x}
                  y1={rendered3D.axisMain[0].y}
                  x2={rendered3D.axisMain[1].x}
                  y2={rendered3D.axisMain[1].y}
                  stroke="#94a3b8"
                  strokeWidth={1.3}
                  strokeDasharray="6,4"
                />
                <line
                  x1={rendered3D.axisL[0].x}
                  y1={rendered3D.axisL[0].y}
                  x2={rendered3D.axisL[1].x}
                  y2={rendered3D.axisL[1].y}
                  stroke="#f59e0b"
                  strokeWidth={1.1}
                  strokeDasharray="4,4"
                  opacity={0.75}
                />
                <line
                  x1={rendered3D.axisR[0].x}
                  y1={rendered3D.axisR[0].y}
                  x2={rendered3D.axisR[1].x}
                  y2={rendered3D.axisR[1].y}
                  stroke="#f59e0b"
                  strokeWidth={1.1}
                  strokeDasharray="4,4"
                  opacity={0.75}
                />

                {/* Faces triées par profondeur */}
                {rendered3D.visibleFaces.map((f, idx) => {
                  const isSel = f.partKey === activePartKey;
                  return (
                    <g key={idx} className="part-hover" onClick={() => handleSelectPart3d(f.partKey)}>
                      <polygon
                        points={f.points}
                        fill={f.fill}
                        stroke={isSel ? '#f59e0b' : f.stroke}
                        strokeWidth={isSel ? 1.9 : 0.9}
                        strokeLinejoin="round"
                      />
                      {f.holePts && (
                        <polygon
                          points={f.holePts}
                          fill="var(--surface)"
                          stroke={isSel ? '#f59e0b' : '#1e293b'}
                          strokeWidth={1.1}
                        />
                      )}
                    </g>
                  );
                })}

                {/* Étiquettes ancrées en 3D */}
                {rendered3D.labels.map((lb) => {
                  const sel = lb.key === activePartKey;
                  const col = sel ? '#f59e0b' : 'var(--fg)';
                  const ty = lb.pt.y + lb.dy;
                  return (
                    <g key={lb.key} className="part-hover" onClick={() => handleSelectPart3d(lb.key)}>
                      <line x1={lb.pt.x} y1={lb.pt.y} x2={lb.pt.x} y2={ty} stroke={col} strokeWidth={1.1} strokeDasharray="2,2" />
                      <circle cx={lb.pt.x} cy={lb.pt.y} r={3} fill={col} />
                      <rect x={lb.pt.x - 66} y={ty - 11} width={132} height={20} rx={5} fill="var(--card)" stroke={col} strokeWidth={sel ? 1.6 : 0.9} />
                      <text x={lb.pt.x} y={ty + 3} textAnchor="middle" fontSize={11} fontWeight={sel ? 700 : 500} fill={col}>
                        {lb.txt}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Fiche détail pièce sélectionnée */}
            <div className="panel stack-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="badge badge-primary">{partInfo.step[lang]}</span>
                <span className="mono muted text-xs">{partInfo.file}</span>
              </div>
              <h2 style={{ margin: '2px 0', fontSize: 16 }}>{partInfo.title[lang]}</h2>
              <p className="muted text-xs" style={{ margin: 0, lineHeight: 1.55 }}>{partInfo.desc[lang]}</p>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }} className="stack-sm">
                {partInfo.specs[lang].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2 text-xs">
                    <span className="muted">{k} :</span>
                    <span className="font-semibold" style={{ textAlign: 'right' }}>{v}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <div className="muted text-xs font-semibold" style={{ marginBottom: 8 }}>{bp.assemblySteps}</div>
                <div className="grid-2" style={{ gap: 6 }}>
                  {Object.entries(PARTS_INFO).map(([k, info]) => (
                    <button
                      key={k}
                      className={`btn btn-sm ${k === activePartKey ? 'btn-primary' : ''}`}
                      style={{ justifyContent: 'flex-start' }}
                      onClick={() => setActivePartKey(k)}
                    >
                      {info.step[lang]} · {k}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2 : IMPLANTATION INTERNE AVEC PAN & ZOOM                      */}
      {/* ================================================================= */}
      {subTab === 'layout' && (
        <div className="card stack">
          <div className="flex flex-wrap items-center justify-between gap-3" style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
            <span className="font-semibold text-sm">{bp.layoutTitle}</span>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={showWires} onChange={(ev) => setShowWires(ev.target.checked)} />
                <span>{bp.layerWires}</span>
              </label>
              <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={showScrews} onChange={(ev) => setShowScrews(ev.target.checked)} />
                <span>{bp.layerScrews}</span>
              </label>
              <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={showDims} onChange={(ev) => setShowDims(ev.target.checked)} />
                <span>{bp.layerDims}</span>
              </label>
            </div>
          </div>

          <PanZoomViewport height={460} minScale={0.6} maxScale={6} hint={hintPanZoom}>
            <svg viewBox="-245 -96 490 192" style={{ width: '96%', height: '96%', display: 'block' }}>
              <rect x={-57} y={-56} width={114} height={124} rx={5} fill="none" stroke="#64748b" strokeWidth={0.9} strokeDasharray="3,2" />
              <rect x={-60.5} y={-26} width={121} height={52} rx={2} fill="#334155" fillOpacity={0.35} stroke="#475569" strokeWidth={1} />
              <rect x={-48} y={-48} width={96} height={116} rx={3} fill="#1e293b" fillOpacity={0.55} stroke="#64748b" strokeWidth={1.3} />
              <rect x={-44.5} y={30.5} width={89} height={34} rx={1.5} fill="var(--surface)" fillOpacity={0.65} stroke="#475569" strokeWidth={0.8} />
              <rect x={-7} y={64} width={14} height={5} fill="#f59e0b" fillOpacity={0.35} stroke="#f59e0b" strokeWidth={0.9} />
              <circle cx={0} cy={0} r={30.5} fill="#334155" stroke="#64748b" strokeWidth={0.9} />
              <circle cx={0} cy={0} r={27} fill="var(--surface)" stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3,2" />

              {[-1, 1].map((s) => (
                <g key={s}>
                  <rect x={s > 0 ? 48 : -105} y={-38} width={57} height={76} rx={2.5} fill="#1e293b" fillOpacity={0.55} stroke="#64748b" strokeWidth={1.3} />
                  <rect x={s > 0 ? 51.5 : -101.5} y={-34.5} width={50} height={69} rx={1} fill="var(--surface)" fillOpacity={0.55} stroke="#475569" strokeWidth={0.7} />
                  <rect x={s > 0 ? 46 : -50} y={-8} width={4} height={16} fill="#f59e0b" fillOpacity={0.3} stroke="#f59e0b" strokeWidth={0.6} />

                  <rect x={s > 0 ? 82 : -178} y={-7.2} width={96} height={14.4} rx={1.5} fill="#374151" stroke="#9ca3af" strokeWidth={1} />
                  <rect x={s > 0 ? 93 : -184} y={-2.8} width={91} height={5.6} fill="var(--surface)" fillOpacity={0.7} stroke="#6b7280" strokeWidth={0.5} strokeDasharray="2,1" />

                  <rect x={s > 0 ? 178 : -202} y={-12.5} width={24} height={25} rx={2} fill="#374151" stroke="#9ca3af" strokeWidth={1} />
                  <rect x={s > 0 ? 192.5 : -199} y={-6} width={6.5} height={12} fill="#10b981" stroke="#065f46" strokeWidth={0.8} />
                  <rect x={s > 0 ? 199 : -214} y={-3.5} width={15} height={7} fill="#a7f3d0" stroke="#059669" strokeWidth={0.6} />
                  <rect x={s > 0 ? 203 : -221} y={-11.7} width={18} height={23.4} rx={2} fill="#e11d48" fillOpacity={0.82} stroke="#fda4af" strokeWidth={0.9} />

                  <polygon points={s > 0 ? camRightPts : camLeftPts} fill="#4b5563" stroke="#d1d5db" strokeWidth={0.9} />
                  <circle cx={s * 82} cy={0} r={8} fill="#6b7280" stroke="#e5e7eb" strokeWidth={0.9} />
                  <polyline points={`${s * 59},-11 ${s * 63.5},0 ${s * 59},11`} fill="none" stroke="#38bdf8" strokeWidth={1.8} strokeLinejoin="round" />

                  {[-1, 1].map((sy) => (
                    <g key={sy}>
                      <rect x={s > 0 ? 66 : -86} y={sy > 0 ? -29 : 19} width={20} height={10} rx={1} fill="#dc2626" fillOpacity={0.85} stroke="#fca5a5" strokeWidth={0.8} />
                      <line x1={s * 84} y1={sy > 0 ? -19 : 19} x2={s * 68} y2={sy > 0 ? -16 : 16} stroke="#e2e8f0" strokeWidth={1.1} />
                      <circle cx={s * 68} cy={sy > 0 ? -16 : 16} r={2} fill="#f8fafc" stroke="#0f172a" strokeWidth={0.6} />
                    </g>
                  ))}
                </g>
              ))}

              <rect x={-9} y={31.5} width={18} height={33} rx={1} fill="#2563eb" stroke="#93c5fd" strokeWidth={1} />
              <rect x={-4.5} y={58.5} width={9} height={7.5} rx={0.8} fill="#e2e8f0" stroke="#334155" strokeWidth={0.7} />
              <rect x={-4} y={42} width={8} height={8} transform="rotate(45 0 46)" fill="#1e293b" stroke="#60a5fa" strokeWidth={0.5} />

              {showWires && (
                <g>
                  <path d="M -193,0 L -94,0 C -84,0 -84,10 -74,10 L -40,10 L -40,48 L -9,48" fill="none" stroke="#f59e0b" strokeWidth={1.6} strokeLinecap="round" />
                  <path d="M 193,0 L 94,0 C 84,0 84,10 74,10 L 40,10 L 40,48 L 9,48" fill="none" stroke="#f59e0b" strokeWidth={1.6} strokeLinecap="round" />
                  <path d="M -76,-29 L -56,-29 L -56,-4 L -37,-4 L -37,54 L -9,54" fill="none" stroke="#38bdf8" strokeWidth={1.1} strokeDasharray="2.5,1.5" />
                  <path d="M -76,29 L -56,29 L -56,4 L -37,4" fill="none" stroke="#38bdf8" strokeWidth={1.1} strokeDasharray="2.5,1.5" />
                  <path d="M 76,-29 L 56,-29 L 56,-4 L 37,-4 L 37,54 L 9,54" fill="none" stroke="#38bdf8" strokeWidth={1.1} strokeDasharray="2.5,1.5" />
                  <path d="M 76,29 L 56,29 L 56,4 L 37,4" fill="none" stroke="#38bdf8" strokeWidth={1.1} strokeDasharray="2.5,1.5" />
                </g>
              )}

              {showScrews && (
                <g>
                  {[-1, 1].map((sx) =>
                    [-1, 1].map((sy) => (
                      <g key={`b_${sx}_${sy}`}>
                        <circle cx={sx * 32} cy={sy * 34} r={2.5} fill="#a855f7" stroke="#0f172a" strokeWidth={0.6} />
                        <circle cx={sx * 54.5} cy={sy * 18} r={2.5} fill="#22c55e" stroke="#0f172a" strokeWidth={0.6} />
                        <circle cx={sx * 55} cy={sy * 31.5} r={2.4} fill="#eab308" stroke="#0f172a" strokeWidth={0.6} />
                        <circle cx={sx * 99} cy={sy * 31.5} r={2.4} fill="#eab308" stroke="#0f172a" strokeWidth={0.6} />
                        <circle cx={sx * 71.25} cy={sy * 26.5} r={1.3} fill="#f8fafc" stroke="#0f172a" strokeWidth={0.5} />
                        <circle cx={sx * 80.75} cy={sy * 26.5} r={1.3} fill="#f8fafc" stroke="#0f172a" strokeWidth={0.5} />
                      </g>
                    ))
                  )}
                  {[-1, 1].map((sx) => (
                    <g key={`c_${sx}`}>
                      <circle cx={sx * 41} cy={-41} r={2.5} fill="#eab308" stroke="#0f172a" strokeWidth={0.6} />
                      <circle cx={sx * 41} cy={61} r={2.5} fill="#eab308" stroke="#0f172a" strokeWidth={0.6} />
                      <circle cx={sx * 82} cy={0} r={2.6} fill="#f97316" stroke="#0f172a" strokeWidth={0.6} />
                    </g>
                  ))}
                </g>
              )}

              {showDims && (
                <g>
                  <text x={0} y={3} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="var(--fg)">Ø54 mm</text>
                  <text x={0} y={13} textAnchor="middle" fontSize={6.5} fill="var(--muted)">{lang === 'fr' ? 'Colonne G29' : 'G29 Column'}</text>
                  <text x={0} y={81} textAnchor="middle" fontSize={7.5} fontWeight={700} fill="#60a5fa">{lang === 'fr' ? 'Pro Micro + Sortie USB (-Y)' : 'Pro Micro + Bottom USB (-Y)'}</text>
                  <text x={-76} y={-44} textAnchor="middle" fontSize={7.5} fontWeight={600} fill="var(--fg)">{lang === 'fr' ? 'KW12-3 G (Clignos)' : 'KW12-3 L (Blinkers)'}</text>
                  <text x={76} y={-44} textAnchor="middle" fontSize={7.5} fontWeight={600} fill="var(--fg)">{lang === 'fr' ? 'KW12-3 D (Essuie-glaces)' : 'KW12-3 R (Wipers)'}</text>
                  <text x={-200} y={-21} textAnchor="middle" fontSize={7.5} fontWeight={600} fill="#10b981">{lang === 'fr' ? 'EC11 G + Molette' : 'EC11 L + Knob'}</text>
                  <text x={200} y={-21} textAnchor="middle" fontSize={7.5} fontWeight={600} fill="#10b981">{lang === 'fr' ? 'EC11 D + Molette' : 'EC11 R + Knob'}</text>
                  <text x={-140} y={21} textAnchor="middle" fontSize={6.5} fill="#f59e0b">4× 28 AWG</text>
                  <text x={140} y={21} textAnchor="middle" fontSize={6.5} fill="#f59e0b">4× 28 AWG</text>
                </g>
              )}
            </svg>
          </PanZoomViewport>

          <div className="grid-4">
            {bp.legendCards.map((c) => (
              <div key={c.title} className="panel stack-sm" style={{ gap: 6 }}>
                <div className="font-semibold text-xs flex items-center gap-2">
                  <span style={{ width: 11, height: 11, borderRadius: 3, background: c.color, display: 'inline-block', flexShrink: 0 }} />
                  <span>{c.title}</span>
                </div>
                <p className="muted text-xs" style={{ margin: 0 }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3 : SIMULATEUR CINÉMATIQUE AVEC PAN & ZOOM                    */}
      {/* ================================================================= */}
      {subTab === 'sim' && (
        <div className="card stack">
          <div className="grid-2" style={{ paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
            <div className="panel stack-sm">
              <div className="flex justify-between gap-2 text-xs">
                <span className="font-semibold">{bp.leftStalk}</span>
                <span className="mono font-bold" style={{ color: 'var(--primary)' }}>
                  {angG > 0 ? `+${angG}°` : `${angG}°`} — {kwGB ? (lang === 'fr' ? 'Cligno D (Pin 6)' : 'Right Bl. (Pin 6)') : kwGH ? (lang === 'fr' ? 'Cligno G (Pin 5)' : 'Left Bl. (Pin 5)') : bp.neutralText}
                </span>
              </div>
              <input type="range" min={-18} max={18} step={1} value={angG} onChange={(ev) => setAngG(Number(ev.target.value))} style={{ width: '100%' }} />
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-sm" onClick={() => setAngG(-16)}>{bp.btnDownLeft}</button>
                <button className="btn btn-sm" onClick={() => setAngG(0)}>{bp.btnNeutral}</button>
                <button className="btn btn-sm" onClick={() => setAngG(16)}>{bp.btnUpLeft}</button>
                <button className="btn btn-sm" onClick={() => triggerPulse('4', lang === 'fr' ? 'Btn 5 : Phares' : 'Btn 5: Lights')}>{bp.btnClickLeft}</button>
              </div>
            </div>

            <div className="panel stack-sm">
              <div className="flex justify-between gap-2 text-xs">
                <span className="font-semibold">{bp.rightStalk}</span>
                <span className="mono font-bold" style={{ color: 'var(--primary)' }}>
                  {angD > 0 ? `+${angD}°` : `${angD}°`} — {kwDB ? (lang === 'fr' ? 'Essuie + (Pin 16)' : 'Wiper + (Pin 16)') : kwDH ? (lang === 'fr' ? 'Essuie − (Pin 10)' : 'Wiper − (Pin 10)') : bp.neutralText}
                </span>
              </div>
              <input type="range" min={-18} max={18} step={1} value={angD} onChange={(ev) => setAngD(Number(ev.target.value))} style={{ width: '100%' }} />
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-sm" onClick={() => setAngD(-16)}>{bp.btnDownRight}</button>
                <button className="btn btn-sm" onClick={() => setAngD(0)}>{bp.btnNeutral}</button>
                <button className="btn btn-sm" onClick={() => setAngD(16)}>{bp.btnUpRight}</button>
                <button className="btn btn-sm" onClick={() => triggerPulse('9', lang === 'fr' ? 'Btn 6 : Lave-glace' : 'Btn 6: Washer')}>{bp.btnClickRight}</button>
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ alignItems: 'stretch' }}>
            <div className="stack-sm">
              <div className="flex justify-between gap-2 text-xs">
                <span className="muted font-semibold">{bp.camZoomTitle}</span>
                <span className="mono font-semibold" style={{ color: kwDH || kwDB ? '#ef4444' : 'var(--fg)' }}>
                  {kwDH ? bp.clickTop : kwDB ? bp.clickBottom : bp.neutralClearance}
                </span>
              </div>
              <PanZoomViewport height={370} minScale={0.7} maxScale={6} hint={hintPanZoom}>
                <svg viewBox="42 -42 78 84" style={{ width: '92%', height: '92%', display: 'block' }}>
                  <rect x={48} y={-38} width={57} height={76} rx={2.5} fill="#1e293b" fillOpacity={0.45} stroke="#64748b" strokeWidth={1.2} />
                  <rect x={101.5} y={-16.5} width={4.5} height={33} fill="var(--surface)" stroke="#94a3b8" strokeWidth={0.6} />
                  <polyline points={`59,-11.5 ${(63.6 + flexShift).toFixed(1)},0 59,11.5`} fill="none" stroke="#38bdf8" strokeWidth={2} strokeLinejoin="round" />
                  <rect x={52.5} y={-2.7} width={5.5} height={5.4} fill="none" stroke="#38bdf8" strokeWidth={0.7} strokeDasharray="1.5,1" />

                  <g transform={`rotate(${-angD} 82 0)`}>
                    <rect x={82} y={-7.2} width={38} height={14.4} rx={1.5} fill="#374151" stroke="#cbd5e1" strokeWidth={0.9} />
                    <polygon points={camRightPts} fill="#4b5563" stroke="#f8fafc" strokeWidth={1} />
                    <circle cx={82} cy={0} r={8} fill="#6b7280" stroke="#f8fafc" strokeWidth={0.9} />
                    <circle cx={82} cy={0} r={2.2} fill="#f97316" />
                  </g>

                  <rect x={66} y={-29} width={20} height={10} rx={1} fill={kwDH ? '#ef4444' : '#7f1d1d'} stroke="#fca5a5" strokeWidth={0.9} />
                  <line x1={84} y1={-19} x2={68} y2={-16 + (kwDH ? -1.8 : 0)} stroke="#f8fafc" strokeWidth={1.3} />
                  <circle cx={68} cy={-16 + (kwDH ? -1.8 : 0)} r={2.1} fill={kwDH ? '#fde047' : '#e2e8f0'} stroke="#0f172a" strokeWidth={0.6} />
                  <text x={76} y={-31.5} textAnchor="middle" fontSize={4.4} fontWeight={700} fill={kwDH ? '#ef4444' : 'var(--muted)'}>
                    KW12 TOP (Pin 10){kwDH ? ' ★' : ''}
                  </text>

                  <rect x={66} y={19} width={20} height={10} rx={1} fill={kwDB ? '#ef4444' : '#7f1d1d'} stroke="#fca5a5" strokeWidth={0.9} />
                  <line x1={84} y1={19} x2={68} y2={16 + (kwDB ? 1.8 : 0)} stroke="#f8fafc" strokeWidth={1.3} />
                  <circle cx={68} cy={16 + (kwDB ? 1.8 : 0)} r={2.1} fill={kwDB ? '#fde047' : '#e2e8f0'} stroke="#0f172a" strokeWidth={0.6} />
                  <text x={76} y={34.5} textAnchor="middle" fontSize={4.4} fontWeight={700} fill={kwDB ? '#ef4444' : 'var(--muted)'}>
                    KW12 BOT (Pin 16){kwDB ? ' ★' : ''}
                  </text>
                </svg>
              </PanZoomViewport>
            </div>

            <div className="stack-sm">
              <div className="flex justify-between gap-2 text-xs">
                <span className="muted font-semibold">{bp.proMicroTitle}</span>
                <span className="mono font-bold" style={{ color: 'var(--primary)' }}>
                  {activeMsgs.length ? `USB HID : ${activeMsgs.join(' + ')}` : bp.usbIdle}
                </span>
              </div>
              <PanZoomViewport height={370} minScale={0.7} maxScale={5} hint={hintPanZoom}>
                <svg viewBox="0 0 480 345" style={{ width: '96%', height: '96%', display: 'block' }}>
                  <rect x={192} y={24} width={96} height={296} rx={8} fill="#1d4ed8" stroke="#60a5fa" strokeWidth={2} />
                  <rect x={216} y={294} width={48} height={36} rx={4} fill="#cbd5e1" stroke="#334155" strokeWidth={1.5} />
                  <text x={240} y={316} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0f172a">USB</text>
                  <rect x={222} y={132} width={36} height={36} transform="rotate(45 240 150)" fill="#0f172a" stroke="#93c5fd" strokeWidth={1.2} />
                  <text x={240} y={154} textAnchor="middle" fontSize={12} fill="#e2e8f0">32U4</text>

                  {leftPins.map((item, i) => {
                    const y = 42 + i * 22;
                    const isAct = activePins.has(item.p);
                    const fill = isAct ? '#f59e0b' : item.gnd ? '#111827' : item.used ? '#22c55e' : '#475569';
                    return (
                      <g key={`l_${i}`}>
                        <circle cx={204} cy={y} r={5.5} fill={fill} stroke="#f8fafc" strokeWidth={isAct ? 2 : 1} />
                        <text x={214} y={y + 4} fontSize={11} fontWeight={700} fill="#ffffff">{item.p}</text>
                        <text x={184} y={y + 4} textAnchor="end" fontSize={12} fontWeight={isAct ? 700 : 400} fill={isAct ? '#f59e0b' : item.used || item.gnd ? 'var(--fg)' : 'var(--muted)'}>
                          {item.fn}
                        </text>
                      </g>
                    );
                  })}

                  {rightPins.map((item, i) => {
                    const y = 42 + i * 22;
                    const isAct = activePins.has(item.p);
                    const fill = isAct ? '#f59e0b' : item.gnd ? '#111827' : item.used ? '#22c55e' : '#475569';
                    return (
                      <g key={`r_${i}`}>
                        <circle cx={276} cy={y} r={5.5} fill={fill} stroke="#f8fafc" strokeWidth={isAct ? 2 : 1} />
                        <text x={266} y={y + 4} textAnchor="end" fontSize={11} fontWeight={700} fill="#ffffff">{item.p}</text>
                        <text x={296} y={y + 4} textAnchor="start" fontSize={12} fontWeight={isAct ? 700 : 400} fill={isAct ? '#f59e0b' : item.used || item.gnd ? 'var(--fg)' : 'var(--muted)'}>
                          {item.fn}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </PanZoomViewport>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
