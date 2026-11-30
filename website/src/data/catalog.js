export const PARTS_CATALOG = [
  // --- Pièces mécaniques imprimables 3D FDM ---
  {
    id: 'base_centrale',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Base centrale', en: 'Central Housing Base' },
    desc: {
      fr: 'Boîtier principal (passage colonne Ø54 mm), berceau Arduino Pro Micro + sortie USB basse, canaux de câblage et interfaces M4.',
      en: 'Main housing (Ø54 mm column bore), Arduino Pro Micro cradle + bottom USB window, wiring channels, and M4 interfaces.',
    },
    fdmTip: {
      fr: 'Imprimer à plat sur la face arrière (Z = 0), sans supports.',
      en: 'Print flat on rear face (Z = 0), no supports required.',
    },
  },
  {
    id: 'platine_g29',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Platine modulable G29', en: 'Modular G29 Mounting Plate' },
    desc: {
      fr: 'Platine arrière avec bague de centrage G29, 4 trous oblongs (entraxe 68 mm) et 4 logements écrous M4 universels.',
      en: 'Rear adapter plate with G29 centering collar, 4 slotted holes (68 mm spacing), and 4 universal M4 captive nut traps.',
    },
    fdmTip: {
      fr: 'Imprimer face avant (Z = 0) sur le plateau, remplissage ≥ 30 %.',
      en: 'Print front face (Z = 0) on build plate, ≥ 30% infill.',
    },
  },
  {
    id: 'support_pivot_droit',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Support de pivot Droit', en: 'Right Pivot Housing' },
    desc: {
      fr: 'Boîtier latéral droit (essuie-glaces) : plots M2 pour 2×KW12-3, lame de crantage 3 positions, logement ressort Ø5 mm et butée ±18,5°.',
      en: 'Right side pod (wipers): M2 pedestals for 2×KW12-3, 3-position compliant detent blade, optional Ø5 mm spring pocket, ±18.5° stop.',
    },
    fdmTip: {
      fr: 'À plat sur la face arrière (Z = 0). PETG conseillé pour la lame flexible.',
      en: 'Flat on rear face (Z = 0). PETG recommended for flexure blade durability.',
    },
  },
  {
    id: 'support_pivot_gauche',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Support de pivot Gauche', en: 'Left Pivot Housing' },
    desc: {
      fr: 'Boîtier latéral gauche (clignotants/phares), symétrique exact du support droit avec fixation M4 sur la base.',
      en: 'Left side pod (turn signals/lights), exact mirror of right housing with M4 mounting onto central base.',
    },
    fdmTip: {
      fr: 'À plat sur la face arrière (Z = 0). PETG conseillé pour la lame flexible.',
      en: 'Flat on rear face (Z = 0). PETG recommended for flexure blade durability.',
    },
  },
  {
    id: 'bras_commodo_droit',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Bras de commodo Droit', en: 'Right Stalk Arm' },
    desc: {
      fr: 'Bras creux (canal 5,6×5,6 mm pour fils 28 AWG), came à 2 lobes + 3 crans et tête porte-EC11 (perçage M7 + trappe arrière).',
      en: 'Hollow stalk (5.6×5.6 mm wire duct for 28 AWG), dual-lobe + 3-notch cam, and EC11 tip pod (M7 bore + rear access hatch).',
    },
    fdmTip: {
      fr: 'Imprimer à plat sur la face arrière, 4 périmètres pour une rigidité maximale.',
      en: 'Print flat on rear face, 4 perimeters for maximum stiffness.',
    },
  },
  {
    id: 'bras_commodo_gauche',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Bras de commodo Gauche', en: 'Left Stalk Arm' },
    desc: {
      fr: 'Bras creux symétrique côté gauche (clignotants/phares) avec came intégrée et logement encodeur EC11 en bout.',
      en: 'Mirrored left hollow stalk (turn signals/lights) with integrated cam and tip EC11 encoder housing.',
    },
    fdmTip: {
      fr: 'Imprimer à plat sur la face arrière, 4 périmètres.',
      en: 'Print flat on rear face, 4 perimeters.',
    },
  },
  {
    id: 'molette_ec11',
    category: 'printable',
    qty: '×2',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Molette rotative EC11', en: 'EC11 Rotary Knob' },
    desc: {
      fr: 'Capuchon Ø23,5 mm à 16 cannelures, repère tactile frontal, lamage arrière masquant l\'écrou M7 et alésage D-shaft tolérancé.',
      en: 'Ø23.5 mm fluted rotary cap (16 grooves), front tactile index mark, rear M7 nut shroud, and D-shaft bore.',
    },
    fdmTip: {
      fr: 'Imprimer 2 exemplaires debout, face avant (repère) sur le plateau.',
      en: 'Print 2 pieces upright, front face (index mark) on the bed.',
    },
  },
  {
    id: 'capot_base',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Capot de base centrale', en: 'Central Housing Cover' },
    desc: {
      fr: 'Couvercle frontal avec lèvre de centrage, passage colonne Ø54 mm et 4 trous M4 lamés pour têtes affleurantes.',
      en: 'Front lid with alignment lip, Ø54 mm column opening, and 4 counterbored M4 holes for flush bolt heads.',
    },
    fdmTip: {
      fr: 'Imprimer face externe (chanfreinée) contre le plateau.',
      en: 'Print outer chamfered face down on the build plate.',
    },
  },
  {
    id: 'capot_pivot_droit',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Capot de pivot Droit', en: 'Right Pivot Cover' },
    desc: {
      fr: 'Couvercle avant droit fixé par 4 vis M4 lamées + logement écrou M4 maintenant l\'axe pivot en double cisaillement.',
      en: 'Right front cover with 4 counterbored M4 holes + captive M4 nut trap supporting the pivot bolt in double shear.',
    },
    fdmTip: {
      fr: 'Imprimer face externe contre le plateau, sans supports.',
      en: 'Print outer face down on the build plate, no supports.',
    },
  },
  {
    id: 'capot_pivot_gauche',
    category: 'printable',
    qty: '×1',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Capot de pivot Gauche', en: 'Left Pivot Cover' },
    desc: {
      fr: 'Couvercle avant gauche symétrique (4 vis M4 + palier d\'axe de pivot M4).',
      en: 'Mirrored left front cover (4×M4 bolts + M4 pivot axle support).',
    },
    fdmTip: {
      fr: 'Imprimer face externe contre le plateau, sans supports.',
      en: 'Print outer face down on the build plate, no supports.',
    },
  },
  {
    id: 'capot_ec11',
    category: 'printable',
    qty: '×2',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Trappe arrière tête EC11', en: 'EC11 Rear Tip Hatch' },
    desc: {
      fr: 'Petite trappe clipsable fermant la fenêtre de montage et de soudage de l\'encodeur EC11 derrière la tête du bras.',
      en: 'Small friction-fit hatch closing the EC11 mounting & soldering access window on the back of each stalk tip.',
    },
    fdmTip: {
      fr: 'Imprimer 2 exemplaires à plat, face externe sur le plateau.',
      en: 'Print 2 pieces flat, outer face on build plate.',
    },
  },

  // --- Assemblages complets ---
  {
    id: 'CommodoSimRacing_assemblage_complet',
    category: 'assembly',
    qty: '—',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Assemblage complet (mécanique + électronique)', en: 'Full Assembly (Mechanical + Electronics)' },
    desc: {
      fr: 'Assemblage multi-corps coloré en position réelle incluant toutes les pièces imprimées et les composants électroniques de référence.',
      en: 'Colored multi-body assembly in real operating position including all 3D printed parts and reference electronic components.',
    },
    fdmTip: {
      fr: 'Fichier de visualisation / référence CAO uniquement (ne pas imprimer assemblé).',
      en: 'Visualization / CAD reference file only (do not print assembled).',
    },
  },
  {
    id: 'CommodoSimRacing_mecanique_seule',
    category: 'assembly',
    qty: '—',
    hasStl: false,
    hasStep: true,
    name: { fr: 'Assemblage mécanique seule', en: 'Mechanical-Only Assembly' },
    desc: {
      fr: 'Assemblage STEP multi-corps contenant uniquement les 13 pièces mécaniques imprimables (sans les composants électroniques).',
      en: 'Multi-body STEP assembly containing only the 13 3D-printable mechanical parts (without reference electronics).',
    },
    fdmTip: {
      fr: 'Idéal pour réimporter la coque seule dans Onshape / Fusion 360.',
      en: 'Ideal for importing the shell into Onshape / Fusion 360.',
    },
  },

  // --- Composants électroniques de référence ---
  {
    id: 'ref_arduino_pro_micro',
    category: 'reference',
    qty: 'Ref',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Réf. Arduino Pro Micro', en: 'Ref. Arduino Pro Micro' },
    desc: {
      fr: 'Modèle 3D de référence (33 × 18 mm, port USB, puce ATmega32U4 et 24 broches) pour vérifier les dégagements CAO.',
      en: 'Reference 3D model (33 × 18 mm, USB port, ATmega32U4, and 24 header pins) for CAD clearance verification.',
    },
    fdmTip: { fr: 'Pièce électronique du commerce (ne pas imprimer).', en: 'Off-the-shelf electronic board (do not print).' },
  },
  {
    id: 'ref_switch_kw12',
    category: 'reference',
    qty: 'Ref',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Réf. Micro-rupteur KW12-3', en: 'Ref. KW12-3 Roller Microswitch' },
    desc: {
      fr: 'Modèle 3D de référence (20 × 10 × 6 mm, 2 trous M2 entraxe 9,5 mm, 3 pattes et levier à galet Ø4 mm).',
      en: 'Reference 3D model (20 × 10 × 6 mm, 2×M2 holes at 9.5 mm pitch, 3 terminals, and Ø4 mm roller lever).',
    },
    fdmTip: { fr: 'Composant électronique du commerce (ne pas imprimer).', en: 'Off-the-shelf microswitch (do not print).' },
  },
  {
    id: 'ref_encodeur_ec11',
    category: 'reference',
    qty: 'Ref',
    hasStl: true,
    hasStep: true,
    name: { fr: 'Réf. Encodeur rotatif EC11', en: 'Ref. EC11 Rotary Encoder' },
    desc: {
      fr: 'Modèle 3D de référence (corps 12 × 12 mm, canon M7, axe D-shaft Ø6 × 15 mm, 5 broches + 2 pattes).',
      en: 'Reference 3D model (12 × 12 mm body, M7 bushing, Ø6 × 15 mm D-shaft, 5 pins + 2 mounting tabs).',
    },
    fdmTip: { fr: 'Composant électronique du commerce (ne pas imprimer).', en: 'Off-the-shelf encoder (do not print).' },
  },
];

export const BOM_ITEMS = [
  { qty: '1', part: { fr: 'Arduino Pro Micro (ATmega32U4, Micro-USB ou USB-C)', en: 'Arduino Pro Micro (ATmega32U4, Micro-USB or USB-C)' }, where: { fr: 'Compartiment inférieur base_centrale', en: 'Lower bay of base_centrale' } },
  { qty: '4', part: { fr: 'Micro-rupteur à galet KW12-3', en: 'KW12-3 roller lever microswitch' }, where: { fr: '2 par support_pivot (gauche & droit)', en: '2 per support_pivot (left & right)' } },
  { qty: '2', part: { fr: 'Encodeur rotatif EC11 (canon M7, axe D Ø6 × 15–20 mm)', en: 'EC11 rotary encoder (M7 bushing, Ø6 × 15–20 mm D-shaft)' }, where: { fr: 'En bout de bras_commodo (gauche & droit)', en: 'Inside tips of bras_commodo (left & right)' } },
  { qty: '8', part: { fr: 'Vis M4×14 + 8 écrous M4', en: 'M4×14 bolts + 8× M4 hex nuts' }, where: { fr: '4× platine↔base + 4× base↔supports pivot', en: '4× plate↔base + 4× base↔pivot pods' } },
  { qty: '12', part: { fr: 'Vis M4×16 + 12 écrous M4 (ou inserts M4)', en: 'M4×16 bolts + 12× M4 hex nuts (or M4 inserts)' }, where: { fr: 'Fermeture capot_base (4) + capot_pivot G/D (8)', en: 'Closing capot_base (4) + capot_pivot L/R (8)' } },
  { qty: '2', part: { fr: 'Vis M4×40 + 2 écrous frein M4 (Nylstop)', en: 'M4×40 bolts + 2× M4 Nylstop locknuts' }, where: { fr: 'Axes de pivot des 2 bras de commodo', en: 'Pivot axles of both stalk arms' } },
  { qty: '8', part: { fr: 'Vis M2×12 + 8 écrous M2', en: 'M2×12 screws + 8× M2 hex nuts' }, where: { fr: 'Fixation des 4 switchs KW12-3', en: 'Mounting all 4 KW12-3 microswitches' } },
  { qty: '~1 m', part: { fr: 'Fil souple 28 AWG (4 conducteurs par bras)', en: 'Flexible 28 AWG wire (4 conductors per stalk)' }, where: { fr: 'Canal interne des bras vers Arduino Pro Micro', en: 'Hollow stalk channels to Arduino Pro Micro' } },
];

export const PINOUT_ROWS = [
  { comp: 'EC11 G (L)', fn: { fr: 'Phares — Signal A', en: 'Lights — Channel A' }, compPin: 'A', pin: '2 (INT1)', wire: { fr: 'Jaune', en: 'Yellow' } },
  { comp: 'EC11 G (L)', fn: { fr: 'Phares — Signal B', en: 'Lights — Channel B' }, compPin: 'B', pin: '3 (INT0)', wire: { fr: 'Vert', en: 'Green' } },
  { comp: 'EC11 G (L)', fn: { fr: 'Appel de phares / Plein phares', en: 'High beam flash / toggle' }, compPin: 'SW1', pin: '4', wire: { fr: 'Bleu', en: 'Blue' } },
  { comp: 'EC11 G (L)', fn: { fr: 'Masse commune (pontée dans tête)', en: 'Common GND (bridged inside tip)' }, compPin: 'C + SW2', pin: 'GND', wire: { fr: 'Noir', en: 'Black' } },
  { comp: 'KW12 G Haut', fn: { fr: 'Clignotant Gauche (bras baissé)', en: 'Left Blinker (stalk down)' }, compPin: 'NO (COM→GND)', pin: '5', wire: { fr: 'Blanc', en: 'White' } },
  { comp: 'KW12 G Bas', fn: { fr: 'Clignotant Droit (bras levé)', en: 'Right Blinker (stalk up)' }, compPin: 'NO (COM→GND)', pin: '6', wire: { fr: 'Orange', en: 'Orange' } },
  { comp: 'EC11 D (R)', fn: { fr: 'Essuie-glaces — Signal A', en: 'Wipers — Channel A' }, compPin: 'A', pin: '7 (INT4)', wire: { fr: 'Jaune', en: 'Yellow' } },
  { comp: 'EC11 D (R)', fn: { fr: 'Essuie-glaces — Signal B', en: 'Wipers — Channel B' }, compPin: 'B', pin: '8', wire: { fr: 'Vert', en: 'Green' } },
  { comp: 'EC11 D (R)', fn: { fr: 'Lave-glace / Essuyage unique', en: 'Washer / Single wipe' }, compPin: 'SW1', pin: '9', wire: { fr: 'Bleu', en: 'Blue' } },
  { comp: 'EC11 D (R)', fn: { fr: 'Masse commune (pontée dans tête)', en: 'Common GND (bridged inside tip)' }, compPin: 'C + SW2', pin: 'GND', wire: { fr: 'Noir', en: 'Black' } },
  { comp: 'KW12 D Haut', fn: { fr: 'Essuie-glaces − (bras baissé)', en: 'Wipers − (stalk down)' }, compPin: 'NO (COM→GND)', pin: '10', wire: { fr: 'Blanc', en: 'White' } },
  { comp: 'KW12 D Bas', fn: { fr: 'Essuie-glaces + (bras levé)', en: 'Wipers + (stalk up)' }, compPin: 'NO (COM→GND)', pin: '16 (MOSI)', wire: { fr: 'Orange', en: 'Orange' } },
];

