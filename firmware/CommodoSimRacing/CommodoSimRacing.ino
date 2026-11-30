/*
 * ============================================================================
 * CommodoSimRacing — Firmware USB HID Gamepad pour Arduino Pro Micro (ATmega32U4)
 * ============================================================================
 * Synchronisé avec schema_electrique.md et la cinématique à bascule de bras_commodo.py.
 * Reconnu nativement comme manette USB 10 boutons (ETS2, ATS, Assetto Corsa,
 * BeamNG.drive, Farming Simulator, iRacing, etc.) sans aucun pilote.
 *
 * Note cinématique (pivot à bascule) :
 *   - Quand on LÈVE un bras (+Y), la came interne descend (-Y) et actionne KW12_*_BAS.
 *   - Quand on ABAISSE un bras (-Y), la came interne monte (+Y) et actionne KW12_*_HAUT.
 *   - Si vous montez vos switchs différemment, inversez simplement les pins dans boutons[].
 *
 * Installation dans Arduino IDE :
 *   1. Installez la bibliothèque "Joystick" (MHeironimus / ArduinoJoystickLibrary) :
 *      https://github.com/MHeironimus/ArduinoJoystickLibrary
 *      (Croquis -> Inclure une bibliothèque -> Ajouter la bibliothèque .ZIP)
 *   2. Type de carte : "Arduino Leonardo" ou "SparkFun Pro Micro (5V, 16MHz)".
 *   3. Sélectionnez le port COM / /dev/ttyACM* puis cliquez sur Téléverser.
 *
 * Mappage des 10 boutons USB (numérotation Windows joy.cpl = index + 1) :
 *   Bouton 1 (idx 0) : Bras gauche LEVÉ   (KW12_G_BAS)  -> Clignotant Droit
 *   Bouton 2 (idx 1) : Bras gauche BAISSÉ (KW12_G_HAUT) -> Clignotant Gauche
 *   Bouton 3 (idx 2) : Bras droit LEVÉ    (KW12_D_BAS)  -> Essuie-glaces (+)
 *   Bouton 4 (idx 3) : Bras droit BAISSÉ  (KW12_D_HAUT) -> Essuie-glaces (-)
 *   Bouton 5 (idx 4) : EC11 Gauche SW                   -> Appel de phares / Plein phares
 *   Bouton 6 (idx 5) : EC11 Droit SW                    -> Lave-glace / Essuyage unique
 *   Bouton 7 (idx 6) : EC11 Gauche CW (+)               -> Phares cran suivant
 *   Bouton 8 (idx 7) : EC11 Gauche CCW(-)               -> Phares cran précédent
 *   Bouton 9 (idx 8) : EC11 Droit CW (+)                -> Cadence essuie-glaces (+)
 *   Bouton 10(idx 9) : EC11 Droit CCW (-)               -> Cadence essuie-glaces (-)
 * ============================================================================
 */

#include <Joystick.h>

// ============================================================================
// 1. CONFIGURATION UTILISATEUR (À AJUSTER SI BESOIN)
// ============================================================================
#define DEBUG_SERIAL          false   // Passer à true pour voir les événements dans le Moniteur Série (115200 bauds)
#define ANTI_REBOND_MS        20      // Anti-rebond logiciel des switchs KW12-3 et poussoirs EC11 (ms)
#define DUREE_IMPULSION_MS    55      // Durée d'appui bouton USB pour chaque cran d'encodeur EC11 (ms)
#define PAUSE_IMPULSION_MS    25      // Pause minimale entre deux impulsions consécutives d'un même encodeur (ms)
#define EC11_PAS_PAR_CRAN     4       // 4 pour la majorité des EC11 (passer à 2 si 1 cran = demi-pas)
#define INVERSER_EC11_GAUCHE  false   // Passer à true pour inverser le sens de rotation de l'EC11 gauche
#define INVERSER_EC11_DROIT   false   // Passer à true pour inverser le sens de rotation de l'EC11 droit

// ============================================================================
// 2. BROCHAGE ARDUINO PRO MICRO (CONFORME À schema_electrique.md)
// ============================================================================
// Encodeur EC11 Gauche (Phares)
const uint8_t PIN_EC11_G_A  = 2;
const uint8_t PIN_EC11_G_B  = 3;
const uint8_t PIN_EC11_G_SW = 4;

// Micro-rupteurs KW12-3 Gauche (Clignotants)
const uint8_t PIN_KW12_G_HAUT = 5;   // Switch physique du haut  -> actionné quand bras gauche BAISSÉ
const uint8_t PIN_KW12_G_BAS  = 6;   // Switch physique du bas   -> actionné quand bras gauche LEVÉ

// Encodeur EC11 Droit (Essuie-glaces)
const uint8_t PIN_EC11_D_A  = 7;
const uint8_t PIN_EC11_D_B  = 8;
const uint8_t PIN_EC11_D_SW = 9;

// Micro-rupteurs KW12-3 Droit (Essuie-glaces)
const uint8_t PIN_KW12_D_HAUT = 10;  // Switch physique du haut  -> actionné quand bras droit BAISSÉ
const uint8_t PIN_KW12_D_BAS  = 16;  // Switch physique du bas   -> actionné quand bras droit LEVÉ (MOSI, INPUT_PULLUP OK)

// ============================================================================
// 3. DÉCLARATION DU PÉRIPHÉRIQUE USB HID (10 BOUTONS, AUCUN AXE FANTÔME)
// ============================================================================
Joystick_ Joystick(
    JOYSTICK_DEFAULT_REPORT_ID,
    JOYSTICK_TYPE_GAMEPAD,
    10,     // Nombre total de boutons USB
    0,      // Nombre de Hat Switchs
    false,  // Axe X
    false,  // Axe Y
    false,  // Axe Z
    false,  // Axe Rx
    false,  // Axe Ry
    false,  // Axe Rz
    false,  // Gouvernail (Rudder)
    false,  // Gaz (Throttle)
    false,  // Accélérateur
    false,  // Frein
    false   // Direction (Steering)
);

// ============================================================================
// 4. STRUCTURES ANTI-REBOND (SWITCHS) & DÉCODEUR QUADRATURE (EC11)
// ============================================================================
struct BoutonDebounced {
    uint8_t pin;
    uint8_t joyBtnIndex;
    const char* nom;
    bool etatStable;
    bool dernierBrut;
    unsigned long dernierChangementMs;
};

struct EncodeurEC11 {
    uint8_t pinA;
    uint8_t pinB;
    uint8_t joyBtnCW;
    uint8_t joyBtnCCW;
    bool inverser;
    const char* nom;

    uint8_t dernierEtatAB;
    int8_t accumulateur;
    int8_t fileCrans;           // File d'attente signée (+ = CW, - = CCW) pour rotations rapides
    int8_t impulsionActiveDir;  // 0 = repos, +1 = CW en cours, -1 = CCW en cours
    unsigned long debutPhaseMs;
    bool enPause;
};

// Table de transition quadrature Gray-code (robuste aux rebonds mécaniques)
const int8_t QUAD_TABLE[16] = {
     0, -1,  1,  0,
     1,  0,  0, -1,
    -1,  0,  0,  1,
     0,  1, -1,  0
};

// Liste des 6 entrées tout-ou-rien (4 KW12-3 mappés selon la cinématique à bascule + 2 poussoirs EC11)
BoutonDebounced boutons[] = {
    { PIN_KW12_G_BAS,  0, "Bras_Gauche_Leve   (Cligno Droit)",  false, false, 0 },
    { PIN_KW12_G_HAUT, 1, "Bras_Gauche_Baisse (Cligno Gauche)", false, false, 0 },
    { PIN_KW12_D_BAS,  2, "Bras_Droit_Leve    (Essuie +)",      false, false, 0 },
    { PIN_KW12_D_HAUT, 3, "Bras_Droit_Baisse  (Essuie -)",      false, false, 0 },
    { PIN_EC11_G_SW,   4, "EC11_Gauche_SW     (Phares)",        false, false, 0 },
    { PIN_EC11_D_SW,   5, "EC11_Droit_SW      (Lave-glace)",    false, false, 0 }
};
const uint8_t NB_BOUTONS = sizeof(boutons) / sizeof(boutons[0]);

// Liste des 2 encodeurs rotatifs EC11
EncodeurEC11 encodeurs[] = {
    { PIN_EC11_G_A, PIN_EC11_G_B, 6, 7, INVERSER_EC11_GAUCHE, "EC11_Gauche", 0, 0, 0, 0, 0, false },
    { PIN_EC11_D_A, PIN_EC11_D_B, 8, 9, INVERSER_EC11_DROIT,  "EC11_Droit",  0, 0, 0, 0, 0, false }
};
const uint8_t NB_ENCODEURS = sizeof(encodeurs) / sizeof(encodeurs[0]);

// ============================================================================
// 5. FONCTIONS DE LECTURE & MISE À JOUR NON-BLOQUANTES (BATCHING USB HID)
// ============================================================================
bool mettreAJourBoutons(unsigned long maintenant) {
    bool modifie = false;

    for (uint8_t i = 0; i < NB_BOUTONS; i++) {
        // INPUT_PULLUP : LOW signifie contact fermé (appuyé)
        bool brut = (digitalRead(boutons[i].pin) == LOW);

        if (brut != boutons[i].dernierBrut) {
            boutons[i].dernierChangementMs = maintenant;
            boutons[i].dernierBrut = brut;
        }

        if ((maintenant - boutons[i].dernierChangementMs) >= ANTI_REBOND_MS) {
            if (brut != boutons[i].etatStable) {
                boutons[i].etatStable = brut;
                Joystick.setButton(boutons[i].joyBtnIndex, brut ? 1 : 0);
                modifie = true;

                if (DEBUG_SERIAL) {
                    Serial.print(boutons[i].nom);
                    Serial.print(" -> ");
                    Serial.println(brut ? "APPUYE" : "RELACHE");
                }
            }
        }
    }

    return modifie;
}

void lireEncodeur(EncodeurEC11 &enc) {
    uint8_t a = (digitalRead(enc.pinA) == LOW) ? 1 : 0;
    uint8_t b = (digitalRead(enc.pinB) == LOW) ? 1 : 0;
    uint8_t etatAB = (a << 1) | b;

    if (etatAB != enc.dernierEtatAB) {
        uint8_t idx = (enc.dernierEtatAB << 2) | etatAB;
        int8_t delta = QUAD_TABLE[idx];
        enc.dernierEtatAB = etatAB;

        if (delta != 0) {
            if (enc.inverser) {
                delta = -delta;
            }
            enc.accumulateur += delta;

            if (enc.accumulateur >= EC11_PAS_PAR_CRAN) {
                enc.accumulateur = 0;
                // Inversion brutale de sens : vide les éventuels crans opposés en attente
                if (enc.fileCrans < 0) enc.fileCrans = 0;
                if (enc.fileCrans < 10) enc.fileCrans++;
            } else if (enc.accumulateur <= -EC11_PAS_PAR_CRAN) {
                enc.accumulateur = 0;
                // Inversion brutale de sens : vide les éventuels crans opposés en attente
                if (enc.fileCrans > 0) enc.fileCrans = 0;
                if (enc.fileCrans > -10) enc.fileCrans--;
            }
        }
    }
}

bool gererImpulsionsEncodeur(EncodeurEC11 &enc, unsigned long maintenant) {
    // 1. Si une impulsion bouton USB est actuellement active
    if (enc.impulsionActiveDir != 0) {
        if ((maintenant - enc.debutPhaseMs) >= DUREE_IMPULSION_MS) {
            uint8_t btn = (enc.impulsionActiveDir > 0) ? enc.joyBtnCW : enc.joyBtnCCW;
            Joystick.setButton(btn, 0);
            enc.impulsionActiveDir = 0;
            enc.enPause = true;
            enc.debutPhaseMs = maintenant;
            return true;
        }
        return false;
    }

    // 2. Petite pause entre deux impulsions pour que le jeu détecte chaque cran distinctement
    if (enc.enPause) {
        if ((maintenant - enc.debutPhaseMs) >= PAUSE_IMPULSION_MS) {
            enc.enPause = false;
        } else {
            return false;
        }
    }

    // 3. Déclenchement d'un cran en attente dans la file
    if (enc.fileCrans != 0) {
        if (enc.fileCrans > 0) {
            enc.impulsionActiveDir = 1;
            enc.fileCrans--;
            Joystick.setButton(enc.joyBtnCW, 1);
            if (DEBUG_SERIAL) {
                Serial.print(enc.nom);
                Serial.println(" -> CRAN + (CW)");
            }
        } else {
            enc.impulsionActiveDir = -1;
            enc.fileCrans++;
            Joystick.setButton(enc.joyBtnCCW, 1);
            if (DEBUG_SERIAL) {
                Serial.print(enc.nom);
                Serial.println(" -> CRAN - (CCW)");
            }
        }
        enc.debutPhaseMs = maintenant;
        return true;
    }

    return false;
}

// ============================================================================
// 6. SETUP & BOUCLE PRINCIPALE
// ============================================================================
void setup() {
    if (DEBUG_SERIAL) {
        Serial.begin(115200);
        while (!Serial && millis() < 2000) {}
        Serial.println("=== CommodoSimRacing Demarre ===");
    }

    // Initialisation des 6 entrées boutons en INPUT_PULLUP
    for (uint8_t i = 0; i < NB_BOUTONS; i++) {
        pinMode(boutons[i].pin, INPUT_PULLUP);
        bool initEtat = (digitalRead(boutons[i].pin) == LOW);
        boutons[i].etatStable = initEtat;
        boutons[i].dernierBrut = initEtat;
        boutons[i].dernierChangementMs = millis();
    }

    // Initialisation des 2 encodeurs EC11 en INPUT_PULLUP
    for (uint8_t i = 0; i < NB_ENCODEURS; i++) {
        pinMode(encodeurs[i].pinA, INPUT_PULLUP);
        pinMode(encodeurs[i].pinB, INPUT_PULLUP);
        uint8_t a = (digitalRead(encodeurs[i].pinA) == LOW) ? 1 : 0;
        uint8_t b = (digitalRead(encodeurs[i].pinB) == LOW) ? 1 : 0;
        encodeurs[i].dernierEtatAB = (a << 1) | b;
    }

    // Démarrage en mode envoi manuel (false) pour regrouper les changements en 1 seule trame USB
    Joystick.begin(false);

    // Envoi groupé de l'état initial des boutons (ex: si un commodo est déjà enclenché au démarrage)
    for (uint8_t i = 0; i < NB_BOUTONS; i++) {
        Joystick.setButton(boutons[i].joyBtnIndex, boutons[i].etatStable ? 1 : 0);
    }
    Joystick.sendState();
}

void loop() {
    unsigned long maintenant = millis();
    bool majNecessaire = false;

    // Lecture rapide des encodeurs quadrature à chaque itération (aucun delay bloquant)
    for (uint8_t i = 0; i < NB_ENCODEURS; i++) {
        lireEncodeur(encodeurs[i]);
        if (gererImpulsionsEncodeur(encodeurs[i], maintenant)) {
            majNecessaire = true;
        }
    }

    // Lecture anti-rebond des 4 KW12-3 et 2 poussoirs EC11
    if (mettreAJourBoutons(maintenant)) {
        majNecessaire = true;
    }

    // Envoi d'une unique trame USB HID uniquement si au moins un état a changé
    if (majNecessaire) {
        Joystick.sendState();
    }
}
