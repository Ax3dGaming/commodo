"""
bras_commodo.py — Bras de commodo gauche et droit (clignotants/phares et essuie-glaces).

Repère local de la pièce :
    - Origine (0, 0, 0) : Centre de l'axe de pivot (axe Z), plan médian du bras à Z = 0.
      (En assemblage réel : translaté à (±pivot_centre_x, pivot_centre_y, pivot_z_milieu)).
    - Côté droit ('droit') : le bras s'étend vers +X, la came vers -X.
    - Côté gauche ('gauche') : miroir exact par rapport au plan YZ (bras vers -X, came vers +X).

Caractéristiques mécaniques :
    - Moyeu de pivot Ø16 mm avec alésage central M4 traversant.
    - Came d'actionnement à 2 lobes (±32°, R = 21.2 mm) actionnant les galets des switchs KW12-3
      dès ±16° de débattement, + piste de crantage à 3 encoches (neutre, haut, bas).
    - Bras creux (canal interne 5.6 × 5.6 mm) permettant le passage de 5 fils 28 AWG jusqu'à
      l'encodeur EC11 en bout, avec sortie de câbles côté arrière à l'intérieur du boîtier pivot.
    - Tête ergonomique cylindrique en bout avec logement carré anti-rotation pour l'EC11,
      perçage frontal M7 (Ø7.2 mm) et trappe arrière de montage/soudage.
"""

import math
import cadquery as cq
from config import CFG, ConfigCommodo
from cad_utils import safe_chamfer


def _cam_radius_at_phi(phi_deg: float, cfg: ConfigCommodo) -> float:
    """
    Calcule le rayon polaire de la came pour un angle phi_deg mesuré depuis l'axe interne (-X).
    phi_deg ∈ [-85°, +85°].
    """
    r = cfg.came_rayon_base
    abs_phi = abs(phi_deg)

    # 1. Zone de crantage centrale (autour de 0° et ±crantage_angle_cran)
    crant_limit = cfg.crantage_angle_cran + 5.0
    if abs_phi <= crant_limit:
        # Transition douce vers crantage_rayon
        if abs_phi <= crant_limit - 3.0:
            r = cfg.crantage_rayon
        else:
            t = (crant_limit - abs_phi) / 3.0
            r = cfg.came_rayon_base + (cfg.crantage_rayon - cfg.came_rayon_base) * t

        # 3 encoches de crantage en V arrondi à 0°, +angle_cran et -angle_cran
        notch_half_w = 4.2
        for center_ang in (0.0, cfg.crantage_angle_cran, -cfg.crantage_angle_cran):
            d = abs(phi_deg - center_ang)
            if d < notch_half_w:
                # Profil cosinus doux évitant les arêtes vives en impression FDM
                depth = cfg.crantage_prof_cran * 0.5 * (1.0 + math.cos(math.pi * d / notch_half_w))
                r -= depth

    # 2. Deux lobes d'actionnement des galets KW12-3 à ±came_angle_lobe (±32°)
    lobe_half_w = 11.0
    for lobe_ang in (cfg.came_angle_lobe, -cfg.came_angle_lobe):
        d = abs(phi_deg - lobe_ang)
        if d < lobe_half_w:
            bump = (cfg.came_rayon_lobe - cfg.came_rayon_base) * 0.5 * (
                1.0 + math.cos(math.pi * d / lobe_half_w)
            )
            r = max(r, cfg.came_rayon_base + bump)

    return r


def build_bras_commodo(cfg: ConfigCommodo = CFG, cote: str = "droit") -> cq.Workplane:
    """
    Construit le bras de commodo droit ('droit') ou gauche ('gauche') dans son repère local
    centré sur l'axe de pivot (0, 0, 0).
    """
    if cote not in ("droit", "gauche"):
        raise ValueError(f"Paramètre cote invalide : {cote!r} (attendu 'droit' ou 'gauche').")

    jeu = cfg.jeu_impression
    # Hauteur disponible entre le fond de support_pivot et capot_pivot
    h_interne_boitier = cfg.pivot_prof - cfg.pivot_fond_ep  # 28.0 mm
    h_moyeu = h_interne_boitier - 2.0 * cfg.jeu_pivot_axial  # 27.5 mm

    # 1. Moyeu central de pivot (Z ∈ [-h_moyeu/2, +h_moyeu/2])
    moyeu = (
        cq.Workplane("XY")
        .workplane(offset=-h_moyeu / 2.0)
        .circle(cfg.moyeu_diam_ext / 2.0)
        .extrude(h_moyeu)
    )
    moyeu = safe_chamfer(moyeu, cfg.chanfrein_int, ">Z or <Z")

    # 2. Came d'actionnement + crantage côté interne (-X), centrée en Z ∈ [-came_ep_z/2, +came_ep_z/2]
    n_pts = 120
    phi_min, phi_max = -85.0, 85.0
    cam_pts = [(0.0, -cfg.moyeu_diam_ext * 0.45)]
    for i in range(n_pts + 1):
        phi = phi_min + (phi_max - phi_min) * (i / n_pts)
        r = _cam_radius_at_phi(phi, cfg)
        rad = math.radians(phi)
        cam_pts.append((-r * math.cos(rad), r * math.sin(rad)))
    cam_pts.append((0.0, cfg.moyeu_diam_ext * 0.45))

    came = (
        cq.Workplane("XY")
        .workplane(offset=-cfg.came_ep_z / 2.0)
        .polyline(cam_pts)
        .close()
        .extrude(cfg.came_ep_z)
    )
    came = safe_chamfer(came, cfg.chanfrein_int, ">Z or <Z")

    # 3. Tige ergonomique du bras vers +X (X ∈ [0, x_debut_tete])
    x_debut_tete = cfg.bras_longueur - cfg.tete_ec11_long  # 96.0 mm
    # Section octogonale/chanfreinée dans le plan YZ (extrudée selon +X)
    hy = cfg.bras_haut_y / 2.0
    hz = cfg.bras_ep_z / 2.0
    ch = min(2.4, hy * 0.35, hz * 0.35)
    section_bras = [
        (-hy + ch, -hz),
        (hy - ch, -hz),
        (hy, -hz + ch),
        (hy, hz - ch),
        (hy - ch, hz),
        (-hy + ch, hz),
        (-hy, hz - ch),
        (-hy, -hz + ch),
    ]
    tige = (
        cq.Workplane("YZ")
        .workplane(offset=0.0)
        .polyline(section_bras)
        .close()
        .extrude(x_debut_tete + 3.0)  # +3 mm de recouvrement dans la tête
    )

    # 4. Tête cylindrique porte-encodeur EC11 en bout de bras (X ∈ [x_debut_tete, bras_longueur])
    r_tete = cfg.tete_ec11_diam / 2.0
    tete = (
        cq.Workplane("YZ")
        .workplane(offset=x_debut_tete)
        .circle(r_tete)
        .extrude(cfg.tete_ec11_long)
    )
    tete = safe_chamfer(tete, cfg.chanfrein_ext, ">X or <X")

    # Assemblage du corps plein du bras (avec éventuel angle ergonomique sur la tige+tête)
    tige_et_tete = tige.union(tete)
    if abs(cfg.bras_angle_y) > 1e-6:
        tige_et_tete = tige_et_tete.rotate((0, 0, 0), (0, 0, 1), cfg.bras_angle_y)
    if abs(cfg.bras_angle_z) > 1e-6:
        tige_et_tete = tige_et_tete.rotate((0, 0, 0), (0, 1, 0), -cfg.bras_angle_z)

    corps = moyeu.union(came).union(tige_et_tete)

    # 5. Canal interne creux pour le passage des 5 fils 28 AWG (de X = 11 à l'intérieur de la tête)
    x_paroi_ec11 = cfg.bras_longueur - cfg.tete_ec11_paroi_avant  # 117.0 mm
    canal_x0 = cfg.moyeu_diam_ext / 2.0 + 3.0                     # 11.0 mm
    canal_len = (x_paroi_ec11 - 4.0) - canal_x0
    canal = (
        cq.Workplane("YZ")
        .workplane(offset=canal_x0)
        .rect(cfg.bras_canal_fil, cfg.bras_canal_fil)
        .extrude(canal_len)
    )

    # Sortie de câbles côté arrière (-Z) près du pivot (à l'intérieur du boîtier support_pivot)
    sortie_fils = (
        cq.Workplane("XY")
        .workplane(offset=-hz - 1.0)
        .center(canal_x0 + 4.0, 0.0)
        .rect(8.0, cfg.bras_canal_fil)
        .extrude(hz + 1.0)
    )

    # 6. Logement carré anti-rotation de l'encodeur EC11 + perçage canon M7 en bout de tête
    ec11_w = cfg.ec11_corps_larg + 2.0 * jeu  # 12.4 mm
    ec11_h = cfg.ec11_corps_haut + 2.0 * jeu  # 12.4 mm
    ec11_cav_len = cfg.ec11_corps_prof + cfg.ec11_broche_long + 3.5  # 14.0 mm (place pour soudures)
    ec11_cav_x0 = x_paroi_ec11 - ec11_cav_len  # 103.0 mm

    cavite_ec11 = (
        cq.Workplane("YZ")
        .workplane(offset=ec11_cav_x0)
        .rect(ec11_h, ec11_w)
        .extrude(ec11_cav_len)
    )

    # Dégagement latéral à l'arrière du corps EC11 pour les 2 pattes métalliques de maintien
    degagement_pattes = (
        cq.Workplane("YZ")
        .workplane(offset=ec11_cav_x0)
        .rect(ec11_h, ec11_w + 2.0)
        .extrude(max(3.0, ec11_cav_len - cfg.ec11_corps_prof + 0.3))
    )
    cavite_ec11 = cavite_ec11.union(degagement_pattes)

    # Trappe d'insertion EC11 et de soudage des fils 28 AWG sur la face arrière (-Z) de la tête
    trappe_len = ec11_cav_len + 2.0
    trappe_x0 = x_paroi_ec11 - trappe_len
    trappe_ec11 = (
        cq.Workplane("XY")
        .workplane(offset=-r_tete - 1.0)
        .center(trappe_x0 + trappe_len / 2.0, 0.0)
        .rect(trappe_len, ec11_h)
        .extrude(r_tete + 1.0)
    )

    # Perçage frontal M7 pour le canon fileté de l'EC11 (Ø = ec11_trou_m7 = 7.2 mm)
    trou_m7 = (
        cq.Workplane("YZ")
        .workplane(offset=x_paroi_ec11 - 1.0)
        .circle(cfg.ec11_trou_m7 / 2.0)
        .extrude(cfg.tete_ec11_paroi_avant + 2.0)
    )

    # Applique les éventuelles rotations ergonomiques aux découpes de la tige/tête
    decoupes_bras = canal.union(sortie_fils).union(cavite_ec11).union(trappe_ec11).union(trou_m7)
    if abs(cfg.bras_angle_y) > 1e-6:
        decoupes_bras = decoupes_bras.rotate((0, 0, 0), (0, 0, 1), cfg.bras_angle_y)
    if abs(cfg.bras_angle_z) > 1e-6:
        decoupes_bras = decoupes_bras.rotate((0, 0, 0), (0, 1, 0), -cfg.bras_angle_z)

    corps = corps.cut(decoupes_bras)

    # 7. Alésage central M4 de l'axe de pivot (traversant le moyeu selon Z)
    trou_pivot = (
        cq.Workplane("XY")
        .workplane(offset=-h_moyeu / 2.0 - 1.0)
        .circle(cfg.m4_trou / 2.0)
        .extrude(h_moyeu + 2.0)
    )
    corps = corps.cut(trou_pivot)

    if cote == "gauche":
        corps = corps.mirror("YZ", union=False)

    return corps


if __name__ == "__main__":
    for c in ("droit", "gauche"):
        m = build_bras_commodo(cote=c)
        cq.exporters.export(m, f"bras_commodo_{c}.step")
        print(f"Exporté : bras_commodo_{c}.step")
