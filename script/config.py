"""
CommodoSimRacing — Fichier de configuration paramétrique centralisé (config.py).

Toutes les dimensions sont exprimées en millimètres (mm) et les angles en degrés (°).
Modifier une cote ici met automatiquement à jour l'ensemble des pièces mécaniques,
des composants électroniques de référence, des perçages M4/M2 et de l'assemblage.

Repère global (main droite) :
    - Origine (0, 0, 0) : Centre de l'axe de colonne de direction, plan arrière de la base centrale.
    - Axe +X : Vers la droite du conducteur (commodo essuie-glaces).
    - Axe -X : Vers la gauche du conducteur (commodo clignotants / phares).
    - Axe +Y : Vers le haut.
    - Axe -Y : Vers le bas (compartiment Arduino Pro Micro + sortie USB).
    - Axe +Z : Vers le conducteur (avant du boîtier / volant).
    - Axe -Z : Vers le carter moteur du volant Logitech G29 (platine modulable).
"""

from dataclasses import dataclass, asdict
import math


@dataclass
class ConfigCommodo:
    # =========================================================================
    # 1. TOLÉRANCES D'IMPRESSION 3D FDM & CHANFREINS
    # =========================================================================
    jeu_impression: float = 0.20          # Jeu radial / latéral standard FDM (mm)
    jeu_pivot_axial: float = 0.25         # Jeu axial sur l'axe de pivot du bras (mm)
    epaisseur_paroi: float = 3.5          # Épaisseur générale des parois FDM (mm)
    chanfrein_ext: float = 1.2            # Chanfrein esthétique/ergonomique externe (mm)
    chanfrein_int: float = 0.6            # Petit chanfrein d'entrée/impression (mm)

    # =========================================================================
    # 2. VISSERIE M4 (PRINCIPALE) & M2 (SWITCHS KW12-3)
    # =========================================================================
    # Vis M4 (DIN 912 CHC ou ISO 7380)
    m4_diam_nominal: float = 4.0          # Diamètre nominal M4
    m4_diam_passage: float = 4.2          # Passage libre hors jeu (+ jeu_impression appliqué)
    m4_diam_tete: float = 7.4             # Diamètre lamage tête de vis M4 (+ jeu_impression)
    m4_haut_tete: float = 4.2             # Profondeur lamage tête M4
    m4_ecrou_af: float = 7.0              # Surplat écrou hexagonal M4 (DIN 934 = 7.0 mm)
    m4_ecrou_ep: float = 3.4              # Profondeur logement écrou M4 (écrou = 3.2 mm)
    m4_utilise_inserts: bool = False      # False = logements écrous hexa M4, True = inserts filetés M4
    m4_diam_insert: float = 5.6           # Alésage pour insert laiton M4 à chaud (si activé)
    m4_prof_insert: float = 6.0           # Profondeur alésage insert M4

    # Vis M2 (fixation micro-rupteurs KW12-3)
    m2_diam_passage: float = 2.0          # Diamètre trou M2 (+ jeu_impression appliqué)
    m2_ecrou_af: float = 4.0              # Surplat écrou hexagonal M2 (DIN 934 = 4.0 mm)
    m2_ecrou_ep: float = 1.8              # Profondeur logement écrou M2

    # =========================================================================
    # 3. VOLANT LOGITECH G29 & PLATINE MODULABLE
    # =========================================================================
    diam_passage_colonne: float = 54.0    # Diamètre passage central colonne/nez G29
    platine_epaisseur: float = 8.0        # Épaisseur de la platine arrière modulable
    platine_larg: float = 114.0           # Largeur totale platine (X)
    platine_haut_haut: float = 56.0       # Extension vers +Y depuis l'axe colonne
    platine_haut_bas: float = 68.0        # Extension vers -Y depuis l'axe colonne
    platine_collier_diam_ext: float = 66.0  # Diamètre extérieur bague de centrage G29 (-Z)
    platine_collier_prof: float = 5.0     # Profondeur bague de centrage G29 vers -Z
    g29_entraxe_x: float = 68.0           # Entraxe horizontal de fixation G29 (standard Logitech 68 mm)
    g29_pos_y_haut: float = 46.0          # Position Y des trous oblongs supérieurs G29
    g29_pos_y_bas: float = -56.0          # Position Y des trous oblongs inférieurs G29
    g29_diam_trou: float = 6.2            # Diamètre vis M6 (ou 4.4 pour M4) sur platine G29
    g29_oblong_course: float = 6.0        # Amplitude de réglage horizontal des trous oblongs

    # Interface standard M4 : Platine <-> Base Centrale (4 vis M4)
    base_platine_m4_x: float = 32.0       # Demi-entraxe X (±32 mm -> entraxe 64 mm)
    base_platine_m4_y: float = 34.0       # Demi-entraxe Y (±34 mm -> entraxe 68 mm)

    # =========================================================================
    # 4. COMPOSANTS ÉLECTRONIQUES DE RÉFÉRENCE
    # =========================================================================
    # Arduino Pro Micro (33 x 18 mm)
    pro_micro_long: float = 33.0          # Longueur PCB (orientée selon Y)
    pro_micro_larg: float = 18.0          # Largeur PCB (orientée selon X)
    pro_micro_ep: float = 1.6             # Épaisseur PCB
    pro_micro_usb_larg: float = 9.0       # Largeur connecteur USB
    pro_micro_usb_long: float = 7.5       # Profondeur connecteur USB
    pro_micro_usb_haut: float = 3.4       # Hauteur connecteur USB
    pro_micro_usb_depass: float = 1.5     # Dépassement du port USB au-delà du bord PCB
    pro_micro_haut_total: float = 5.5     # Hauteur max PCB + composants / port USB

    # Micro-rupteur subminiature à galet KW12-3
    kw12_long: float = 20.0               # Longueur corps (~20 mm)
    kw12_haut: float = 10.0               # Hauteur corps (~10 mm)
    kw12_ep: float = 6.0                  # Épaisseur corps (~6 mm)
    kw12_entraxe_m2: float = 9.5          # Entraxe des 2 trous M2 (datasheet standard 9.5 mm)
    kw12_trou_dist_fond: float = 2.5      # Distance des trous M2 depuis le bord opposé au levier
    kw12_trou_diam: float = 2.2           # Diamètre des trous de fixation du switch
    kw12_patte_larg: float = 0.6          # Épaisseur d'une patte de soudure
    kw12_patte_long: float = 4.2          # Longueur des 3 pattes inférieures
    kw12_patte_prof: float = 3.0          # Largeur (selon Z) d'une patte
    kw12_levier_long: float = 17.0        # Longueur du levier métallique jusqu'à l'axe du galet
    kw12_levier_ep: float = 0.5           # Épaisseur lame métallique du levier
    kw12_levier_larg: float = 3.6         # Largeur lame métallique du levier
    kw12_galet_diam: float = 4.0          # Diamètre du galet en bout de levier
    kw12_galet_ep: float = 2.0            # Épaisseur du galet

    # Encodeur rotatif EC11 (corps 12x12, canon M7, axe 15-20 mm, 5 broches)
    ec11_corps_larg: float = 12.0         # Largeur corps carré (12 mm)
    ec11_corps_haut: float = 12.0         # Hauteur corps carré (12 mm)
    ec11_corps_prof: float = 6.5          # Profondeur corps (6.5 mm)
    ec11_canon_diam: float = 7.0          # Diamètre canon fileté M7
    ec11_canon_long: float = 7.0          # Longueur canon fileté M7
    ec11_axe_diam: float = 6.0            # Diamètre axe rotatif (6 mm)
    ec11_axe_long: float = 15.0           # Longueur totale axe au-delà du canon (15 à 20 mm)
    ec11_meplat_ep: float = 4.5           # Cote sur méplat D-shaft (4.5 mm sur Ø6 mm)
    ec11_meplat_long: float = 10.0        # Longueur du méplat depuis le bout de l'axe
    ec11_broche_long: float = 4.0         # Longueur des 5 broches

    # =========================================================================
    # 5. BASE CENTRALE (BOÎTIER PRINCIPAL + LOGEMENT PRO MICRO)
    # =========================================================================
    base_larg: float = 96.0               # Largeur corps principal (X ∈ [-48, +48])
    base_haut_haut: float = 48.0          # Extension supérieure (+Y)
    base_haut_bas: float = 68.0           # Extension inférieure (-Y, englobe le Pro Micro)
    base_prof: float = 34.0               # Profondeur totale (Z ∈ [0, 34])
    base_fond_ep: float = 6.0             # Épaisseur du fond arrière (Z ∈ [0, 6])
    # Oreilles latérales de fixation des supports de pivot (M4)
    oreille_larg: float = 12.5            # Dépassement latéral de chaque côté (X = ±48 -> ±60.5)
    oreille_haut: float = 52.0            # Hauteur totale de l'oreille (Y ∈ [-26, +26])
    oreille_ep: float = 8.0               # Épaisseur oreille (Z ∈ [0, 8])
    oreille_m4_x: float = 54.5            # Position X des vis M4 Base <-> Support Pivot
    oreille_m4_y: float = 18.0            # Position ±Y des vis M4 Base <-> Support Pivot
    # Vis M4 fermeture Capot Base (4 vis M4)
    capot_base_m4_x: float = 41.0         # ±X des vis M4 du capot de base
    capot_base_m4_y_haut: float = 41.0    # +Y des 2 vis supérieures
    capot_base_m4_y_bas: float = -61.0    # -Y des 2 vis inférieures
    # Position du PCB Arduino Pro Micro dans la base centrale
    pro_micro_pos_y: float = -48.0        # Centre Y du PCB (s'étend de -64.5 à -31.5)
    pro_micro_pos_z: float = 7.5          # Altitude Z de la face inférieure du PCB

    # =========================================================================
    # 6. SUPPORTS DE PIVOT (GAUCHE ET DROIT) & MÉCANISME DE CRANTAGE
    # =========================================================================
    pivot_x_interne: float = 48.0         # Face interne collée à base_centrale
    pivot_x_externe: float = 105.0        # Face externe (sortie du bras de commodo)
    pivot_demi_haut: float = 38.0         # Demi-hauteur (Y ∈ [-38, +38] -> hauteur 76 mm)
    pivot_prof: float = 34.0              # Même profondeur Z que base_centrale
    pivot_fond_ep: float = 6.0            # Épaisseur paroi arrière (Z ∈ [0, 6])
    pivot_centre_x: float = 82.0          # Position X de l'axe de pivot du bras (côté droit ; -82 à gauche)
    pivot_centre_y: float = 0.0           # Position Y de l'axe de pivot
    pivot_z_milieu: float = 20.0          # Plan médian Z du mécanisme (came + switchs + bras)
    pivot_bride_ep: float = 6.0           # Épaisseur bride serrage sur oreille (Z ∈ [8, 14])
    # Vis M4 fermeture Capot Pivot (4 vis M4 par côté)
    capot_pivot_m4_x_int: float = 55.0    # X interne des vis capot pivot
    capot_pivot_m4_x_ext: float = 99.0    # X externe des vis capot pivot
    capot_pivot_m4_y: float = 31.5        # ±Y des vis capot pivot
    # Positionnement des 2 switchs KW12-3 par support de pivot (côté droit, symétrique à gauche)
    kw12_pos_x: float = 76.0              # Centre X du corps du KW12-3
    kw12_pos_y: float = 24.0              # Centre ±Y du corps du KW12-3 (face levier à Y = ±19.0)
    # Mécanisme de crantage (languette flexible + logement ressort Ø5 mm optionnel)
    crantage_rayon: float = 18.5          # Rayon de la piste crantée sur la came
    crantage_prof_cran: float = 1.6       # Profondeur des 3 encoches de crantage (neutre, haut, bas)
    crantage_angle_cran: float = 16.0     # Angle des positions crantées (±16°)
    ressort_diam: float = 5.4             # Logement optionnel pour ressort stylo Ø5 mm

    # =========================================================================
    # 7. BRAS DE COMMODO (GAUCHE & DROIT) + CAME + LOGEMENT EC11
    # =========================================================================
    bras_longueur: float = 120.0          # Longueur depuis l'axe pivot jusqu'au bout du corps (mm)
    bras_angle_y: float = 0.0             # Inclinaison verticale au repos (°)
    bras_angle_z: float = 0.0             # Déport angulaire vers le conducteur (°) — 0° = à plat FDM
    bras_course_angle: float = 16.0       # Angle d'actionnement nominal haut/bas (±16°)
    bras_haut_y: float = 14.5             # Hauteur section du bras (selon Y)
    bras_ep_z: float = 15.0               # Épaisseur section du bras (selon Z)
    bras_canal_fil: float = 5.6           # Canal interne carré pour passage de 5 fils 28 AWG
    # Moyeu et came d'actionnement sur les galets KW12-3
    moyeu_diam_ext: float = 16.0          # Diamètre extérieur du moyeu pivot
    came_rayon_base: float = 17.5         # Rayon de base de la came (dégagé des galets au neutre)
    came_rayon_lobe: float = 21.2         # Rayon au sommet des 2 lobes d'actionnement des galets
    came_angle_lobe: float = 32.0         # Position angulaire des lobes depuis l'axe interne (±32°)
    came_ep_z: float = 10.0               # Épaisseur Z de la came (centrée sur pivot_z_milieu)
    # Tête porte-encodeur EC11 en bout de bras
    tete_ec11_diam: float = 25.0          # Diamètre extérieur de la tête porte-EC11
    tete_ec11_long: float = 24.0          # Longueur de la tête porte-EC11
    tete_ec11_paroi_avant: float = 3.0    # Épaisseur de la cloison de fixation du canon M7

    # =========================================================================
    # 8. MOLETTE ROTATIVE EC11
    # =========================================================================
    molette_diam_ext: float = 23.5        # Diamètre extérieur de la molette
    molette_long: float = 18.0            # Longueur totale de la molette
    molette_nb_cannelures: int = 16       # Nombre de cannelures de préhension
    molette_prof_cannelure: float = 1.0   # Profondeur des cannelures
    molette_lamage_ecrou_diam: float = 13.0  # Évidement arrière masquant l'écrou M7
    molette_lamage_ecrou_prof: float = 4.5   # Profondeur de l'évidement arrière

    # =========================================================================
    # 9. CAPOTS DE FERMETURE (VISSÉS EN M4)
    # =========================================================================
    capot_ep: float = 5.5                 # Épaisseur des couvercles avant (Z ∈ [34.0, 39.5])
    capot_levre_prof: float = 1.5         # Lèvre de centrage interne des capots

    # =========================================================================
    # PROPRIÉTÉS DÉRIVÉES (CALCULÉES AUTOMATIQUEMENT AVEC LES TOLÉRANCES)
    # =========================================================================
    @property
    def m4_trou(self) -> float:
        """Diamètre effectif d'un trou de passage M4 (avec jeu d'impression)."""
        return self.m4_diam_passage + self.jeu_impression

    @property
    def m4_lamage(self) -> float:
        """Diamètre effectif du lamage tête de vis M4."""
        return self.m4_diam_tete + self.jeu_impression

    @property
    def m4_ecrou_surplat(self) -> float:
        """Surplat effectif d'un logement hexagonal d'écrou M4."""
        return self.m4_ecrou_af + self.jeu_impression

    @property
    def m2_trou(self) -> float:
        """Diamètre effectif d'un trou M2 pour switch KW12-3."""
        return self.m2_diam_passage + self.jeu_impression

    @property
    def m2_ecrou_surplat(self) -> float:
        """Surplat effectif d'un logement hexagonal d'écrou M2."""
        return self.m2_ecrou_af + self.jeu_impression

    @property
    def ec11_trou_m7(self) -> float:
        """Diamètre effectif du perçage pour le canon fileté M7 de l'EC11."""
        return self.ec11_canon_diam + self.jeu_impression

    @property
    def pivot_larg(self) -> float:
        """Largeur totale (selon X) d'un boîtier support_pivot."""
        return self.pivot_x_externe - self.pivot_x_interne

    @property
    def pivot_centre_boite_x(self) -> float:
        """Centre géométrique X d'un boîtier support_pivot droit."""
        return 0.5 * (self.pivot_x_interne + self.pivot_x_externe)

    @property
    def kw12_galet_rel_x(self) -> float:
        """Décalage X du centre du galet par rapport au centre du corps KW12-3."""
        # Le levier est articulé près de +X (+8 mm du centre) et s'étend vers -X sur ~16 mm
        return 8.0 - (self.kw12_levier_long - 1.0)  # = -8.0 mm

    @property
    def kw12_galet_rel_y(self) -> float:
        """Décalage Y du centre du galet par rapport au centre du corps KW12-3 (vers la came)."""
        # Bord inférieur du corps à -5.0 mm, galet Ø4 mm à -3.0 mm en dessous du bord
        return -(self.kw12_haut / 2.0 + 3.0)  # = -8.0 mm

    @property
    def galet_droit_haut_xy(self) -> tuple[float, float]:
        """Coordonnées (X, Y) du centre du galet du switch supérieur droit au repos."""
        return (
            self.kw12_pos_x + self.kw12_galet_rel_x,
            self.kw12_pos_y + self.kw12_galet_rel_y,
        )

    @property
    def galet_rayon_repos(self) -> float:
        """Distance radiale du centre du galet par rapport à l'axe de pivot au repos."""
        gx, gy = self.galet_droit_haut_xy
        return math.hypot(gx - self.pivot_centre_x, gy - self.pivot_centre_y)

    @property
    def galet_angle_repos_deg(self) -> float:
        """Angle (en degrés depuis l'axe -X vers +Y) du galet supérieur droit."""
        gx, gy = self.galet_droit_haut_xy
        return math.degrees(math.atan2(gy - self.pivot_centre_y, self.pivot_centre_x - gx))

    def to_dict(self) -> dict:
        """Exporte toutes les cotes sous forme de dictionnaire Python."""
        return asdict(self)


# Instance globale par défaut importable directement par toutes les pièces
CFG = ConfigCommodo()
PARAMS = CFG.to_dict()


if __name__ == "__main__":
    print("=== Configuration CommodoSimRacing ===")
    for k, v in PARAMS.items():
        print(f"  {k:28s} = {v}")
    print("\n--- Vérifications cinématiques rapides ---")
    gx, gy = CFG.galet_droit_haut_xy
    print(f"  Centre pivot droit           = ({CFG.pivot_centre_x:.2f}, {CFG.pivot_centre_y:.2f}) mm")
    print(f"  Centre galet KW12 haut       = ({gx:.2f}, {gy:.2f}) mm")
    print(f"  Rayon galet au repos         = {CFG.galet_rayon_repos:.2f} mm")
    r_interne_galet = CFG.galet_rayon_repos - CFG.kw12_galet_diam / 2.0
    print(f"  Rayon bord interne galet     = {r_interne_galet:.2f} mm")
    print(f"  Jeu came au neutre           = {r_interne_galet - CFG.came_rayon_base:.2f} mm")
    print(f"  Enfoncement galet par lobe   = {CFG.came_rayon_lobe - r_interne_galet:.2f} mm")
    print(f"  Angle galet depuis -X        = {CFG.galet_angle_repos_deg:.2f}°")
    print(f"  Angle lobe + course          = {CFG.came_angle_lobe + CFG.bras_course_angle:.2f}°")
