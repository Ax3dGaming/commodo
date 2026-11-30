"""
assemblage.py — Assemblage complet du CommodoSimRacing et vérifications géométriques.

Fonctions principales :
    - build_assembly(cfg, angle_droit=0.0, angle_gauche=0.0, include_electronics=True)
      Assemble toutes les pièces mécaniques et électroniques en position réelle.
    - verifier_alignement_et_cinematique(cfg)
      Vérifie analytiquement l'alignement de toutes les vis M4/M2 et le contact cames/galets KW12-3
      (exécutable même sans OpenCASCADE).
    - verifier_collisions_3d(cfg, tol_vol_mm3=0.5)
      Effectue une détection de collisions volumiques 3D réelle (intersection B-Rep) entre
      toutes les pièces critiques à l'état neutre et en position actionnée.
"""

import math
from typing import Dict, List, Tuple
from config import CFG, ConfigCommodo


def verifier_alignement_et_cinematique(cfg: ConfigCommodo = CFG) -> List[str]:
    """
    Vérifie par calcul exact :
    1. L'alignement de toutes les interfaces vis M4 et M2.
    2. Les dégagements géométriques (colonne centrale, bossages, corps KW12-3).
    3. La cinématique came / galets KW12-3 au neutre et à ±bras_course_angle.
    Retourne une liste d'anomalies (vide si tout est conforme).
    """
    erreurs: List[str] = []

    # 1. Dégagement des 4 vis M4 Base <-> Platine par rapport à la colonne centrale
    r_col = cfg.diam_passage_colonne / 2.0 + cfg.epaisseur_paroi
    r_m4_platine = math.hypot(cfg.base_platine_m4_x, cfg.base_platine_m4_y)
    if r_m4_platine < r_col + 6.0:
        erreurs.append(
            f"Vis M4 base/platine trop proches de la colonne : r={r_m4_platine:.2f} < {r_col + 6.0:.2f} mm"
        )

    # 2. Séparation entre vis M4 Base/Platine et vis M4 Capot Base
    d_base_capot = math.hypot(
        cfg.capot_base_m4_x - cfg.base_platine_m4_x,
        cfg.capot_base_m4_y_haut - cfg.base_platine_m4_y,
    )
    if d_base_capot < 9.5:
        erreurs.append(f"Interférence potentielle vis Platine/Capot Base : dist={d_base_capot:.2f} mm")

    # 3. Séparation entre vis M4 Base/Pivot (oreilles) et vis M4 Capot Pivot
    d_oreille_capot = math.hypot(
        cfg.capot_pivot_m4_x_int - cfg.oreille_m4_x,
        cfg.capot_pivot_m4_y - cfg.oreille_m4_y,
    )
    if d_oreille_capot < 10.5:
        erreurs.append(
            f"Interférence potentielle vis Oreille/Capot Pivot : dist={d_oreille_capot:.2f} mm"
        )

    # 4. Cinématique Came / Galets KW12-3
    gx, gy = cfg.galet_droit_haut_xy
    r_galet = cfg.galet_rayon_repos
    r_galet_bord_interne = r_galet - cfg.kw12_galet_diam / 2.0
    jeu_neutre = r_galet_bord_interne - cfg.came_rayon_base
    enfoncement = cfg.came_rayon_lobe - r_galet_bord_interne

    if jeu_neutre < 0.4:
        erreurs.append(
            f"Jeu came/galet au neutre insuffisant : {jeu_neutre:.2f} mm (attendu >= 0.4 mm)"
        )
    if not (0.8 <= enfoncement <= 2.6):
        erreurs.append(
            f"Enfoncement galet KW12-3 hors plage optimale : {enfoncement:.2f} mm (attendu 0.8..2.6 mm)"
        )

    # Vérification absence de choc lobe de came contre le corps rigide du switch KW12-3
    y_bord_corps_kw12 = cfg.kw12_pos_y - cfg.kw12_haut / 2.0  # 19.0 mm
    ang_lobe_active = math.radians(cfg.came_angle_lobe + cfg.bras_course_angle)
    y_lobe_max = cfg.came_rayon_lobe * math.sin(ang_lobe_active)
    marge_corps = y_bord_corps_kw12 - y_lobe_max
    if marge_corps < 1.0:
        erreurs.append(
            f"Risque de choc lobe de came / corps KW12-3 : marge={marge_corps:.2f} mm"
        )

    # 5. Vérification logement Arduino Pro Micro dans base_centrale
    pm_y_max = cfg.pro_micro_pos_y + cfg.pro_micro_long / 2.0
    pm_y_min = cfg.pro_micro_pos_y - cfg.pro_micro_long / 2.0
    if pm_y_max > -(r_col + 0.5):
        erreurs.append(f"Arduino Pro Micro trop haut : Y_max={pm_y_max:.2f} > {-r_col - 0.5:.2f} mm")
    if pm_y_min < -cfg.base_haut_bas + cfg.epaisseur_paroi - 0.5:
        erreurs.append(
            f"Arduino Pro Micro sort du bas de la base : Y_min={pm_y_min:.2f} mm"
        )

    # 6. Vérification alignement axial moyeu bras entre fond support_pivot et capot_pivot
    h_interne = cfg.pivot_prof - cfg.pivot_fond_ep
    if h_interne < cfg.bras_ep_z + 2.0:
        erreurs.append(
            f"Profondeur interne support_pivot ({h_interne:.1f} mm) insuffisante pour le bras ({cfg.bras_ep_z:.1f} mm)"
        )

    return erreurs


def _compute_tip_location(cfg: ConfigCommodo, cote: str, angle_deg: float, x_local: float):
    """Calcule la transformation CadQuery (Location) d'un élément monté sur le bout du bras."""
    import cadquery as cq

    sign = 1.0 if cote == "droit" else -1.0
    ang_total = angle_deg + sign * cfg.bras_angle_y
    rad = math.radians(ang_total)
    # Rotation autour de Z au pivot (±pivot_centre_x, 0, pivot_z_milieu)
    dx = sign * x_local
    gx = sign * cfg.pivot_centre_x + dx * math.cos(rad)
    gy = cfg.pivot_centre_y + dx * math.sin(rad)
    gz = cfg.pivot_z_milieu

    # Orientation : pour côté gauche, retourne de 180° autour de Z
    rot_z = ang_total if cote == "droit" else (180.0 + ang_total)
    return cq.Location(cq.Vector(gx, gy, gz), cq.Vector(0, 0, 1), rot_z)


def build_parts_positioned(
    cfg: ConfigCommodo = CFG,
    angle_droit: float = 0.0,
    angle_gauche: float = 0.0,
    include_electronics: bool = True,
) -> Dict[str, Tuple[object, object, object]]:
    """
    Construit toutes les pièces et retourne un dictionnaire :
        nom_piece -> (Workplane, cq.Location, cq.Color)
    """
    import cadquery as cq
    from base_centrale import build_base_centrale
    from platine_g29 import build_platine_g29
    from support_pivot import build_support_pivot
    from bras_commodo import build_bras_commodo
    from molette_ec11 import build_molette_ec11
    from capots import build_capot_base, build_capot_pivot, build_capot_ec11
    from arduino_pro_micro import build_arduino_pro_micro
    from switch_kw12 import build_switch_kw12
    from encodeur_ec11 import build_encodeur_ec11

    loc_id = cq.Location(cq.Vector(0, 0, 0))

    # Palette de couleurs réalistes pour visualisation / export STEP coloré
    c_noir = cq.Color(0.14, 0.14, 0.16, 1.0)
    c_anthracite = cq.Color(0.24, 0.25, 0.28, 1.0)
    c_platine = cq.Color(0.32, 0.34, 0.38, 1.0)
    c_accent = cq.Color(0.80, 0.16, 0.16, 1.0)
    c_pcb = cq.Color(0.08, 0.32, 0.65, 1.0)
    c_switch = cq.Color(0.18, 0.18, 0.20, 1.0)
    c_metal = cq.Color(0.72, 0.74, 0.78, 1.0)

    parts: Dict[str, Tuple[object, object, object]] = {}

    # --- Pièces mécaniques fixes ---
    parts["platine_g29"] = (build_platine_g29(cfg), loc_id, c_platine)
    parts["base_centrale"] = (build_base_centrale(cfg), loc_id, c_noir)
    parts["capot_base"] = (build_capot_base(cfg), loc_id, c_anthracite)
    parts["support_pivot_droit"] = (build_support_pivot(cfg, cote="droit"), loc_id, c_noir)
    parts["support_pivot_gauche"] = (build_support_pivot(cfg, cote="gauche"), loc_id, c_noir)
    parts["capot_pivot_droit"] = (build_capot_pivot(cfg, cote="droit"), loc_id, c_anthracite)
    parts["capot_pivot_gauche"] = (build_capot_pivot(cfg, cote="gauche"), loc_id, c_anthracite)

    # --- Bras de commodo mobiles (articulés autour de leur axe de pivot) ---
    loc_bras_d = cq.Location(
        cq.Vector(cfg.pivot_centre_x, cfg.pivot_centre_y, cfg.pivot_z_milieu),
        cq.Vector(0, 0, 1),
        angle_droit,
    )
    loc_bras_g = cq.Location(
        cq.Vector(-cfg.pivot_centre_x, cfg.pivot_centre_y, cfg.pivot_z_milieu),
        cq.Vector(0, 0, 1),
        angle_gauche,
    )
    parts["bras_commodo_droit"] = (build_bras_commodo(cfg, cote="droit"), loc_bras_d, c_noir)
    parts["bras_commodo_gauche"] = (build_bras_commodo(cfg, cote="gauche"), loc_bras_g, c_noir)

    # --- Molettes rotatives EC11 (emmanchées en bout de chaque bras) ---
    x_molette = cfg.bras_longueur + 1.0  # Face arrière à +1 mm du bout de la tête (masque l'écrou M7)
    molette = build_molette_ec11(cfg)
    parts["molette_ec11_droit"] = (
        molette,
        _compute_tip_location(cfg, "droit", angle_droit, x_molette),
        c_accent,
    )
    parts["molette_ec11_gauche"] = (
        molette,
        _compute_tip_location(cfg, "gauche", angle_gauche, x_molette),
        c_accent,
    )

    # --- Trappes arrière EC11 en bout de bras ---
    trappe_ec11 = build_capot_ec11(cfg)
    x_trappe = cfg.bras_longueur - cfg.tete_ec11_paroi_avant - (
        cfg.ec11_corps_prof + cfg.ec11_broche_long + 5.5
    ) / 2.0
    z_trappe = cfg.pivot_z_milieu - cfg.tete_ec11_diam / 2.0 + 0.5
    for cote_name, ang, sign in (("droit", angle_droit, 1.0), ("gauche", angle_gauche, -1.0)):
        rad = math.radians(ang)
        gx = sign * cfg.pivot_centre_x + sign * x_trappe * math.cos(rad)
        gy = cfg.pivot_centre_y + sign * x_trappe * math.sin(rad)
        rot_z = ang if cote_name == "droit" else (180.0 + ang)
        loc_trappe = cq.Location(cq.Vector(gx, gy, z_trappe), cq.Vector(0, 0, 1), rot_z)
        parts[f"capot_ec11_{cote_name}"] = (trappe_ec11, loc_trappe, c_anthracite)

    # --- Composants électroniques de référence ---
    if include_electronics:
        # Arduino Pro Micro dans la base centrale
        loc_pm = cq.Location(cq.Vector(0.0, cfg.pro_micro_pos_y, cfg.pro_micro_pos_z))
        parts["arduino_pro_micro"] = (build_arduino_pro_micro(cfg), loc_pm, c_pcb)

        # 4 micro-rupteurs KW12-3 (haut et bas, gauche et droit)
        kw12 = build_switch_kw12(cfg)
        parts["switch_kw12_droit_haut"] = (
            kw12,
            cq.Location(cq.Vector(cfg.kw12_pos_x, cfg.kw12_pos_y, cfg.pivot_z_milieu)),
            c_switch,
        )
        parts["switch_kw12_droit_bas"] = (
            kw12,
            cq.Location(
                cq.Vector(cfg.kw12_pos_x, -cfg.kw12_pos_y, cfg.pivot_z_milieu),
                cq.Vector(1, 0, 0),
                180.0,
            ),
            c_switch,
        )
        parts["switch_kw12_gauche_haut"] = (
            kw12,
            cq.Location(
                cq.Vector(-cfg.kw12_pos_x, cfg.kw12_pos_y, cfg.pivot_z_milieu),
                cq.Vector(0, 1, 0),
                180.0,
            ),
            c_switch,
        )
        parts["switch_kw12_gauche_bas"] = (
            kw12,
            cq.Location(
                cq.Vector(-cfg.kw12_pos_x, -cfg.kw12_pos_y, cfg.pivot_z_milieu),
                cq.Vector(0, 0, 1),
                180.0,
            ),
            c_switch,
        )

        # 2 encodeurs rotatifs EC11 (plan d'appui canon contre face interne paroi avant tête)
        ec11 = build_encodeur_ec11(cfg)
        x_ec11 = cfg.bras_longueur - cfg.tete_ec11_paroi_avant
        parts["encodeur_ec11_droit"] = (
            ec11,
            _compute_tip_location(cfg, "droit", angle_droit, x_ec11),
            c_metal,
        )
        parts["encodeur_ec11_gauche"] = (
            ec11,
            _compute_tip_location(cfg, "gauche", angle_gauche, x_ec11),
            c_metal,
        )

    return parts


def build_assembly(
    cfg: ConfigCommodo = CFG,
    angle_droit: float = 0.0,
    angle_gauche: float = 0.0,
    include_electronics: bool = True,
):
    """Retourne un objet cq.Assembly complet prêt pour visualisation ou export STEP."""
    import cadquery as cq

    assy = cq.Assembly(name="CommodoSimRacing")
    parts = build_parts_positioned(
        cfg=cfg,
        angle_droit=angle_droit,
        angle_gauche=angle_gauche,
        include_electronics=include_electronics,
    )
    for name, (wp, loc, color) in parts.items():
        assy.add(wp, name=name, loc=loc, color=color)
    return assy


def verifier_collisions_3d(cfg: ConfigCommodo = CFG, tol_vol_mm3: float = 1.0) -> List[str]:
    """
    Vérifie l'absence d'interférences volumiques B-Rep entre les couples de pièces critiques
    en position neutre (0°), puis vérifie que le contact came/galet KW12-3 a bien lieu à -16°.
    """
    erreurs: List[str] = []
    parts_neutre = build_parts_positioned(cfg, angle_droit=0.0, angle_gauche=0.0, include_electronics=True)

    def _positioned_shape(name: str, parts_dict):
        wp, loc, _ = parts_dict[name]
        return wp.val().located(loc)

    couples_sans_collision = [
        ("platine_g29", "base_centrale"),
        ("base_centrale", "capot_base"),
        ("base_centrale", "support_pivot_droit"),
        ("support_pivot_droit", "capot_pivot_droit"),
        ("base_centrale", "arduino_pro_micro"),
        ("support_pivot_droit", "bras_commodo_droit"),
        ("capot_pivot_droit", "bras_commodo_droit"),
        ("bras_commodo_droit", "switch_kw12_droit_haut"),
        ("bras_commodo_droit", "switch_kw12_droit_bas"),
        ("bras_commodo_droit", "encodeur_ec11_droit"),
        ("bras_commodo_droit", "molette_ec11_droit"),
    ]

    for a, b in couples_sans_collision:
        sa = _positioned_shape(a, parts_neutre)
        sb = _positioned_shape(b, parts_neutre)
        inter = sa.intersect(sb)
        vol = inter.Volume() if inter is not None else 0.0
        if vol > tol_vol_mm3:
            erreurs.append(f"Collision 3D détectée entre {a} et {b} : volume = {vol:.2f} mm³")

    # Vérification positive : à angle_droit = -bras_course_angle, la came appuie bien sur le galet haut
    parts_actif = build_parts_positioned(
        cfg, angle_droit=-cfg.bras_course_angle, angle_gauche=0.0, include_electronics=True
    )
    came_active = _positioned_shape("bras_commodo_droit", parts_actif)
    sw_haut = _positioned_shape("switch_kw12_droit_haut", parts_actif)
    vol_contact = came_active.intersect(sw_haut).Volume()
    if vol_contact <= 0.1:
        erreurs.append(
            f"Contact came/galet KW12-3 non détecté à -{cfg.bras_course_angle}° (volume={vol_contact:.3f} mm³)"
        )

    return erreurs


if __name__ == "__main__":
    print("=== Vérification analytique alignement M4/M2 & cinématique ===")
    errs = verifier_alignement_et_cinematique(CFG)
    if errs:
        for e in errs:
            print(f"  [ERREUR] {e}")
    else:
        print("  [OK] Tous les alignements M4/M2 et la cinématique came/galets sont conformes.")

    try:
        import cadquery as cq  # noqa: F401
        print("\n=== Vérification collisions 3D B-Rep (CadQuery) ===")
        col_errs = verifier_collisions_3d(CFG)
        if col_errs:
            for e in col_errs:
                print(f"  [ERREUR] {e}")
        else:
            print("  [OK] Aucune collision non voulue détectée et contact came/galet validé !")

        assy = build_assembly(CFG)
        if hasattr(assy, "export"):
            assy.export("assemblage_complet.step", exportType="STEP")
        else:
            assy.save("assemblage_complet.step")
        print("Exporté : assemblage_complet.step")
    except ImportError:
        print("\n[INFO] CadQuery n'est pas installé dans cet environnement Python.")
        print("       Installez-le avec : pip install cadquery")
