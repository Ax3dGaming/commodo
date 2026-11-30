FeatureScript 2411;
import(path : "onshape/std/common.fs", version : "2411.0");

/*
 * ============================================================================
 * CommodoSimRacing — Script paramétrique complet pour Onshape (FeatureScript 2411)
 * ============================================================================
 * Synchronisé 1-pour-1 avec le projet Python CadQuery (config.py).
 *
 * Mode d'emploi dans Onshape :
 *   1. Dans votre document Onshape, cliquez sur "+" -> "Create Feature Studio".
 *   2. Collez l'intégralité de ce fichier et cliquez sur "Commit".
 *   3. Ouvrez un Part Studio, cliquez sur l'icône de custom feature en haut à droite
 *      et ajoutez la fonction "CommodoSimRacing (Complet)".
 *   4. Modifiez n'importe quelle cote à la volée (entraxe G29, diamètre colonne,
 *      longueur des bras, angle d'actionnement, jeu d'impression FDM, mode assemblé/éclaté).
 *   5. Clic droit sur chaque pièce nommée (ou sur le Part Studio) -> Export STEP / STL.
 * ============================================================================
 */

export enum ModeAffichage
{
    annotation { "Name" : "Assemblé (position réelle)" }
    ASSEMBLE,
    annotation { "Name" : "Éclaté (vérification montage)" }
    ECLATE,
    annotation { "Name" : "Plateau impression 3D (pièces à plat)" }
    PLATEAU_FDM
}

// ============================================================================
// BORNES PARAMÉTRIQUES PERSONNALISÉES (SYNCHRONISÉES AVEC config.py)
// ============================================================================
const JEU_BOUNDS = { (millimeter) : [0.0, 0.2, 1.0] } as LengthBoundSpec;
const PAROI_BOUNDS = { (millimeter) : [2.0, 3.5, 8.0] } as LengthBoundSpec;
const CHANFREIN_BOUNDS = { (millimeter) : [0.0, 1.2, 3.0] } as LengthBoundSpec;
const COLONNE_BOUNDS = { (millimeter) : [20.0, 54.0, 110.0] } as LengthBoundSpec;
const G29_ENTRAXE_BOUNDS = { (millimeter) : [30.0, 68.0, 140.0] } as LengthBoundSpec;
const PLATINE_EP_BOUNDS = { (millimeter) : [4.0, 8.0, 20.0] } as LengthBoundSpec;
const BASE_LARG_BOUNDS = { (millimeter) : [76.0, 96.0, 160.0] } as LengthBoundSpec;
const BASE_PROF_BOUNDS = { (millimeter) : [26.0, 34.0, 60.0] } as LengthBoundSpec;
const BRAS_LONG_BOUNDS = { (millimeter) : [70.0, 120.0, 200.0] } as LengthBoundSpec;
const BRAS_SECTION_BOUNDS = { (millimeter) : [10.0, 14.5, 24.0] } as LengthBoundSpec;
const CANAL_FIL_BOUNDS = { (millimeter) : [3.0, 5.6, 10.0] } as LengthBoundSpec;
const MOLETTE_DIAM_BOUNDS = { (millimeter) : [16.0, 23.5, 36.0] } as LengthBoundSpec;
const MOLETTE_LONG_BOUNDS = { (millimeter) : [10.0, 18.0, 30.0] } as LengthBoundSpec;
const CAPOT_EP_BOUNDS = { (millimeter) : [3.0, 5.5, 12.0] } as LengthBoundSpec;
const M4_PASSAGE_BOUNDS = { (millimeter) : [3.8, 4.2, 5.0] } as LengthBoundSpec;
const M2_PASSAGE_BOUNDS = { (millimeter) : [1.8, 2.0, 2.6] } as LengthBoundSpec;
const PRO_MICRO_L_BOUNDS = { (millimeter) : [25.0, 33.0, 50.0] } as LengthBoundSpec;
const PRO_MICRO_W_BOUNDS = { (millimeter) : [14.0, 18.0, 30.0] } as LengthBoundSpec;
const KW12_L_BOUNDS = { (millimeter) : [15.0, 20.0, 30.0] } as LengthBoundSpec;
const KW12_H_BOUNDS = { (millimeter) : [6.0, 10.0, 16.0] } as LengthBoundSpec;
const KW12_EP_BOUNDS = { (millimeter) : [4.0, 6.0, 10.0] } as LengthBoundSpec;
const EC11_CORPS_BOUNDS = { (millimeter) : [9.0, 12.0, 18.0] } as LengthBoundSpec;
const EC11_AXE_L_BOUNDS = { (millimeter) : [10.0, 15.0, 25.0] } as LengthBoundSpec;
const ANGLE_BRAS_BOUNDS = { (degree) : [-25, 0, 25] } as AngleBoundSpec;
const COURSE_ANGLE_BOUNDS = { (degree) : [8, 16, 25] } as AngleBoundSpec;
const CANNELURES_BOUNDS = { (unitless) : [6, 16, 32] } as IntegerBoundSpec;

// ============================================================================
// FONCTION PRINCIPALE ONSHAPE
// ============================================================================
annotation { "Feature Type Name" : "CommodoSimRacing (Complet)" }
export const commodoSimRacing = defineFeature(function(context is Context, id is Id, definition is map)
precondition
{
    // --- 1. Affichage & Assemblage ---
    annotation { "Name" : "Mode d'affichage / mise en position" }
    definition.modeAffichage is ModeAffichage;

    annotation { "Name" : "Inclure composants électroniques de référence", "Default" : true }
    definition.inclureElectronique is boolean;

    annotation { "Name" : "Angle bras droit (essuie-glaces)" }
    isAngle(definition.angleBrasDroit, ANGLE_BRAS_BOUNDS);

    annotation { "Name" : "Angle bras gauche (clignotants)" }
    isAngle(definition.angleBrasGauche, ANGLE_BRAS_BOUNDS);

    // --- 2. Tolérances FDM & Visserie ---
    annotation { "Group Name" : "Tolérances FDM & Visserie M4/M2", "Collapsed By Default" : false }
    {
        annotation { "Name" : "Jeu d'impression FDM (jeu_impression)" }
        isLength(definition.jeuImpression, JEU_BOUNDS);

        annotation { "Name" : "Épaisseur des parois" }
        isLength(definition.epaisseurParoi, PAROI_BOUNDS);

        annotation { "Name" : "Chanfrein externe" }
        isLength(definition.chanfreinExt, CHANFREIN_BOUNDS);

        annotation { "Name" : "Diamètre passage M4 (hors jeu)" }
        isLength(definition.m4DiamPassage, M4_PASSAGE_BOUNDS);

        annotation { "Name" : "Utiliser inserts filetés M4 (sinon écrous hexa)" , "Default" : false }
        definition.m4UtiliseInserts is boolean;

        annotation { "Name" : "Diamètre trou M2 switchs KW12-3 (hors jeu)" }
        isLength(definition.m2DiamPassage, M2_PASSAGE_BOUNDS);
    }

    // --- 3. Volant Logitech G29 & Base Centrale ---
    annotation { "Group Name" : "Logitech G29, Platine & Base Centrale", "Collapsed By Default" : false }
    {
        annotation { "Name" : "Diamètre passage colonne" }
        isLength(definition.diamPassageColonne, COLONNE_BOUNDS);

        annotation { "Name" : "Entraxe fixation G29 (X)" }
        isLength(definition.g29EntraxeX, G29_ENTRAXE_BOUNDS);

        annotation { "Name" : "Épaisseur platine G29" }
        isLength(definition.platineEpaisseur, PLATINE_EP_BOUNDS);

        annotation { "Name" : "Largeur base centrale" }
        isLength(definition.baseLarg, BASE_LARG_BOUNDS);

        annotation { "Name" : "Profondeur boîtier (base & pivots)" }
        isLength(definition.baseProf, BASE_PROF_BOUNDS);

        annotation { "Name" : "Épaisseur des capots avant" }
        isLength(definition.capotEp, CAPOT_EP_BOUNDS);
    }

    // --- 4. Bras de Commodo & Molette EC11 ---
    annotation { "Group Name" : "Bras de Commodo, Came & Molette EC11", "Collapsed By Default" : false }
    {
        annotation { "Name" : "Longueur des bras (depuis pivot)" }
        isLength(definition.brasLongueur, BRAS_LONG_BOUNDS);

        annotation { "Name" : "Hauteur section bras" }
        isLength(definition.brasHautY, BRAS_SECTION_BOUNDS);

        annotation { "Name" : "Canal interne fils 28 AWG" }
        isLength(definition.brasCanalFil, CANAL_FIL_BOUNDS);

        annotation { "Name" : "Course nominale d'actionnement" }
        isAngle(definition.brasCourseAngle, COURSE_ANGLE_BOUNDS);

        annotation { "Name" : "Diamètre extérieur molette EC11" }
        isLength(definition.moletteDiamExt, MOLETTE_DIAM_BOUNDS);

        annotation { "Name" : "Longueur molette EC11" }
        isLength(definition.moletteLong, MOLETTE_LONG_BOUNDS);

        annotation { "Name" : "Nombre de cannelures molette" }
        isInteger(definition.moletteNbCannelures, CANNELURES_BOUNDS);
    }

    // --- 5. Composants Électroniques de Référence ---
    annotation { "Group Name" : "Cotes Électronique (Pro Micro, KW12-3, EC11)", "Collapsed By Default" : true }
    {
        annotation { "Name" : "Pro Micro : longueur PCB" }
        isLength(definition.proMicroLong, PRO_MICRO_L_BOUNDS);

        annotation { "Name" : "Pro Micro : largeur PCB" }
        isLength(definition.proMicroLarg, PRO_MICRO_W_BOUNDS);

        annotation { "Name" : "KW12-3 : longueur corps" }
        isLength(definition.kw12Long, KW12_L_BOUNDS);

        annotation { "Name" : "KW12-3 : hauteur corps" }
        isLength(definition.kw12Haut, KW12_H_BOUNDS);

        annotation { "Name" : "KW12-3 : épaisseur corps" }
        isLength(definition.kw12Ep, KW12_EP_BOUNDS);

        annotation { "Name" : "EC11 : largeur corps carré" }
        isLength(definition.ec11CorpsLarg, EC11_CORPS_BOUNDS);

        annotation { "Name" : "EC11 : longueur axe (au-delà du canon M7)" }
        isLength(definition.ec11AxeLong, EC11_AXE_L_BOUNDS);
    }
}
{
    // Construction du dictionnaire centralisé (équivalent exact de config.py)
    var cfg = buildConfig(definition);

    // Dictionnaire conservant les Query de chaque corps généré pour la mise en position
    var bodies = {};

    // ------------------------------------------------------------------------
    // 1. GÉNÉRATION DES PIÈCES MÉCANIQUES
    // ------------------------------------------------------------------------
    bodies.platineG29 = creerPlatineG29(context, id + "platineG29", cfg);
    nommerEtColorer(context, bodies.platineG29, "Platine_G29", color(0.32, 0.34, 0.38));

    bodies.baseCentrale = creerBaseCentrale(context, id + "baseCentrale", cfg);
    nommerEtColorer(context, bodies.baseCentrale, "Base_Centrale", color(0.14, 0.14, 0.16));

    bodies.capotBase = creerCapotBase(context, id + "capotBase", cfg);
    nommerEtColorer(context, bodies.capotBase, "Capot_Base", color(0.24, 0.25, 0.28));

    bodies.supportPivotD = creerSupportPivotDroit(context, id + "supportPivotD", cfg);
    nommerEtColorer(context, bodies.supportPivotD, "Support_Pivot_Droit", color(0.14, 0.14, 0.16));

    bodies.supportPivotG = mirroirYZ(context, id + "supportPivotG", bodies.supportPivotD);
    nommerEtColorer(context, bodies.supportPivotG, "Support_Pivot_Gauche", color(0.14, 0.14, 0.16));

    bodies.capotPivotD = creerCapotPivotDroit(context, id + "capotPivotD", cfg);
    nommerEtColorer(context, bodies.capotPivotD, "Capot_Pivot_Droit", color(0.24, 0.25, 0.28));

    bodies.capotPivotG = mirroirYZ(context, id + "capotPivotG", bodies.capotPivotD);
    nommerEtColorer(context, bodies.capotPivotG, "Capot_Pivot_Gauche", color(0.24, 0.25, 0.28));

    // Bras de commodo droit (construit dans son repère pivot puis placé en position réelle)
    bodies.brasD = creerBrasCommodoDroit(context, id + "brasD", cfg);
    nommerEtColorer(context, bodies.brasD, "Bras_Commodo_Droit", color(0.14, 0.14, 0.16));

    bodies.brasG = mirroirYZ(context, id + "brasG", bodies.brasD);
    nommerEtColorer(context, bodies.brasG, "Bras_Commodo_Gauche", color(0.14, 0.14, 0.16));

    // Molettes rotatives EC11 (droite et gauche)
    bodies.moletteD = creerMoletteEC11(context, id + "moletteD", cfg);
    nommerEtColorer(context, bodies.moletteD, "Molette_EC11_Droit", color(0.80, 0.16, 0.16));

    bodies.moletteG = mirroirYZ(context, id + "moletteG", bodies.moletteD);
    nommerEtColorer(context, bodies.moletteG, "Molette_EC11_Gauche", color(0.80, 0.16, 0.16));

    // Trappes arrière EC11 (droite et gauche)
    bodies.capotEC11D = creerCapotEC11(context, id + "capotEC11D", cfg);
    nommerEtColorer(context, bodies.capotEC11D, "Capot_EC11_Droit", color(0.24, 0.25, 0.28));

    bodies.capotEC11G = mirroirYZ(context, id + "capotEC11G", bodies.capotEC11D);
    nommerEtColorer(context, bodies.capotEC11G, "Capot_EC11_Gauche", color(0.24, 0.25, 0.28));

    // ------------------------------------------------------------------------
    // 2. GÉNÉRATION DES COMPOSANTS ÉLECTRONIQUES DE RÉFÉRENCE
    // ------------------------------------------------------------------------
    if (definition.inclureElectronique)
    {
        bodies.proMicro = creerArduinoProMicro(context, id + "proMicro", cfg);
        nommerEtColorer(context, bodies.proMicro, "Ref_Arduino_Pro_Micro", color(0.08, 0.32, 0.65));

        bodies.kw12DH = creerSwitchKW12(context, id + "kw12DH", cfg);
        nommerEtColorer(context, bodies.kw12DH, "Ref_Switch_KW12_Droit_Haut", color(0.20, 0.20, 0.22));

        bodies.kw12DB = copierEtTransformer(
            context, id + "kw12DB", bodies.kw12DH,
            rotationAround(line(WORLD_ORIGIN, X_DIRECTION), 180 * degree)
        );
        nommerEtColorer(context, bodies.kw12DB, "Ref_Switch_KW12_Droit_Bas", color(0.20, 0.20, 0.22));

        bodies.kw12GH = copierEtTransformer(
            context, id + "kw12GH", bodies.kw12DH,
            rotationAround(line(WORLD_ORIGIN, Y_DIRECTION), 180 * degree)
        );
        nommerEtColorer(context, bodies.kw12GH, "Ref_Switch_KW12_Gauche_Haut", color(0.20, 0.20, 0.22));

        bodies.kw12GB = copierEtTransformer(
            context, id + "kw12GB", bodies.kw12DH,
            rotationAround(line(WORLD_ORIGIN, Z_DIRECTION), 180 * degree)
        );
        nommerEtColorer(context, bodies.kw12GB, "Ref_Switch_KW12_Gauche_Bas", color(0.20, 0.20, 0.22));

        bodies.ec11D = creerEncodeurEC11(context, id + "ec11D", cfg);
        nommerEtColorer(context, bodies.ec11D, "Ref_Encodeur_EC11_Droit", color(0.72, 0.74, 0.78));

        bodies.ec11G = mirroirYZ(context, id + "ec11G", bodies.ec11D);
        nommerEtColorer(context, bodies.ec11G, "Ref_Encodeur_EC11_Gauche", color(0.72, 0.74, 0.78));
    }

    // ------------------------------------------------------------------------
    // 3. MISE EN POSITION / ASSEMBLAGE DANS LE PART STUDIO
    // ------------------------------------------------------------------------
    assemblerEtPositionner(context, id + "assemblage", bodies, cfg, definition);
});

// ============================================================================
// CONSTRUCTION DE LA CONFIGURATION PARAMÉTRIQUE CENTRALISÉE
// ============================================================================
function buildConfig(definition is map) returns map
{
    var jeu = definition.jeuImpression;
    var paroi = definition.epaisseurParoi;
    var baseLarg = definition.baseLarg;
    var pivotXInt = baseLarg / 2;
    var pivotLarg = 57 * millimeter;
    var pivotXExt = pivotXInt + pivotLarg;
    var pivotCentreX = pivotXInt + 34 * millimeter;

    return {
        "jeu" : jeu,
        "jeuPivotAxial" : 0.25 * millimeter,
        "paroi" : paroi,
        "chanfreinExt" : definition.chanfreinExt,
        "chanfreinInt" : 0.6 * millimeter,

        // Visserie M4 & M2
        "m4Trou" : definition.m4DiamPassage + jeu,
        "m4Lamage" : 7.4 * millimeter + jeu,
        "m4HautTete" : 4.2 * millimeter,
        "m4EcrouAF" : 7.0 * millimeter + jeu,
        "m4EcrouEp" : 3.4 * millimeter,
        "m4UtiliseInserts" : definition.m4UtiliseInserts,
        "m4DiamInsert" : 5.6 * millimeter,
        "m4ProfInsert" : 6.0 * millimeter,
        "m2Trou" : definition.m2DiamPassage + jeu,
        "m2EcrouAF" : 4.0 * millimeter + jeu,
        "m2EcrouEp" : 1.8 * millimeter,

        // G29 & Platine
        "diamColonne" : definition.diamPassageColonne,
        "platineEp" : definition.platineEpaisseur,
        "platineLarg" : baseLarg + 18 * millimeter,
        "platineHautHaut" : 56 * millimeter,
        "platineHautBas" : 68 * millimeter,
        "platineCollierDiamExt" : definition.diamPassageColonne + 12 * millimeter,
        "platineCollierProf" : 5 * millimeter,
        "g29EntraxeX" : definition.g29EntraxeX,
        "g29PosYHaut" : 46 * millimeter,
        "g29PosYBas" : -56 * millimeter,
        "g29DiamTrou" : 6.2 * millimeter,
        "g29OblongCourse" : 6.0 * millimeter,
        "basePlatineM4X" : 32 * millimeter,
        "basePlatineM4Y" : 34 * millimeter,

        // Base centrale
        "baseLarg" : baseLarg,
        "baseHautHaut" : 48 * millimeter,
        "baseHautBas" : 68 * millimeter,
        "baseProf" : definition.baseProf,
        "baseFondEp" : 6 * millimeter,
        "oreilleLarg" : 12.5 * millimeter,
        "oreilleHaut" : 52 * millimeter,
        "oreilleEp" : 8 * millimeter,
        "oreilleM4X" : pivotXInt + 6.5 * millimeter,
        "oreilleM4Y" : 18 * millimeter,
        "capotBaseM4X" : baseLarg / 2 - 7 * millimeter,
        "capotBaseM4YHaut" : 41 * millimeter,
        "capotBaseM4YBas" : -61 * millimeter,
        "proMicroPosY" : -48 * millimeter,
        "proMicroPosZ" : 7.5 * millimeter,

        // Supports pivot & KW12-3
        "pivotXInt" : pivotXInt,
        "pivotXExt" : pivotXExt,
        "pivotDemiHaut" : 38 * millimeter,
        "pivotProf" : definition.baseProf,
        "pivotFondEp" : 6 * millimeter,
        "pivotCentreX" : pivotCentreX,
        "pivotZMilieu" : definition.baseProf / 2 + 3 * millimeter,
        "pivotBrideEp" : 6 * millimeter,
        "capotPivotM4XInt" : pivotXInt + 7 * millimeter,
        "capotPivotM4XExt" : pivotXExt - 6 * millimeter,
        "capotPivotM4Y" : 31.5 * millimeter,
        "kw12PosX" : pivotCentreX - 6 * millimeter,
        "kw12PosY" : 24 * millimeter,
        "crantageRayon" : 18.5 * millimeter,
        "crantageProfCran" : 1.6 * millimeter,
        "crantageAngleCran" : definition.brasCourseAngle,
        "ressortDiam" : 5.4 * millimeter,

        // Bras, came & EC11
        "brasLongueur" : definition.brasLongueur,
        "brasHautY" : definition.brasHautY,
        "brasEpZ" : 15 * millimeter,
        "brasCanalFil" : definition.brasCanalFil,
        "brasCourseAngle" : definition.brasCourseAngle,
        "moyeuDiamExt" : 16 * millimeter,
        "cameRayonBase" : 17.5 * millimeter,
        "cameRayonLobe" : 21.2 * millimeter,
        "cameAngleLobe" : 32 * degree,
        "cameEpZ" : 10 * millimeter,
        "teteEC11Diam" : 25 * millimeter,
        "teteEC11Long" : 24 * millimeter,
        "teteEC11ParoiAvant" : 3 * millimeter,

        // Molette & Capots
        "moletteDiamExt" : definition.moletteDiamExt,
        "moletteLong" : definition.moletteLong,
        "moletteNbCannelures" : definition.moletteNbCannelures,
        "moletteProfCannelure" : 1.0 * millimeter,
        "moletteLamageDiam" : 13 * millimeter,
        "moletteLamageProf" : 4.5 * millimeter,
        "capotEp" : definition.capotEp,

        // Électronique
        "proMicroLong" : definition.proMicroLong,
        "proMicroLarg" : definition.proMicroLarg,
        "proMicroEp" : 1.6 * millimeter,
        "proMicroUsbLarg" : 9.0 * millimeter,
        "proMicroUsbLong" : 7.5 * millimeter,
        "proMicroUsbHaut" : 3.4 * millimeter,
        "proMicroUsbDepass" : 1.5 * millimeter,
        "kw12Long" : definition.kw12Long,
        "kw12Haut" : definition.kw12Haut,
        "kw12Ep" : definition.kw12Ep,
        "kw12EntraxeM2" : 9.5 * millimeter,
        "kw12TrouDistFond" : 2.5 * millimeter,
        "kw12TrouDiam" : 2.2 * millimeter,
        "kw12LevierLong" : 17.0 * millimeter,
        "kw12GaletDiam" : 4.0 * millimeter,
        "kw12GaletEp" : 2.0 * millimeter,
        "ec11CorpsLarg" : definition.ec11CorpsLarg,
        "ec11CorpsHaut" : definition.ec11CorpsLarg,
        "ec11CorpsProf" : 6.5 * millimeter,
        "ec11CanonDiam" : 7.0 * millimeter,
        "ec11CanonLong" : 7.0 * millimeter,
        "ec11AxeDiam" : 6.0 * millimeter,
        "ec11AxeLong" : definition.ec11AxeLong,
        "ec11MeplatEp" : 4.5 * millimeter,
        "ec11MeplatLong" : 10.0 * millimeter,
        "ec11BrocheLong" : 4.0 * millimeter
    };
}

// ============================================================================
// UTILITAIRES GÉOMÉTRIQUES FEATURESCRIPT
// ============================================================================
function nommerEtColorer(context is Context, body is Query, nom is string, col is Color)
{
    setProperty(context, {
        "entities" : body,
        "propertyType" : PropertyType.NAME,
        "value" : nom
    });
    setProperty(context, {
        "entities" : body,
        "propertyType" : PropertyType.APPEARANCE,
        "value" : col
    });
}

function mirroirYZ(context is Context, id is Id, body is Query) returns Query
{
    opPattern(context, id, {
        "entities" : body,
        "transforms" : [mirrorAcross(plane(WORLD_ORIGIN, X_DIRECTION))],
        "instanceNames" : ["gauche"]
    });
    return qCreatedBy(id, EntityType.BODY);
}

function copierEtTransformer(context is Context, id is Id, body is Query, tf is Transform) returns Query
{
    opPattern(context, id, {
        "entities" : body,
        "transforms" : [tf],
        "instanceNames" : ["copie"]
    });
    return qCreatedBy(id, EntityType.BODY);
}

function creerBoiteCentre(context is Context, id is Id, cx is ValueWithUnits, cy is ValueWithUnits,
                          lx is ValueWithUnits, ly is ValueWithUnits,
                          z0 is ValueWithUnits, z1 is ValueWithUnits) returns Query
{
    fCuboid(context, id, {
        "corner1" : vector(cx - lx / 2, cy - ly / 2, z0),
        "corner2" : vector(cx + lx / 2, cy + ly / 2, z1)
    });
    return qCreatedBy(id, EntityType.BODY);
}

function creerCylindreZ(context is Context, id is Id, cx is ValueWithUnits, cy is ValueWithUnits,
                        diam is ValueWithUnits, z0 is ValueWithUnits, z1 is ValueWithUnits) returns Query
{
    fCylinder(context, id, {
        "bottomCenter" : vector(cx, cy, z0),
        "topCenter" : vector(cx, cy, z1),
        "radius" : diam / 2
    });
    return qCreatedBy(id, EntityType.BODY);
}

function creerCylindreX(context is Context, id is Id, x0 is ValueWithUnits, x1 is ValueWithUnits,
                        cy is ValueWithUnits, cz is ValueWithUnits, diam is ValueWithUnits) returns Query
{
    fCylinder(context, id, {
        "bottomCenter" : vector(x0, cy, cz),
        "topCenter" : vector(x1, cy, cz),
        "radius" : diam / 2
    });
    return qCreatedBy(id, EntityType.BODY);
}

function creerHexagoneZ(context is Context, id is Id, cx is ValueWithUnits, cy is ValueWithUnits,
                        surplat is ValueWithUnits, z0 is ValueWithUnits, z1 is ValueWithUnits) returns Query
{
    var sk = newSketchOnPlane(context, id + "sk", {
        "sketchPlane" : plane(vector(0 * millimeter, 0 * millimeter, z0), Z_DIRECTION, X_DIRECTION)
    });
    var rCirc = surplat / sqrt(3);
    skRegularPolygon(sk, "hex", {
        "center" : vector(cx, cy),
        "firstVertex" : vector(cx + rCirc, cy),
        "sides" : 6
    });
    skSolve(sk);
    opExtrude(context, id + "ext", {
        "entities" : qSketchRegion(id + "sk"),
        "direction" : Z_DIRECTION,
        "endBound" : BoundingType.BLIND,
        "endDepth" : z1 - z0
    });
    opDeleteBodies(context, id + "delSk", { "entities" : qCreatedBy(id + "sk", EntityType.BODY) });
    return qCreatedBy(id + "ext", EntityType.BODY);
}

function unir(context is Context, id is Id, corps is array)
{
    opBoolean(context, id, {
        "tools" : qUnion(corps),
        "operationType" : BooleanOperationType.UNION
    });
}

function soustraire(context is Context, id is Id, cible is Query, outils is array)
{
    opBoolean(context, id, {
        "targets" : cible,
        "tools" : qUnion(outils),
        "operationType" : BooleanOperationType.SUBTRACTION
    });
}

function chanfreinSafe(context is Context, id is Id, aretes is Query, dist is ValueWithUnits)
{
    if (dist <= 0.05 * millimeter)
        return;
    try silent
    {
        opChamfer(context, id, {
            "entities" : aretes,
            "chamferType" : ChamferType.EQUAL_OFFSETS,
            "width" : dist
        });
    }
}

function creerLogementEcrouOuInsertM4Z(context is Context, id is Id, x is ValueWithUnits, y is ValueWithUnits,
                                       cfg is map, zFace is ValueWithUnits, dir is number) returns Query
{
    if (cfg.m4UtiliseInserts)
    {
        var z0 = (dir > 0) ? zFace : (zFace - cfg.m4ProfInsert);
        var z1 = (dir > 0) ? (zFace + cfg.m4ProfInsert) : zFace;
        return creerCylindreZ(context, id, x, y, cfg.m4DiamInsert, z0, z1);
    }
    else
    {
        var z0 = (dir > 0) ? zFace : (zFace - cfg.m4EcrouEp);
        var z1 = (dir > 0) ? (zFace + cfg.m4EcrouEp) : zFace;
        return creerHexagoneZ(context, id, x, y, cfg.m4EcrouAF, z0, z1);
    }
}

function creerOblongX(context is Context, id is Id, cx is ValueWithUnits, cy is ValueWithUnits,
                      diam is ValueWithUnits, course is ValueWithUnits,
                      z0 is ValueWithUnits, z1 is ValueWithUnits) returns Query
{
    var b = creerBoiteCentre(context, id + "b", cx, cy, course, diam, z0, z1);
    var c1 = creerCylindreZ(context, id + "c1", cx - course / 2, cy, diam, z0, z1);
    var c2 = creerCylindreZ(context, id + "c2", cx + course / 2, cy, diam, z0, z1);
    unir(context, id + "u", [b, c1, c2]);
    return b;
}

// ============================================================================
// PIÈCE 1 : PLATINE MODULABLE LOGITECH G29
// ============================================================================
function creerPlatineG29(context is Context, id is Id, cfg is map) returns Query
{
    var ep = cfg.platineEp;
    var hTot = cfg.platineHautHaut + cfg.platineHautBas;
    var yCtr = 0.5 * (cfg.platineHautHaut - cfg.platineHautBas);

    var plaque = creerBoiteCentre(context, id + "plaque", 0 * millimeter, yCtr, cfg.platineLarg, hTot, -ep, 0 * millimeter);
    chanfreinSafe(context, id + "chV", qParallelEdges(qOwnedByBody(plaque, EntityType.EDGE), Z_DIRECTION), 5 * millimeter);

    // Bague de centrage arrière G29
    var collier = creerCylindreZ(context, id + "collier", 0 * millimeter, 0 * millimeter,
                                 cfg.platineCollierDiamExt, -ep - cfg.platineCollierProf, -ep + 0.5 * millimeter);
    unir(context, id + "uCol", [plaque, collier]);

    var outils = [];
    // Passage colonne
    outils = append(outils, creerCylindreZ(context, id + "col", 0 * millimeter, 0 * millimeter,
                                           cfg.diamColonne, -ep - cfg.platineCollierProf - 1 * millimeter, 1 * millimeter));

    // 4 vis M4 + logements écrous/inserts côté -Z (interface Base Centrale)
    var m4Pts = [
        [-cfg.basePlatineM4X, cfg.basePlatineM4Y],
        [cfg.basePlatineM4X, cfg.basePlatineM4Y],
        [-cfg.basePlatineM4X, -cfg.basePlatineM4Y],
        [cfg.basePlatineM4X, -cfg.basePlatineM4Y]
    ];
    for (var i = 0; i < size(m4Pts); i += 1)
    {
        outils = append(outils, creerCylindreZ(context, id + ("m4_" ~ i), m4Pts[i][0], m4Pts[i][1],
                                               cfg.m4Trou, -ep - 1 * millimeter, 1 * millimeter));
        outils = append(outils, creerLogementEcrouOuInsertM4Z(context, id + ("ec_" ~ i), m4Pts[i][0], m4Pts[i][1],
                                                              cfg, -ep - 0.1 * millimeter, 1));
    }

    // 4 trous oblongs de fixation G29
    var dxG29 = cfg.g29EntraxeX / 2;
    var g29Pts = [
        [-dxG29, cfg.g29PosYHaut],
        [dxG29, cfg.g29PosYHaut],
        [-dxG29, cfg.g29PosYBas],
        [dxG29, cfg.g29PosYBas]
    ];
    for (var i = 0; i < size(g29Pts); i += 1)
    {
        outils = append(outils, creerOblongX(context, id + ("g29_" ~ i), g29Pts[i][0], g29Pts[i][1],
                                             cfg.g29DiamTrou, cfg.g29OblongCourse, -ep - 1 * millimeter, 1 * millimeter));
    }

    soustraire(context, id + "cut", plaque, outils);
    return plaque;
}

// ============================================================================
// PIÈCE 2 : BASE CENTRALE (BOÎTIER PRINCIPAL + LOGEMENT PRO MICRO)
// ============================================================================
function creerBaseCentrale(context is Context, id is Id, cfg is map) returns Query
{
    var W = cfg.baseLarg;
    var hTot = cfg.baseHautHaut + cfg.baseHautBas;
    var yCtr = 0.5 * (cfg.baseHautHaut - cfg.baseHautBas);
    var Ztot = cfg.baseProf;
    var fond = cfg.baseFondEp;
    var paroi = cfg.paroi;
    var jeu = cfg.jeu;

    // 1. Bloc principal + chanfreins verticaux
    var corps = creerBoiteCentre(context, id + "bloc", 0 * millimeter, yCtr, W, hTot, 0 * millimeter, Ztot);
    chanfreinSafe(context, id + "chV", qParallelEdges(qOwnedByBody(corps, EntityType.EDGE), Z_DIRECTION), 3 * millimeter);

    // 2. Oreilles latérales M4 pour supports de pivot
    var orG = creerBoiteCentre(context, id + "orG", -(W / 2 + cfg.oreilleLarg / 2 - 1 * millimeter), 0 * millimeter,
                               cfg.oreilleLarg + 2 * millimeter, cfg.oreilleHaut, 0 * millimeter, cfg.oreilleEp);
    var orD = creerBoiteCentre(context, id + "orD", (W / 2 + cfg.oreilleLarg / 2 - 1 * millimeter), 0 * millimeter,
                               cfg.oreilleLarg + 2 * millimeter, cfg.oreilleHaut, 0 * millimeter, cfg.oreilleEp);
    unir(context, id + "uOr", [corps, orG, orD]);

    // 3. Cavité électronique inférieure & canaux latéraux
    var rColExt = cfg.diamColonne / 2 + paroi;
    var cavYMax = -rColExt;
    var cavYMin = -cfg.baseHautBas + paroi;
    var cavBas = creerBoiteCentre(context, id + "cavBas", 0 * millimeter, 0.5 * (cavYMax + cavYMin),
                                  W - 2 * paroi, cavYMax - cavYMin, fond, Ztot + 1 * millimeter);

    var canalXInt = rColExt + 3 * millimeter;
    var canalXExt = W / 2 - paroi;
    var canalW = max(2 * millimeter, canalXExt - canalXInt);
    var canalCX = 0.5 * (canalXInt + canalXExt);
    var canG = creerBoiteCentre(context, id + "canG", -canalCX, 0.5 * (cavYMax - 2 * millimeter + 14 * millimeter),
                                canalW, 14 * millimeter - (cavYMax - 2 * millimeter), 12 * millimeter, Ztot + 1 * millimeter);
    var canD = creerBoiteCentre(context, id + "canD", canalCX, 0.5 * (cavYMax - 2 * millimeter + 14 * millimeter),
                                canalW, 14 * millimeter - (cavYMax - 2 * millimeter), 12 * millimeter, Ztot + 1 * millimeter);
    soustraire(context, id + "cutCav", corps, [cavBas, canG, canD]);

    // 4. Bossages d'angle M4 inférieurs + berceau Arduino Pro Micro
    var ajouts = [corps];
    ajouts = append(ajouts, creerCylindreZ(context, id + "bBasG", -cfg.capotBaseM4X, cfg.capotBaseM4YBas,
                                           11 * millimeter, fond - 0.5 * millimeter, Ztot));
    ajouts = append(ajouts, creerCylindreZ(context, id + "bBasD", cfg.capotBaseM4X, cfg.capotBaseM4YBas,
                                           11 * millimeter, fond - 0.5 * millimeter, Ztot));

    // Rails + guides Arduino Pro Micro
    var pmW = cfg.proMicroLarg;
    var pmL = cfg.proMicroLong;
    var pmY = cfg.proMicroPosY;
    var pmZ = cfg.proMicroPosZ;
    var guideEp = 2.2 * millimeter;
    for (var s in [-1, 1])
    {
        var tag = (s < 0) ? "G" : "D";
        ajouts = append(ajouts, creerBoiteCentre(context, id + ("rail" ~ tag), s * (pmW / 2 - 4.5 * millimeter), pmY,
                                                 2.0 * millimeter, pmL - 2 * millimeter, fond - 0.5 * millimeter, pmZ));
        ajouts = append(ajouts, creerBoiteCentre(context, id + ("guide" ~ tag), s * (pmW / 2 + jeu + guideEp / 2), pmY,
                                                 guideEp, pmL - 2 * millimeter, fond - 0.5 * millimeter, pmZ + 5.5 * millimeter));
    }
    ajouts = append(ajouts, creerBoiteCentre(context, id + "buteePM", 0 * millimeter, pmY + pmL / 2 + jeu + 1.2 * millimeter,
                                             pmW + 2 * (jeu + guideEp), 2.4 * millimeter, fond - 0.5 * millimeter, pmZ + 5.5 * millimeter));
    unir(context, id + "uAj", ajouts);

    // 5. Découpes fonctionnelles (colonne, fenêtre USB, fenêtres câbles, trous M4)
    var outils = [];
    outils = append(outils, creerCylindreZ(context, id + "col", 0 * millimeter, 0 * millimeter,
                                           cfg.diamColonne, -1 * millimeter, Ztot + 1 * millimeter));
    // Fenêtre USB inférieure
    outils = append(outils, creerBoiteCentre(context, id + "usb", 0 * millimeter, -cfg.baseHautBas + paroi / 2,
                                             14 * millimeter, paroi + 2 * millimeter, pmZ - 0.5 * millimeter, pmZ + 9 * millimeter));
    // Fenêtres latérales de passage câbles
    outils = append(outils, creerBoiteCentre(context, id + "filG", -(W / 2 - paroi / 2), 0 * millimeter,
                                             paroi + 2 * millimeter, 16 * millimeter, 14 * millimeter, 26 * millimeter));
    outils = append(outils, creerBoiteCentre(context, id + "filD", (W / 2 - paroi / 2), 0 * millimeter,
                                             paroi + 2 * millimeter, 16 * millimeter, 14 * millimeter, 26 * millimeter));

    // 4 vis M4 Base <-> Platine (+ puits d'accès sur les 2 supérieures)
    var platPts = [
        [-cfg.basePlatineM4X, cfg.basePlatineM4Y],
        [cfg.basePlatineM4X, cfg.basePlatineM4Y],
        [-cfg.basePlatineM4X, -cfg.basePlatineM4Y],
        [cfg.basePlatineM4X, -cfg.basePlatineM4Y]
    ];
    for (var i = 0; i < size(platPts); i += 1)
    {
        outils = append(outils, creerCylindreZ(context, id + ("pl_" ~ i), platPts[i][0], platPts[i][1],
                                               cfg.m4Trou, -1 * millimeter, Ztot + 1 * millimeter));
        if (i < 2)
        {
            outils = append(outils, creerCylindreZ(context, id + ("plPuits_" ~ i), platPts[i][0], platPts[i][1],
                                                   cfg.m4Lamage + 2.6 * millimeter, fond + 2 * millimeter, Ztot + 1 * millimeter));
        }
    }

    // 4 vis M4 Oreilles <-> Supports Pivot + logements écrous/inserts côté arrière (Z = 0)
    var orPts = [
        [-cfg.oreilleM4X, cfg.oreilleM4Y],
        [-cfg.oreilleM4X, -cfg.oreilleM4Y],
        [cfg.oreilleM4X, cfg.oreilleM4Y],
        [cfg.oreilleM4X, -cfg.oreilleM4Y]
    ];
    for (var i = 0; i < size(orPts); i += 1)
    {
        outils = append(outils, creerCylindreZ(context, id + ("orM4_" ~ i), orPts[i][0], orPts[i][1],
                                               cfg.m4Trou, -1 * millimeter, cfg.oreilleEp + 1 * millimeter));
        outils = append(outils, creerLogementEcrouOuInsertM4Z(context, id + ("orEc_" ~ i), orPts[i][0], orPts[i][1],
                                                              cfg, -0.1 * millimeter, 1));
    }

    // 4 vis M4 Capot Base + fentes écrous M4 (ou inserts)
    var capPts = [
        [-cfg.capotBaseM4X, cfg.capotBaseM4YHaut, -1],
        [cfg.capotBaseM4X, cfg.capotBaseM4YHaut, 1],
        [-cfg.capotBaseM4X, cfg.capotBaseM4YBas, 1],
        [cfg.capotBaseM4X, cfg.capotBaseM4YBas, -1]
    ];
    for (var i = 0; i < size(capPts); i += 1)
    {
        var bx = capPts[i][0];
        var by = capPts[i][1];
        var dirSlot = capPts[i][2];
        outils = append(outils, creerCylindreZ(context, id + ("cbM4_" ~ i), bx, by,
                                               cfg.m4Trou, Ztot - 14 * millimeter, Ztot + 1 * millimeter));
        if (cfg.m4UtiliseInserts)
        {
            outils = append(outils, creerLogementEcrouOuInsertM4Z(context, id + ("cbIns_" ~ i), bx, by, cfg, Ztot + 0.1 * millimeter, -1));
        }
        else
        {
            var zNut = Ztot - 10 * millimeter;
            var hSlot = cfg.m4EcrouEp + 0.2 * millimeter;
            outils = append(outils, creerHexagoneZ(context, id + ("cbHex_" ~ i), bx, by, cfg.m4EcrouAF, zNut, zNut + hSlot));
            outils = append(outils, creerBoiteCentre(context, id + ("cbSl_" ~ i), bx + dirSlot * 4.5 * millimeter, by,
                                                     9 * millimeter, cfg.m4EcrouAF, zNut, zNut + hSlot));
        }
    }

    soustraire(context, id + "cutAll", corps, outils);
    return corps;
}

// ============================================================================
// PIÈCE 3 : SUPPORT DE PIVOT DROIT (MIROIR YZ POUR LE GAUCHE)
// ============================================================================
function creerSupportPivotDroit(context is Context, id is Id, cfg is map) returns Query
{
    var xInt = cfg.pivotXInt;
    var xExt = cfg.pivotXExt;
    var larg = xExt - xInt;
    var cx = 0.5 * (xInt + xExt);
    var haut = 2 * cfg.pivotDemiHaut;
    var Ztot = cfg.pivotProf;
    var fond = cfg.pivotFondEp;
    var paroi = cfg.paroi;
    var jeu = cfg.jeu;

    // 1. Boîtier extérieur
    var boitier = creerBoiteCentre(context, id + "bloc", cx, 0 * millimeter, larg, haut, 0 * millimeter, Ztot);
    chanfreinSafe(context, id + "chV", qParallelEdges(qOwnedByBody(boitier, EntityType.EDGE), Z_DIRECTION), 2.5 * millimeter);

    // 2. Emboîtement sur l'oreille de base_centrale + cavité interne
    var orXMax = xInt + cfg.oreilleLarg + jeu;
    var zBrideTop = cfg.oreilleEp + cfg.pivotBrideEp;
    var decOr = creerBoiteCentre(context, id + "decOr", 0.5 * (xInt - 0.5 * millimeter + orXMax), 0 * millimeter,
                                 orXMax - (xInt - 0.5 * millimeter), cfg.oreilleHaut + 2 * jeu,
                                 -0.5 * millimeter, cfg.oreilleEp + jeu);
    var cav1 = creerBoiteCentre(context, id + "cav1", 0.5 * (orXMax + xExt - paroi), 0 * millimeter,
                                (xExt - paroi) - orXMax, haut - 2 * paroi, fond, Ztot + 1 * millimeter);
    var cav2 = creerBoiteCentre(context, id + "cav2", 0.5 * (xInt + paroi + orXMax + 0.5 * millimeter), 0 * millimeter,
                                (orXMax + 0.5 * millimeter) - (xInt + paroi), haut - 2 * paroi, zBrideTop, Ztot + 1 * millimeter);
    soustraire(context, id + "cutCav", boitier, [decOr, cav1, cav2]);

    // 3. Bossages M4 capot, plots surélevés KW12-3, et mécanisme de crantage intégré
    var ajouts = [boitier];
    var capPts = [
        [cfg.capotPivotM4XInt, cfg.capotPivotM4Y],
        [cfg.capotPivotM4XInt, -cfg.capotPivotM4Y],
        [cfg.capotPivotM4XExt, cfg.capotPivotM4Y],
        [cfg.capotPivotM4XExt, -cfg.capotPivotM4Y]
    ];
    for (var i = 0; i < size(capPts); i += 1)
    {
        ajouts = append(ajouts, creerCylindreZ(context, id + ("bCap_" ~ i), capPts[i][0], capPts[i][1],
                                               10.4 * millimeter, fond - 0.5 * millimeter, Ztot));
    }

    // Plots surélevés KW12-3 (centrage du switch sur pivotZMilieu)
    var zSiege = cfg.pivotZMilieu - cfg.kw12Ep / 2;
    for (var s in [-1, 1])
    {
        var tag = (s < 0) ? "B" : "H";
        ajouts = append(ajouts, creerBoiteCentre(context, id + ("plotKW_" ~ tag), cfg.kw12PosX, s * cfg.kw12PosY,
                                                 cfg.kw12Long + 1 * millimeter, cfg.kw12Haut + 0.6 * millimeter,
                                                 fond - 0.5 * millimeter, zSiege));
    }

    // Mécanisme de crantage (piliers + lame flexible FDM + support ressort Ø5 mm)
    var nezX = cfg.pivotCentreX - cfg.crantageRayon + 0.6 * millimeter;
    var zCrBas = cfg.pivotZMilieu - cfg.cameEpZ / 2 + 0.5 * millimeter;
    var zCrHaut = zCrBas + (cfg.cameEpZ - 1 * millimeter);
    var ancX = cfg.pivotXInt + 9.5 * millimeter;

    ajouts = append(ajouts, creerBoiteCentre(context, id + "pilCrH", ancX, 11.5 * millimeter,
                                             4 * millimeter, 4 * millimeter, zBrideTop - 0.5 * millimeter, zCrHaut));
    ajouts = append(ajouts, creerBoiteCentre(context, id + "pilCrB", ancX, -11.5 * millimeter,
                                             4 * millimeter, 4 * millimeter, zBrideTop - 0.5 * millimeter, zCrHaut));
    ajouts = append(ajouts, creerBoiteCentre(context, id + "bossRes", cfg.pivotXInt + 6.0 * millimeter, 0 * millimeter,
                                             5.5 * millimeter, 8.5 * millimeter, zBrideTop - 0.5 * millimeter, zCrHaut));

    // Profil de la lame flexible de crantage
    var skLame = newSketchOnPlane(context, id + "skLame", {
        "sketchPlane" : plane(vector(0 * millimeter, 0 * millimeter, zCrBas), Z_DIRECTION, X_DIRECTION)
    });
    var xL0 = ancX + 1.0 * millimeter;
    var xL1 = ancX + 3.0 * millimeter;
    var xL2 = ancX + 4.0 * millimeter;
    var xLIn = ancX + 2.1 * millimeter;
    var lamePts = [
        vector(xL0, -11.5 * millimeter),
        vector(xL1, -11.5 * millimeter),
        vector(xL2, -3.0 * millimeter),
        vector(nezX, 0 * millimeter),
        vector(xL2, 3.0 * millimeter),
        vector(xL1, 11.5 * millimeter),
        vector(xL0, 11.5 * millimeter),
        vector(xLIn, 2.5 * millimeter),
        vector(nezX - 2.7 * millimeter, 0 * millimeter),
        vector(xLIn, -2.5 * millimeter),
        vector(xL0, -11.5 * millimeter)
    ];
    skPolyline(skLame, "lame", { "points" : lamePts });
    skSolve(skLame);
    opExtrude(context, id + "extLame", {
        "entities" : qSketchRegion(id + "skLame"),
        "direction" : Z_DIRECTION,
        "endBound" : BoundingType.BLIND,
        "endDepth" : zCrHaut - zCrBas
    });
    opDeleteBodies(context, id + "delSkLame", { "entities" : qCreatedBy(id + "skLame", EntityType.BODY) });
    ajouts = append(ajouts, qCreatedBy(id + "extLame", EntityType.BODY));

    unir(context, id + "uAj", ajouts);

    // 4. Découpes fonctionnelles : lumière bras, fenêtre fils, logement ressort, perçages M4 & M2
    var outils = [];
    // Logement ressort optionnel Ø5.4 mm
    outils = append(outils, creerCylindreX(context, id + "trouRes", cfg.pivotXInt + 5.0 * millimeter, cfg.pivotXInt + 10.5 * millimeter,
                                           0 * millimeter, cfg.pivotZMilieu, cfg.ressortDiam));
    // Lumière externe sortie bras (butée mécanique ±18.5°)
    outils = append(outils, creerBoiteCentre(context, id + "lumBras", xExt - paroi / 2, 0 * millimeter,
                                             paroi + 2.5 * millimeter, 33 * millimeter,
                                             cfg.pivotZMilieu - cfg.brasEpZ / 2 - 0.6 * millimeter,
                                             cfg.pivotZMilieu + cfg.brasEpZ / 2 + 0.6 * millimeter));
    // Fenêtre interne passage de fils
    outils = append(outils, creerBoiteCentre(context, id + "fenFil", xInt + paroi / 2, 0 * millimeter,
                                             paroi + 2.5 * millimeter, 16 * millimeter, 14 * millimeter, 26 * millimeter));

    // 2 vis M4 bride <-> oreille base_centrale
    for (var s in [-1, 1])
    {
        var tag = (s < 0) ? "B" : "H";
        outils = append(outils, creerCylindreZ(context, id + ("brM4_" ~ tag), cfg.oreilleM4X, s * cfg.oreilleM4Y,
                                               cfg.m4Trou, cfg.oreilleEp - 1 * millimeter, zBrideTop + 1 * millimeter));
    }

    // 4 vis M2 + logements écrous M2 arrière pour les 2 switchs KW12-3
    var dxM2 = cfg.kw12EntraxeM2 / 2;
    var yM2Abs = cfg.kw12PosY + (cfg.kw12Haut / 2 - cfg.kw12TrouDistFond);
    var m2Pts = [
        [cfg.kw12PosX - dxM2, yM2Abs],
        [cfg.kw12PosX + dxM2, yM2Abs],
        [cfg.kw12PosX - dxM2, -yM2Abs],
        [cfg.kw12PosX + dxM2, -yM2Abs]
    ];
    for (var i = 0; i < size(m2Pts); i += 1)
    {
        outils = append(outils, creerCylindreZ(context, id + ("m2_" ~ i), m2Pts[i][0], m2Pts[i][1],
                                               cfg.m2Trou, -1 * millimeter, zSiege + 1 * millimeter));
        outils = append(outils, creerHexagoneZ(context, id + ("m2Ec_" ~ i), m2Pts[i][0], m2Pts[i][1],
                                               cfg.m2EcrouAF, -0.2 * millimeter, cfg.m2EcrouEp));
    }

    // Axe central M4 du pivot + lamage tête de vis côté arrière
    outils = append(outils, creerCylindreZ(context, id + "pivM4", cfg.pivotCentreX, 0 * millimeter,
                                           cfg.m4Trou, -1 * millimeter, fond + 1 * millimeter));
    outils = append(outils, creerCylindreZ(context, id + "pivLam", cfg.pivotCentreX, 0 * millimeter,
                                           cfg.m4Lamage, -0.2 * millimeter, min(cfg.m4HautTete, fond - 2 * millimeter)));

    // 4 vis M4 fermeture capot_pivot + fentes écrous M4 (ou inserts)
    var capDirs = [-1, 1, -1, 1];
    for (var i = 0; i < size(capPts); i += 1)
    {
        var bx = capPts[i][0];
        var by = capPts[i][1];
        outils = append(outils, creerCylindreZ(context, id + ("cpM4_" ~ i), bx, by,
                                               cfg.m4Trou, Ztot - 14 * millimeter, Ztot + 1 * millimeter));
        if (cfg.m4UtiliseInserts)
        {
            outils = append(outils, creerLogementEcrouOuInsertM4Z(context, id + ("cpIns_" ~ i), bx, by, cfg, Ztot + 0.1 * millimeter, -1));
        }
        else
        {
            var zNut = Ztot - 10 * millimeter;
            var hSlot = cfg.m4EcrouEp + 0.2 * millimeter;
            outils = append(outils, creerHexagoneZ(context, id + ("cpHex_" ~ i), bx, by, cfg.m4EcrouAF, zNut, zNut + hSlot));
            outils = append(outils, creerBoiteCentre(context, id + ("cpSl_" ~ i), bx, by + capDirs[i] * 4 * millimeter,
                                                     cfg.m4EcrouAF, 8 * millimeter, zNut, zNut + hSlot));
        }
    }

    soustraire(context, id + "cutAll", boitier, outils);
    return boitier;
}

// ============================================================================
// PIÈCE 4 : BRAS DE COMMODO DROIT (REPÈRE LOCAL PIVOT EN 0,0,0)
// ============================================================================
function calculerRayonCame(phi is ValueWithUnits, cfg is map) returns ValueWithUnits
{
    var r = cfg.cameRayonBase;
    var absPhi = abs(phi);
    var crantLim = cfg.crantageAngleCran + 5 * degree;

    if (absPhi <= crantLim)
    {
        if (absPhi <= crantLim - 3 * degree)
        {
            r = cfg.crantageRayon;
        }
        else
        {
            var t = (crantLim - absPhi) / (3 * degree);
            r = cfg.cameRayonBase + (cfg.crantageRayon - cfg.cameRayonBase) * t;
        }

        var notchW = 4.2 * degree;
        var centres = [0 * degree, cfg.crantageAngleCran, -cfg.crantageAngleCran];
        for (var c in centres)
        {
            var d = abs(phi - c);
            if (d < notchW)
            {
                var depth = cfg.crantageProfCran * 0.5 * (1 + cos(180 * degree * (d / notchW)));
                r -= depth;
            }
        }
    }

    var lobeW = 11 * degree;
    var lobes = [cfg.cameAngleLobe, -cfg.cameAngleLobe];
    for (var l in lobes)
    {
        var d = abs(phi - l);
        if (d < lobeW)
        {
            var bump = (cfg.cameRayonLobe - cfg.cameRayonBase) * 0.5 * (1 + cos(180 * degree * (d / lobeW)));
            r = max(r, cfg.cameRayonBase + bump);
        }
    }
    return r;
}

function creerBrasCommodoDroit(context is Context, id is Id, cfg is map) returns Query
{
    var jeu = cfg.jeu;
    var hInterne = cfg.pivotProf - cfg.pivotFondEp;
    var hMoyeu = hInterne - 2 * cfg.jeuPivotAxial;

    // 1. Moyeu de pivot
    var moyeu = creerCylindreZ(context, id + "moyeu", 0 * millimeter, 0 * millimeter,
                               cfg.moyeuDiamExt, -hMoyeu / 2, hMoyeu / 2);

    // 2. Came d'actionnement + crantage côté interne (-X)
    var skCame = newSketchOnPlane(context, id + "skCame", {
        "sketchPlane" : plane(vector(0 * millimeter, 0 * millimeter, -cfg.cameEpZ / 2), Z_DIRECTION, X_DIRECTION)
    });
    var nPts = 96;
    var phiMin = -85 * degree;
    var phiMax = 85 * degree;
    var camPts = [vector(0 * millimeter, -cfg.moyeuDiamExt * 0.45)];
    for (var i = 0; i <= nPts; i += 1)
    {
        var phi = phiMin + (phiMax - phiMin) * (i / nPts);
        var r = calculerRayonCame(phi, cfg);
        camPts = append(camPts, vector(-r * cos(phi), r * sin(phi)));
    }
    camPts = append(camPts, vector(0 * millimeter, cfg.moyeuDiamExt * 0.45));
    camPts = append(camPts, camPts[0]);
    skPolyline(skCame, "came", { "points" : camPts });
    skSolve(skCame);
    opExtrude(context, id + "extCame", {
        "entities" : qSketchRegion(id + "skCame"),
        "direction" : Z_DIRECTION,
        "endBound" : BoundingType.BLIND,
        "endDepth" : cfg.cameEpZ
    });
    opDeleteBodies(context, id + "delSkCame", { "entities" : qCreatedBy(id + "skCame", EntityType.BODY) });
    var came = qCreatedBy(id + "extCame", EntityType.BODY);

    // 3. Tige ergonomique chanfreinée vers +X
    var xDebutTete = cfg.brasLongueur - cfg.teteEC11Long;
    var hy = cfg.brasHautY / 2;
    var hz = cfg.brasEpZ / 2;
    var ch = min(2.4 * millimeter, min(hy * 0.35, hz * 0.35));

    var skTige = newSketchOnPlane(context, id + "skTige", {
        "sketchPlane" : plane(WORLD_ORIGIN, X_DIRECTION, Y_DIRECTION)
    });
    var tigePts = [
        vector(-hy + ch, -hz),
        vector(hy - ch, -hz),
        vector(hy, -hz + ch),
        vector(hy, hz - ch),
        vector(hy - ch, hz),
        vector(-hy + ch, hz),
        vector(-hy, hz - ch),
        vector(-hy, -hz + ch),
        vector(-hy + ch, -hz)
    ];
    skPolyline(skTige, "sec", { "points" : tigePts });
    skSolve(skTige);
    opExtrude(context, id + "extTige", {
        "entities" : qSketchRegion(id + "skTige"),
        "direction" : X_DIRECTION,
        "endBound" : BoundingType.BLIND,
        "endDepth" : xDebutTete + 3 * millimeter
    });
    opDeleteBodies(context, id + "delSkTige", { "entities" : qCreatedBy(id + "skTige", EntityType.BODY) });
    var tige = qCreatedBy(id + "extTige", EntityType.BODY);

    // 4. Tête cylindrique porte-encodeur EC11
    var tete = creerCylindreX(context, id + "tete", xDebutTete, cfg.brasLongueur,
                              0 * millimeter, 0 * millimeter, cfg.teteEC11Diam);
    chanfreinSafe(context, id + "chTete", qOwnedByBody(tete, EntityType.EDGE), cfg.chanfreinExt);

    unir(context, id + "uBras", [moyeu, came, tige, tete]);

    // 5. Découpes internes : canal creux fils 28 AWG, sortie arrière, logement EC11, perçage M7, axe pivot M4
    var xParoiEC11 = cfg.brasLongueur - cfg.teteEC11ParoiAvant;
    var canalX0 = cfg.moyeuDiamExt / 2 + 3 * millimeter;
    var ec11W = cfg.ec11CorpsLarg + 2 * jeu;
    var ec11H = cfg.ec11CorpsHaut + 2 * jeu;
    var ec11CavL = cfg.ec11CorpsProf + cfg.ec11BrocheLong + 3.5 * millimeter;
    var ec11CavX0 = xParoiEC11 - ec11CavL;
    var trappeL = ec11CavL + 2 * millimeter;
    var trappeX0 = xParoiEC11 - trappeL;
    var rTete = cfg.teteEC11Diam / 2;

    var outils = [];
    // Canal creux interne
    outils = append(outils, creerBoiteCentre(context, id + "canal", 0.5 * (canalX0 + xParoiEC11 - 4 * millimeter), 0 * millimeter,
                                             (xParoiEC11 - 4 * millimeter) - canalX0, cfg.brasCanalFil,
                                             -cfg.brasCanalFil / 2, cfg.brasCanalFil / 2));
    // Sortie fils côté arrière (-Z) près du pivot
    outils = append(outils, creerBoiteCentre(context, id + "sortieFil", canalX0 + 4 * millimeter, 0 * millimeter,
                                             8 * millimeter, cfg.brasCanalFil, -hz - 1 * millimeter, 0 * millimeter));
    // Logement carré anti-rotation EC11 + dégagement arrière pour les 2 pattes latérales
    outils = append(outils, creerBoiteCentre(context, id + "cavEC11", 0.5 * (ec11CavX0 + xParoiEC11), 0 * millimeter,
                                             ec11CavL, ec11H, -ec11W / 2, ec11W / 2));
    var degL = max(3 * millimeter, ec11CavL - cfg.ec11CorpsProf + 0.3 * millimeter);
    outils = append(outils, creerBoiteCentre(context, id + "degEC11", ec11CavX0 + degL / 2, 0 * millimeter,
                                             degL, ec11H, -(ec11W + 2 * millimeter) / 2, (ec11W + 2 * millimeter) / 2));
    // Trappe d'insertion et soudage EC11 sur -Z
    outils = append(outils, creerBoiteCentre(context, id + "trappe", trappeX0 + trappeL / 2, 0 * millimeter,
                                             trappeL, ec11H, -rTete - 1 * millimeter, 0 * millimeter));
    // Perçage frontal M7
    outils = append(outils, creerCylindreX(context, id + "trouM7", xParoiEC11 - 1 * millimeter, cfg.brasLongueur + 1 * millimeter,
                                           0 * millimeter, 0 * millimeter, cfg.ec11CanonDiam + jeu));
    // Alésage central M4 axe de pivot
    outils = append(outils, creerCylindreZ(context, id + "trouPiv", 0 * millimeter, 0 * millimeter,
                                           cfg.m4Trou, -hMoyeu / 2 - 1 * millimeter, hMoyeu / 2 + 1 * millimeter));

    soustraire(context, id + "cutBras", moyeu, outils);
    return moyeu;
}

// ============================================================================
// PIÈCE 5 : MOLETTE ROTATIVE EC11 (AXE +X)
// ============================================================================
function creerMoletteEC11(context is Context, id is Id, cfg is map) returns Query
{
    var rExt = cfg.moletteDiamExt / 2;
    var L = cfg.moletteLong;
    var jeu = cfg.jeu;

    var corps = creerCylindreX(context, id + "cyl", 0 * millimeter, L, 0 * millimeter, 0 * millimeter, cfg.moletteDiamExt);
    chanfreinSafe(context, id + "ch", qOwnedByBody(corps, EntityType.EDGE), 1.4 * millimeter);

    var outils = [];
    // Cannelures de préhension
    var nb = cfg.moletteNbCannelures;
    var rFlute = cfg.moletteProfCannelure;
    var rc = rExt + rFlute * 0.15;
    for (var i = 0; i < nb; i += 1)
    {
        var ang = (360 * degree) * (i / nb);
        outils = append(outils, creerCylindreX(context, id + ("fl_" ~ i), 1.2 * millimeter, max(3.2 * millimeter, L - 2.6 * millimeter),
                                               rc * cos(ang), rc * sin(ang), 2 * rFlute));
    }

    // Lamage arrière masquant l'écrou M7
    outils = append(outils, creerCylindreX(context, id + "lamM7", -0.2 * millimeter, cfg.moletteLamageProf,
                                           0 * millimeter, 0 * millimeter, cfg.moletteLamageDiam));

    // Alésage D-shaft (cylindre Ø6+jeu amputé du méplat)
    var x0Ales = max(0 * millimeter, cfg.moletteLamageProf - 0.2 * millimeter);
    var profAles = min(L - 2.2 * millimeter, cfg.moletteLamageProf + 11.5 * millimeter);
    var alesCyl = creerCylindreX(context, id + "alesCyl", x0Ales, profAles,
                                 0 * millimeter, 0 * millimeter, cfg.ec11AxeDiam + jeu);
    var yMeplat = (cfg.ec11MeplatEp - cfg.ec11AxeDiam / 2) + jeu / 2;
    var cutMep = creerBoiteCentre(context, id + "cutMep", 0.5 * (x0Ales + profAles), yMeplat + 2.5 * millimeter,
                                  (profAles - x0Ales) + 1 * millimeter, 5 * millimeter,
                                  -(cfg.ec11AxeDiam + 3 * millimeter) / 2, (cfg.ec11AxeDiam + 3 * millimeter) / 2);
    soustraire(context, id + "makeD", alesCyl, [cutMep]);
    outils = append(outils, alesCyl);

    // Repère tactile en bout de molette
    outils = append(outils, creerBoiteCentre(context, id + "repere", L - 0.3 * millimeter, rExt * 0.55,
                                             1.0 * millimeter, rExt * 0.55, -0.7 * millimeter, 0.7 * millimeter));

    soustraire(context, id + "cutMol", corps, outils);
    return corps;
}

// ============================================================================
// PIÈCE 6 : CAPOTS (BASE, PIVOT DROIT, TRAPPE EC11)
// ============================================================================
function creerCapotBase(context is Context, id is Id, cfg is map) returns Query
{
    var W = cfg.baseLarg;
    var hTot = cfg.baseHautHaut + cfg.baseHautBas;
    var yCtr = 0.5 * (cfg.baseHautHaut - cfg.baseHautBas);
    var z0 = cfg.baseProf;
    var z1 = z0 + cfg.capotEp;

    var capot = creerBoiteCentre(context, id + "plaque", 0 * millimeter, yCtr, W, hTot, z0, z1);
    chanfreinSafe(context, id + "chV", qParallelEdges(qOwnedByBody(capot, EntityType.EDGE), Z_DIRECTION), 3 * millimeter);

    var outils = [];
    outils = append(outils, creerCylindreZ(context, id + "col", 0 * millimeter, 0 * millimeter,
                                           cfg.diamColonne, z0 - 1 * millimeter, z1 + 1 * millimeter));

    var m4Pts = [
        [-cfg.capotBaseM4X, cfg.capotBaseM4YHaut],
        [cfg.capotBaseM4X, cfg.capotBaseM4YHaut],
        [-cfg.capotBaseM4X, cfg.capotBaseM4YBas],
        [cfg.capotBaseM4X, cfg.capotBaseM4YBas]
    ];
    var lamProf = min(cfg.m4HautTete, max(0.5 * millimeter, cfg.capotEp - 1.5 * millimeter));
    for (var i = 0; i < size(m4Pts); i += 1)
    {
        outils = append(outils, creerCylindreZ(context, id + ("t_" ~ i), m4Pts[i][0], m4Pts[i][1],
                                               cfg.m4Trou, z0 - 1 * millimeter, z1 + 1 * millimeter));
        outils = append(outils, creerCylindreZ(context, id + ("l_" ~ i), m4Pts[i][0], m4Pts[i][1],
                                               cfg.m4Lamage, z1 - lamProf, z1 + 1 * millimeter));
    }

    soustraire(context, id + "cut", capot, outils);
    return capot;
}

function creerCapotPivotDroit(context is Context, id is Id, cfg is map) returns Query
{
    var larg = cfg.pivotXExt - cfg.pivotXInt;
    var cx = 0.5 * (cfg.pivotXInt + cfg.pivotXExt);
    var haut = 2 * cfg.pivotDemiHaut;
    var z0 = cfg.pivotProf;
    var z1 = z0 + cfg.capotEp;

    var capot = creerBoiteCentre(context, id + "plaque", cx, 0 * millimeter, larg, haut, z0, z1);
    chanfreinSafe(context, id + "chV", qParallelEdges(qOwnedByBody(capot, EntityType.EDGE), Z_DIRECTION), 2.5 * millimeter);

    var outils = [];
    var m4Pts = [
        [cfg.capotPivotM4XInt, cfg.capotPivotM4Y],
        [cfg.capotPivotM4XInt, -cfg.capotPivotM4Y],
        [cfg.capotPivotM4XExt, cfg.capotPivotM4Y],
        [cfg.capotPivotM4XExt, -cfg.capotPivotM4Y]
    ];
    var lamProf = min(cfg.m4HautTete, max(0.5 * millimeter, cfg.capotEp - 1.5 * millimeter));
    for (var i = 0; i < size(m4Pts); i += 1)
    {
        outils = append(outils, creerCylindreZ(context, id + ("t_" ~ i), m4Pts[i][0], m4Pts[i][1],
                                               cfg.m4Trou, z0 - 1 * millimeter, z1 + 1 * millimeter));
        outils = append(outils, creerCylindreZ(context, id + ("l_" ~ i), m4Pts[i][0], m4Pts[i][1],
                                               cfg.m4Lamage, z1 - lamProf, z1 + 1 * millimeter));
    }

    // Axe de pivot M4 + logement écrou M4 / insert sur face +Z
    outils = append(outils, creerCylindreZ(context, id + "pivT", cfg.pivotCentreX, 0 * millimeter,
                                           cfg.m4Trou, z0 - 1 * millimeter, z1 + 1 * millimeter));
    outils = append(outils, creerLogementEcrouOuInsertM4Z(context, id + "pivEc", cfg.pivotCentreX, 0 * millimeter,
                                                          cfg, z1 + 0.1 * millimeter, -1));

    soustraire(context, id + "cut", capot, outils);
    return capot;
}

function creerCapotEC11(context is Context, id is Id, cfg is map) returns Query
{
    var jeu = cfg.jeu;
    var ec11H = cfg.ec11CorpsHaut + 2 * jeu;
    var trappeL = cfg.ec11CorpsProf + cfg.ec11BrocheLong + 5.5 * millimeter;
    var longX = trappeL - 2 * jeu;
    var largY = ec11H - 2 * jeu;
    var epZ = 2.4 * millimeter;

    var trappe = creerBoiteCentre(context, id + "plaque", 0 * millimeter, 0 * millimeter, longX, largY, 0 * millimeter, epZ);
    var erg1 = creerBoiteCentre(context, id + "e1", -longX / 2 + 2 * millimeter, 0 * millimeter,
                                1.8 * millimeter, largY - 1.2 * millimeter, epZ - 0.2 * millimeter, epZ + 2.2 * millimeter);
    var erg2 = creerBoiteCentre(context, id + "e2", longX / 2 - 2 * millimeter, 0 * millimeter,
                                1.8 * millimeter, largY - 1.2 * millimeter, epZ - 0.2 * millimeter, epZ + 2.2 * millimeter);
    unir(context, id + "u", [trappe, erg1, erg2]);
    return trappe;
}

// ============================================================================
// COMPOSANTS ÉLECTRONIQUES DE RÉFÉRENCE (PRO MICRO, KW12-3, EC11)
// ============================================================================
function creerArduinoProMicro(context is Context, id is Id, cfg is map) returns Query
{
    var L = cfg.proMicroLong;
    var W = cfg.proMicroLarg;
    var T = cfg.proMicroEp;

    var pcb = creerBoiteCentre(context, id + "pcb", 0 * millimeter, 0 * millimeter, W, L, 0 * millimeter, T);
    var usbY = -L / 2 - cfg.proMicroUsbDepass + cfg.proMicroUsbLong / 2;
    var usb = creerBoiteCentre(context, id + "usb", 0 * millimeter, usbY,
                               cfg.proMicroUsbLarg, cfg.proMicroUsbLong, T - 0.1 * millimeter, T + cfg.proMicroUsbHaut);
    var mcu = creerBoiteCentre(context, id + "mcu", 0 * millimeter, 2 * millimeter,
                               9 * millimeter, 9 * millimeter, T - 0.1 * millimeter, T + 1.2 * millimeter);
    unir(context, id + "u", [pcb, usb, mcu]);
    return pcb;
}

function creerSwitchKW12(context is Context, id is Id, cfg is map) returns Query
{
    var L = cfg.kw12Long;
    var H = cfg.kw12Haut;
    var T = cfg.kw12Ep;

    var corps = creerBoiteCentre(context, id + "corps", 0 * millimeter, 0 * millimeter, L, H, -T / 2, T / 2);

    // 2 trous M2 traversants
    var yTrou = H / 2 - cfg.kw12TrouDistFond;
    var dxTrou = cfg.kw12EntraxeM2 / 2;
    var t1 = creerCylindreZ(context, id + "t1", -dxTrou, yTrou, cfg.kw12TrouDiam, -T / 2 - 1 * millimeter, T / 2 + 1 * millimeter);
    var t2 = creerCylindreZ(context, id + "t2", dxTrou, yTrou, cfg.kw12TrouDiam, -T / 2 - 1 * millimeter, T / 2 + 1 * millimeter);
    soustraire(context, id + "cutM2", corps, [t1, t2]);

    // 3 pattes inférieures (+Y) + levier + galet (-Y)
    var ajouts = [corps];
    for (var px in [-6.5 * millimeter, 0 * millimeter, 6.5 * millimeter])
    {
        var tag = (px < 0 * millimeter) ? "G" : ((px > 0 * millimeter) ? "D" : "C");
        ajouts = append(ajouts, creerBoiteCentre(context, id + ("pat_" ~ tag), px, H / 2 + 2.1 * millimeter,
                                                 0.6 * millimeter, 4.2 * millimeter, -1.5 * millimeter, 1.5 * millimeter));
    }

    // Levier incliné articulé de (+8, -H/2) vers galet (-8, -H/2 - 3)
    var gx = -8.0 * millimeter;
    var gy = -(H / 2 + 3.0 * millimeter);
    var pivX = 8.0 * millimeter;
    var pivY = -H / 2;
    var levLen = sqrt((gx - pivX) * (gx - pivX) + (gy - pivY) * (gy - pivY));
    var levAng = atan2(gy - pivY, gx - pivX);
    var lev = creerBoiteCentre(context, id + "lev", 0 * millimeter, 0 * millimeter,
                               levLen, 0.5 * millimeter, -1.8 * millimeter, 1.8 * millimeter);
    opTransform(context, id + "tfLev", {
        "bodies" : lev,
        "transform" : transform(vector(0.5 * (pivX + gx), 0.5 * (pivY + gy), 0 * millimeter)) *
                      rotationAround(line(WORLD_ORIGIN, Z_DIRECTION), levAng)
    });
    ajouts = append(ajouts, lev);

    var galet = creerCylindreZ(context, id + "galet", gx, gy, cfg.kw12GaletDiam,
                               -cfg.kw12GaletEp / 2, cfg.kw12GaletEp / 2);
    ajouts = append(ajouts, galet);

    unir(context, id + "uAll", ajouts);
    return corps;
}

function creerEncodeurEC11(context is Context, id is Id, cfg is map) returns Query
{
    var corps = creerBoiteCentre(context, id + "corps", -cfg.ec11CorpsProf / 2, 0 * millimeter,
                                 cfg.ec11CorpsProf, cfg.ec11CorpsHaut, -cfg.ec11CorpsLarg / 2, cfg.ec11CorpsLarg / 2);
    var canon = creerCylindreX(context, id + "canon", -0.2 * millimeter, cfg.ec11CanonLong,
                               0 * millimeter, 0 * millimeter, cfg.ec11CanonDiam);
    var axe = creerCylindreX(context, id + "axe", cfg.ec11CanonLong - 0.2 * millimeter, cfg.ec11CanonLong + cfg.ec11AxeLong,
                             0 * millimeter, 0 * millimeter, cfg.ec11AxeDiam);

    // Méplat D-shaft sur l'axe
    var mepX0 = cfg.ec11CanonLong + max(0 * millimeter, cfg.ec11AxeLong - cfg.ec11MeplatLong);
    var mepY = cfg.ec11MeplatEp - cfg.ec11AxeDiam / 2;
    var cutMep = creerBoiteCentre(context, id + "cutMep", mepX0 + cfg.ec11MeplatLong / 2, mepY + 2.5 * millimeter,
                                  cfg.ec11MeplatLong + 1 * millimeter, 5 * millimeter, -cfg.ec11AxeDiam, cfg.ec11AxeDiam);
    soustraire(context, id + "sMep", axe, [cutMep]);

    var ajouts = [corps, canon, axe];
    // 5 broches arrière (-X)
    var broches = [
        [-cfg.ec11CorpsHaut / 2 + 1.5 * millimeter, -2.54 * millimeter],
        [-cfg.ec11CorpsHaut / 2 + 1.5 * millimeter, 0 * millimeter],
        [-cfg.ec11CorpsHaut / 2 + 1.5 * millimeter, 2.54 * millimeter],
        [cfg.ec11CorpsHaut / 2 - 1.5 * millimeter, -2.5 * millimeter],
        [cfg.ec11CorpsHaut / 2 - 1.5 * millimeter, 2.5 * millimeter]
    ];
    for (var i = 0; i < size(broches); i += 1)
    {
        ajouts = append(ajouts, creerBoiteCentre(context, id + ("br_" ~ i),
                                                 -cfg.ec11CorpsProf - cfg.ec11BrocheLong / 2, broches[i][0],
                                                 cfg.ec11BrocheLong + 0.2 * millimeter, 0.8 * millimeter,
                                                 broches[i][1] - 0.4 * millimeter, broches[i][1] + 0.4 * millimeter));
    }

    unir(context, id + "uAll", ajouts);
    return corps;
}

// ============================================================================
// FONCTION D'ASSEMBLAGE ET DE MISE EN POSITION DANS LE PART STUDIO
// ============================================================================
function assemblerEtPositionner(context is Context, id is Id, bodies is map, cfg is map, definition is map)
{
    var angD = definition.angleBrasDroit;
    var angG = definition.angleBrasGauche;
    var pivD = vector(cfg.pivotCentreX, 0 * millimeter, cfg.pivotZMilieu);
    var pivG = vector(-cfg.pivotCentreX, 0 * millimeter, cfg.pivotZMilieu);

    var tfBrasD = transform(pivD) * rotationAround(line(WORLD_ORIGIN, Z_DIRECTION), angD);
    var tfBrasG = transform(pivG) * rotationAround(line(WORLD_ORIGIN, Z_DIRECTION), angG);

    var xMol = cfg.brasLongueur + 1 * millimeter;
    var xEC11 = cfg.brasLongueur - cfg.teteEC11ParoiAvant;
    var xTrappe = xEC11 - (cfg.ec11CorpsProf + cfg.ec11BrocheLong + 5.5 * millimeter) / 2;
    var zTrappeLoc = -cfg.teteEC11Diam / 2 + 0.5 * millimeter;

    // 1. Mise en position assemblée réelle (position de référence)
    opTransform(context, id + "tfBrasD", { "bodies" : bodies.brasD, "transform" : tfBrasD });
    opTransform(context, id + "tfBrasG", { "bodies" : bodies.brasG, "transform" : tfBrasG });

    opTransform(context, id + "tfMolD", { "bodies" : bodies.moletteD, "transform" : tfBrasD * transform(vector(xMol, 0 * millimeter, 0 * millimeter)) });
    opTransform(context, id + "tfMolG", { "bodies" : bodies.moletteG, "transform" : tfBrasG * transform(vector(-xMol, 0 * millimeter, 0 * millimeter)) });

    opTransform(context, id + "tfCapEC11D", { "bodies" : bodies.capotEC11D, "transform" : tfBrasD * transform(vector(xTrappe, 0 * millimeter, zTrappeLoc)) });
    opTransform(context, id + "tfCapEC11G", { "bodies" : bodies.capotEC11G, "transform" : tfBrasG * transform(vector(-xTrappe, 0 * millimeter, zTrappeLoc)) });

    if (definition.inclureElectronique)
    {
        opTransform(context, id + "tfPM", {
            "bodies" : bodies.proMicro,
            "transform" : transform(vector(0 * millimeter, cfg.proMicroPosY, cfg.proMicroPosZ))
        });
        opTransform(context, id + "tfKW_DH", {
            "bodies" : bodies.kw12DH,
            "transform" : transform(vector(cfg.kw12PosX, cfg.kw12PosY, cfg.pivotZMilieu))
        });
        opTransform(context, id + "tfKW_DB", {
            "bodies" : bodies.kw12DB,
            "transform" : transform(vector(cfg.kw12PosX, -cfg.kw12PosY, cfg.pivotZMilieu))
        });
        opTransform(context, id + "tfKW_GH", {
            "bodies" : bodies.kw12GH,
            "transform" : transform(vector(-cfg.kw12PosX, cfg.kw12PosY, cfg.pivotZMilieu))
        });
        opTransform(context, id + "tfKW_GB", {
            "bodies" : bodies.kw12GB,
            "transform" : transform(vector(-cfg.kw12PosX, -cfg.kw12PosY, cfg.pivotZMilieu))
        });
        opTransform(context, id + "tfEC11D", {
            "bodies" : bodies.ec11D,
            "transform" : tfBrasD * transform(vector(xEC11, 0 * millimeter, 0 * millimeter))
        });
        opTransform(context, id + "tfEC11G", {
            "bodies" : bodies.ec11G,
            "transform" : tfBrasG * transform(vector(-xEC11, 0 * millimeter, 0 * millimeter))
        });
    }

    // 2. Décalages optionnels selon le mode d'affichage choisi par l'utilisateur
    if (definition.modeAffichage == ModeAffichage.ECLATE)
    {
        opTransform(context, id + "ecPlat", { "bodies" : bodies.platineG29, "transform" : transform(vector(0 * millimeter, 0 * millimeter, -35 * millimeter)) });
        opTransform(context, id + "ecCapB", { "bodies" : bodies.capotBase, "transform" : transform(vector(0 * millimeter, 0 * millimeter, 40 * millimeter)) });
        opTransform(context, id + "ecSupD", { "bodies" : bodies.supportPivotD, "transform" : transform(vector(28 * millimeter, 0 * millimeter, 0 * millimeter)) });
        opTransform(context, id + "ecSupG", { "bodies" : bodies.supportPivotG, "transform" : transform(vector(-28 * millimeter, 0 * millimeter, 0 * millimeter)) });
        opTransform(context, id + "ecCapD", { "bodies" : bodies.capotPivotD, "transform" : transform(vector(28 * millimeter, 0 * millimeter, 40 * millimeter)) });
        opTransform(context, id + "ecCapG", { "bodies" : bodies.capotPivotG, "transform" : transform(vector(-28 * millimeter, 0 * millimeter, 40 * millimeter)) });
        opTransform(context, id + "ecBrD", { "bodies" : bodies.brasD, "transform" : transform(vector(45 * millimeter, 0 * millimeter, 18 * millimeter)) });
        opTransform(context, id + "ecBrG", { "bodies" : bodies.brasG, "transform" : transform(vector(-45 * millimeter, 0 * millimeter, 18 * millimeter)) });
        opTransform(context, id + "ecMolD", { "bodies" : bodies.moletteD, "transform" : transform(vector(70 * millimeter, 0 * millimeter, 18 * millimeter)) });
        opTransform(context, id + "ecMolG", { "bodies" : bodies.moletteG, "transform" : transform(vector(-70 * millimeter, 0 * millimeter, 18 * millimeter)) });
        opTransform(context, id + "ecCE11D", { "bodies" : bodies.capotEC11D, "transform" : transform(vector(45 * millimeter, 0 * millimeter, -12 * millimeter)) });
        opTransform(context, id + "ecCE11G", { "bodies" : bodies.capotEC11G, "transform" : transform(vector(-45 * millimeter, 0 * millimeter, -12 * millimeter)) });
    }
    else if (definition.modeAffichage == ModeAffichage.PLATEAU_FDM)
    {
        // Dispose les pièces imprimables côte à côte sur le plan Z = 0 pour inspection/export
        opTransform(context, id + "fdmPlat", { "bodies" : bodies.platineG29, "transform" : transform(vector(-140 * millimeter, 0 * millimeter, cfg.platineEp + cfg.platineCollierProf)) });
        opTransform(context, id + "fdmCapB", { "bodies" : bodies.capotBase, "transform" : transform(vector(140 * millimeter, 0 * millimeter, -cfg.baseProf)) });
        opTransform(context, id + "fdmSupD", { "bodies" : bodies.supportPivotD, "transform" : transform(vector(40 * millimeter, 120 * millimeter, 0 * millimeter)) });
        opTransform(context, id + "fdmSupG", { "bodies" : bodies.supportPivotG, "transform" : transform(vector(-40 * millimeter, 120 * millimeter, 0 * millimeter)) });
        opTransform(context, id + "fdmCapD", { "bodies" : bodies.capotPivotD, "transform" : transform(vector(115 * millimeter, 120 * millimeter, -cfg.pivotProf)) });
        opTransform(context, id + "fdmCapG", { "bodies" : bodies.capotPivotG, "transform" : transform(vector(-115 * millimeter, 120 * millimeter, -cfg.pivotProf)) });
        opTransform(context, id + "fdmBrD", { "bodies" : bodies.brasD, "transform" : transform(vector(0 * millimeter, -120 * millimeter, -cfg.pivotZMilieu + (cfg.pivotProf - cfg.pivotFondEp) / 2)) });
        opTransform(context, id + "fdmBrG", { "bodies" : bodies.brasG, "transform" : transform(vector(0 * millimeter, -165 * millimeter, -cfg.pivotZMilieu + (cfg.pivotProf - cfg.pivotFondEp) / 2)) });
    }
}

