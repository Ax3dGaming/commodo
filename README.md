# CommodoSimRacing — Projet CAO Paramétrique Double Commodo (Logitech G29 & Universel)

Architecture CAO 100 % paramétrique en **deux formats synchronisés** :
1. **Python / CadQuery** (génération locale `.step` et `.stl` + vérifications automatiques d'alignement et de collisions 3D).
2. **Onshape FeatureScript 2411** (`onshape/commodo_simracing.fs`), prêt à coller dans un Feature Studio Onshape avec paramètres dynamiques, nommage automatique des corps et modes Assemblé / Éclaté / Plateau FDM.

---

## Arborescence du projet

```text
commodo g29/
├── script/
│   ├── config.py                  # Toutes les cotes centralisées (G29, M4/M2, Pro Micro, KW12-3, EC11, jeu_impression)
│   ├── cad_utils.py               # Fonctions utilitaires CadQuery (chanfreins FDM, logements écrous/inserts M4/M2)
│   ├── arduino_pro_micro.py       # Composant de référence : Arduino Pro Micro (33 × 18 mm, port USB)
│   ├── switch_kw12.py             # Composant de référence : Micro-rupteur à galet KW12-3 (20 × 10 × 6 mm)
│   ├── encodeur_ec11.py           # Composant de référence : Encodeur rotatif EC11 (12 × 12 mm, M7, axe D-shaft)
│   ├── base_centrale.py           # Boîtier principal + berceau Pro Micro + passage USB + interfaces M4
│   ├── platine_g29.py             # Platine modulable arrière (fixation M4 sur base + oblongs entraxe G29 68 mm)
│   ├── support_pivot.py           # Supports de pivot gauche/droit + plots M2 KW12-3 + crantage intégré
│   ├── bras_commodo.py            # Bras creux gauche/droit (canal 5 fils 28 AWG, came KW12-3, logement EC11 M7)
│   ├── molette_ec11.py            # Molette cannelée à alésage en D + lamage masque-écrou M7
│   ├── capots.py                  # Couvercles avant vissés M4 (base, pivots G/D) + trappe arrière EC11
│   ├── assemblage.py              # Assemblage complet + vérification alignements M4/M2, cinématique et collisions 3D
│   └── export_all.py              # Script principal d'export automatique vers export/step/ et export/stl/
├── export/                        # Créé automatiquement lors de l'exécution de script/export_all.py
│   ├── step/                      # Fichiers .step (pièces individuelles + assemblage complet)
│   └── stl/                       # Fichiers .stl prêts pour le slicer FDM
├── onshape/
│   └── commodo_simracing.fs       # Livrable 2 : Code FeatureScript 2411 complet pour Onshape
├── requirements.txt               # Dépendances Python
└── README.md
```

---

## Installation et exécution locale (Livrable 1 — Python / CadQuery)

> **Note Python :** CadQuery dispose de wheels précompilées pour **Python 3.10 à 3.12** (ou via Conda/Mamba). Si votre Python système est plus récent (ex. 3.14), utilisez `conda` ou un environnement virtuel Python 3.12.

### Option A — via `pip` (Python 3.10–3.12)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
# ou directement :
pip install cadquery>=2.4.0
```

### Option B — via Conda / Miniforge (recommandé sur Arch Linux / Linux récent)

```bash
conda create -n commodo python=3.12 -y
conda activate commodo
pip install cadquery>=2.4.0
```

### Générer tous les fichiers `.step` et `.stl`

```bash
python script/export_all.py
```

Les fichiers sont automatiquement créés dans :
- `export/step/` : chaque pièce individuelle + `CommodoSimRacing_assemblage_complet.step` (coloré, prêt à importer dans Onshape) + `CommodoSimRacing_mecanique_seule.step`.
- `export/stl/` : chaque pièce prête pour le slicer (PrusaSlicer, OrcaSlicer, Bambu Studio, Cura).

Options utiles :
```bash
# Tester visuellement l'assemblage avec le commodo droit actionné vers le bas (-16°) :
python script/export_all.py --angle-droit -16 --angle-gauche 16

# Vérifier uniquement la cinématique et les cotes de config.py (sans CadQuery) :
python3 script/config.py
python3 script/assemblage.py
```

---

## Utilisation dans Onshape (Livrable 2 — FeatureScript 2411)

1. Ouvrez votre document Onshape et créez un nouvel onglet **`+` → `Create Feature Studio`**.
2. Copiez-collez l'intégralité du fichier [`onshape/commodo_simracing.fs`](onshape/commodo_simracing.fs) et cliquez sur **Commit**.
3. Ouvrez un **Part Studio**, cliquez sur le menu des custom features (en haut à droite de la barre d'outils) et sélectionnez **`CommodoSimRacing (Complet)`**.
4. Ajustez directement toutes les dimensions dans le panneau de droite (entraxe G29, diamètre colonne, longueur des bras, jeu d'impression FDM, angle des bras, mode **Assemblé / Éclaté / Plateau FDM**).
5. Faites un clic droit sur n'importe quel corps nommé dans la liste *Parts* (`Base_Centrale`, `Platine_G29`, `Support_Pivot_Droit`, etc.) → **Export** en `.STEP` ou `.STL`.

---

## Nomenclature matérielle (BOM)

| Qté | Composant | Emplacement |
|---|---|---|
| 1 | Arduino Pro Micro (ATmega32U4, Micro-USB ou USB-C) | Compartiment inférieur `base_centrale` |
| 4 | Micro-rupteur à galet **KW12-3** | 2 dans `support_pivot_gauche`, 2 dans `support_pivot_droit` |
| 2 | Encodeur rotatif **EC11** (canon M7, axe D Ø6 mm, 15–20 mm) | En bout de `bras_commodo_gauche` et `bras_commodo_droit` |
| 4 | Vis **M4×14** + 4 écrous M4 | Fixation `base_centrale` ↔ `platine_g29` |
| 4 | Vis **M4×14** + 4 écrous M4 | Fixation `support_pivot` (G/D) ↔ oreilles `base_centrale` |
| 12 | Vis **M4×16** + 12 écrous M4 (ou inserts M4) | Fermeture `capot_base` (4) + `capot_pivot` G/D (8) |
| 2 | Vis **M4×40** + 2 écrous M4 (frein Nylstop conseillé) | Axes de pivot des 2 bras de commodo |
| 8 | Vis **M2×12** + 8 écrous M2 | Montage des 4 micro-rupteurs KW12-3 |
| 2 | *(Optionnel)* Ressort Ø5 mm (type stylo coupé ~10 mm) | Logement derrière la lame flexible de crantage |
| ~1 m | Fil souple **28 AWG** (5 conducteurs par bras) | Canal creux interne des bras vers Pro Micro |

---

## Conseils d'impression 3D FDM

- **Matériau** : PETG ou PLA+ recommandé (le PETG offre une meilleure endurance élastique sur la lame de crantage intégrée dans `support_pivot`).
- **Hauteur de couche** : `0.20 mm` (buse `0.4 mm`), **3 à 4 périmètres**, remplissage **25–30 % Gyroid**.
- **Supports** : Conçu pour s'imprimer **à plat sans supports** (base et supports pivot posés sur `Z = 0`, capots face externe sur le plateau, bras à plat sur la face arrière, molettes face avant sur le plateau).
- **Tolérance** : `jeu_impression = 0.20 mm` par défaut dans `config.py` (ajustable selon la calibration de votre imprimante).

