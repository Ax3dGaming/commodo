# Schéma Électrique & Câblage — CommodoSimRacing (Arduino Pro Micro)

Tout le câblage fonctionne en **logique active à l'état bas (`INPUT_PULLUP`)** :  
- **Aucune résistance externe** n'est nécessaire (les résistances de tirage internes de l'ATmega32U4 sont utilisées).  
- Tous les composants partagent une **masse commune (`GND`)**.  
- **Astuce câblage dans les bras creux** : reliez directement la broche centrale `C` de l'EC11 à une des 2 broches du bouton poussoir `SW` dans la tête du bras → vous n'avez que **4 fils 28 AWG** à passer par bras (`GND`, `A`, `B`, `SW`).

---

## 1. Schéma de câblage global

```text
  ===================== COMMODO GAUCHE (Clignotants / Phares) =====================

   [Encodeur EC11 Gauche]                       [KW12-3 Haut]      [KW12-3 Bas]
   (bout du bras gauche)                        (Bras baissé :     (Bras levé :
                                                 Cligno Gauche)     Cligno Droit)
    ┌───┬───┬───┐   ┌───┬───┐                    ┌──────────┐       ┌──────────┐
    │ A │ C │ B │   │SW1│SW2│                    │COM NO NC │       │COM NO NC │
    └─┬─┴─┬─┴─┬─┘   └─┬─┴─┬─┘                    └─┬──┬──x──┘       └─┬──┬──x──┘
      │   │   │       │   │                        │  │               │  │
      │   └───┼───────┼───┴──► GND                 │  │               │  │
      │       │       │                            │  │               │  │
      │       │       │              ┌─────────────┘  │               │  │
      │       │       │              ▼ (GND commun)   │               │  │
      │       │       │             GND               │               │  │
      ▼       ▼       ▼                               ▼               ▼
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  Pin 2   Pin 3   Pin 4                         Pin 5           Pin 6    │
   │  (A_G)   (B_G)   (SW_G)                       (KW_GH)         (KW_GB)   │
   │                                                                         │
   │                        ARDUINO PRO MICRO (ATmega32U4)                   │
   │                              [ Port USB vers PC ]                       │
   │                                                                         │
   │  Pin 7   Pin 8   Pin 9                         Pin 10          Pin 16   │
   │  (A_D)   (B_D)   (SW_D)                       (KW_DH)         (KW_DB)   │
   └─────────────────────────────────────────────────────────────────────────┘
      ▲       ▲       ▲                               ▲               ▲
      │       │       │             GND               │               │
      │       │       │              ▲ (GND commun)   │               │
      │       │       │              └─────────────┐  │               │
      │       │       │                            │  │               │
      │   ┌───┼───────┼───┬──► GND                 │  │               │
      │   │   │       │   │                        │  │               │
    ┌─┴─┬─┴─┬─┴─┐   ┌─┴─┬─┴─┐                    ┌─┴──┴──x──┐       ┌─┴──┴──x──┐
    │ A │ C │ B │   │SW1│SW2│                    │COM NO NC │       │COM NO NC │
    └───┴───┴───┘   └───┴───┘                    └──────────┘       └──────────┘
   [Encodeur EC11 Droit]                        [KW12-3 Haut]      [KW12-3 Bas]
   (bout du bras droit)                         (Bras baissé :     (Bras levé :
                                                 Essuie-glace -)    Essuie-glace +)

  ===================== COMMODO DROIT (Essuie-glaces / Lave-glace) =================

  Légende KW12-3 :
    COM = Commun (patte la plus proche du bord sous le poussoir) -> vers GND
    NO  = Normalement Ouvert (patte du milieu)                   -> vers Pin Arduino
    NC  = Normalement Fermé (patte opposée)                      -> NON CONNECTÉE (x)
```

---

## 2. Tableau récapitulatif des branchements (Pinout Pro Micro)

| Composant | Fonction suggérée (ETS2 / Assetto / SimRacing) | Broche composant | Broche Pro Micro | Couleur fil 28 AWG suggérée |
|---|---|---|---|---|
| **EC11 Gauche** | Rotation phares (Veilleuses / Croisement / Auto) | `A` (externe gauche) | **Pin `2`** *(INT1)* | Jaune |
| **EC11 Gauche** | Rotation phares (sens inverse) | `B` (externe droite) | **Pin `3`** *(INT0)* | Vert |
| **EC11 Gauche** | Poussoir (Appel de phares / Plein phares) | `SW1` | **Pin `4`** | Bleu |
| **EC11 Gauche** | Masse commune encodeur + poussoir | `C` + `SW2` | **`GND`** | Noir |
| **KW12 Gauche Haut** | Clignotant Gauche *(bras abaissé → came monte)* | `NO` *(COM → GND)* | **Pin `5`** | Blanc |
| **KW12 Gauche Bas** | Clignotant Droit *(bras levé → came descend)* | `NO` *(COM → GND)* | **Pin `6`** | Orange |
| **EC11 Droit** | Cadence / mode essuie-glaces (+) | `A` (externe gauche) | **Pin `7`** *(INT4)* | Jaune |
| **EC11 Droit** | Cadence / mode essuie-glaces (−) | `B` (externe droite) | **Pin `8`** | Vert |
| **EC11 Droit** | Poussoir (Lave-glace / essuyage unique) | `SW1` | **Pin `9`** | Bleu |
| **EC11 Droit** | Masse commune encodeur + poussoir | `C` + `SW2` | **`GND`** | Noir |
| **KW12 Droit Haut** | Essuie-glaces vitesse inférieure *(bras abaissé)* | `NO` *(COM → GND)* | **Pin `10`** | Blanc |
| **KW12 Droit Bas** | Essuie-glaces vitesse supérieure *(bras levé)* | `NO` *(COM → GND)* | **Pin `16`** *(MOSI)* | Orange |

> **Broches encore disponibles sur le Pro Micro** : `14`, `15`, `A0`, `A1`, `A2`, `A3` (6 entrées libres pour ajouter ultérieurement un bouton Warning, régulateur de vitesse ou rétroéclairage LED).

---

## 3. Repérage physique des broches

### Encodeur rotatif EC11 (vu de dessous, axe vers le bas)
```text
      ┌─────────────┐
      │  [SW1] [SW2]│  <- Côté 2 broches : bouton-poussoir (non polarisé)
   ┌──┤             ├──┐
   │  │   EC11      │  │  <- 2 pattes latérales de maintien mécanique (non câblées)
   └──┤             ├──┘
      │ [A] [C] [B] │  <- Côté 3 broches : C (milieu) = GND, A & B = signaux quadrature
      └─────────────┘
```

### Micro-rupteur KW12-3 (marquage moulé sur le boîtier)  
- **`C` / `COM`** : Commun → relier au **`GND`**.  
- **`NO`** *(Normally Open)* : Contact fermé uniquement quand la came appuie sur le galet → relier à la **Pin Arduino**.  
- **`NC`** *(Normally Closed)* : Laisser libre (non câblé).

---

## 4. Conseil logiciel (Reconnaissance USB immédiate sur PC)

L'Arduino Pro Micro (ATmega32U4) est nativement reconnu comme **manette de jeu USB (HID Gamepad)** :  
- **Option la plus simple (sans coder)** : utilisez **SimHub** (*Arduino → My Hardware → Custom Device* ou sketch Gamepad) ou **MMJoy2**.  
- **Option Arduino IDE** : bibliothèque **`Joystick.h`** (MHeironimus) + **`Encoder.h`** (ou lecture directe en `INPUT_PULLUP` avec anti-rebond `20 ms`), en mappant :  
  
  - Les 4 switchs KW12-3 → Boutons Joystick `1` à `4`
  
  - Les 2 poussoirs EC11 → Boutons Joystick `5` et `6`  
  
  - Les rotations EC11 (horaire / anti-horaire) → Impulsions `50 ms` sur Boutons Joystick `7`/`8` (gauche) et `9`/`10` (droit)

