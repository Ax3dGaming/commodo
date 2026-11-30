"""
support_pivot.py — Supports de pivot gauche et droit (boîtiers latéraux des commodos).

Caractéristiques mécaniques :
    - Vissés en M4 sur les oreilles latérales de base_centrale (2 vis M4 par côté).
    - Supportent 2 micro-rupteurs à galet KW12-3 (haut et bas) montés sur plots surélevés
      avec perçages M2 traversants + logements d'écrous M2 arrière.
    - Intègrent le mécanisme de crantage (languette élastique imprimable en 3D FDM + logement
      optionnel pour ressort Ø5 mm réglant la fermeté des 3 crans : neutre, haut, bas).
    - Lumière latérale de sortie du bras faisant office de butée mécanique de fin de course
      à ±18.5° (protège les switchs KW12-3 contre tout sur-effort).
    - Fenêtre de passage de câbles alignée avec base_centrale.
    - 4 bossages M4 (fentes d'écrous captives ou inserts) pour la fermeture par capot_pivot.
    - Symétrisation exacte entre côté droit (+X) et côté gauche (-X).
"""

import cadquery as cq
from config import CFG, ConfigCommodo
from cad_utils import (
    safe_chamfer,
    cut_cylinders_z,
    cut_hex_pockets_z,
    cut_m4_nut_or_insert_z,
)


def _add_pivot_capot_nut_slot(
    wp: cq.Workplane,
    x: float,
    y: float,
    dir_y: float,
    cfg: ConfigCommodo,
    z_top: float,
) -> cq.Workplane:
    """Perce le trou M4 vertical + fente d'écrou M4 orientée vers l'intérieur (dir_y) ou insert."""
    wp = cut_cylinders_z(wp, [(x, y)], cfg.m4_trou, z_top - 14.0, z_top + 0.5)
    if cfg.m4_utilise_inserts:
        wp = cut_m4_nut_or_insert_z(wp, [(x, y)], cfg, z_face=z_top, direction=-1)
    else:
        z_nut_bas = z_top - 10.0
        h_slot = cfg.m4_ecrou_ep + 0.2
        af = cfg.m4_ecrou_surplat
        hex_cut = (
            cq.Workplane("XY")
            .workplane(offset=z_nut_bas)
            .center(x, y)
            .polygon(nSides=6, diameter=af, circumscribed=True)
            .extrude(h_slot)
        )
        slot_cut = (
            cq.Workplane("XY")
            .workplane(offset=z_nut_bas)
            .center(x, y + dir_y * 4.0)
            .rect(af, 8.0)
            .extrude(h_slot)
        )
        wp = wp.cut(hex_cut).cut(slot_cut)
    return wp


def build_support_pivot(cfg: ConfigCommodo = CFG, cote: str = "droit") -> cq.Workplane:
    """
    Construit le support de pivot droit ('droit', X > 0) ou gauche ('gauche', X < 0)
    en position réelle par rapport au repère global.
    """
    if cote not in ("droit", "gauche"):
        raise ValueError(f"Paramètre cote invalide : {cote!r} (attendu 'droit' ou 'gauche').")

    x_int = cfg.pivot_x_interne           # 48.0
    x_ext = cfg.pivot_x_externe           # 105.0
    larg = x_ext - x_int                  # 57.0
    cx = 0.5 * (x_int + x_ext)            # 76.5
    demi_h = cfg.pivot_demi_haut          # 38.0
    haut = 2.0 * demi_h                   # 76.0
    Z_tot = cfg.pivot_prof                # 34.0
    fond = cfg.pivot_fond_ep              # 6.0
    paroi = cfg.epaisseur_paroi           # 3.5
    jeu = cfg.jeu_impression

    # 1. Boîtier principal (construit côté droit, puis miroir YZ si côté gauche)
    boitier = (
        cq.Workplane("XY")
        .center(cx, 0.0)
        .rect(larg, haut)
        .extrude(Z_tot)
    )
    boitier = safe_chamfer(boitier, 2.5, "|Z")

    # 2. Découpe arrière d'emboîtement sur l'oreille de base_centrale (Z ∈ [0, oreille_ep + jeu])
    oreille_x_max = x_int + cfg.oreille_larg + jeu         # 60.7 mm
    oreille_demi_y = cfg.oreille_haut / 2.0 + jeu          # 26.2 mm
    decoupe_oreille = (
        cq.Workplane("XY")
        .workplane(offset=-0.5)
        .center(0.5 * (x_int - 0.5 + oreille_x_max), 0.0)
        .rect(oreille_x_max - (x_int - 0.5), 2.0 * oreille_demi_y)
        .extrude(cfg.oreille_ep + jeu + 0.5)
    )
    boitier = boitier.cut(decoupe_oreille)

    # 3. Cavité interne principale (en laissant la bride de serrage sur l'oreille Z ∈ [8, 14])
    # Zone principale à droite de l'oreille (X ∈ [oreille_x_max, x_ext - paroi], Z ∈ [fond, Z_tot])
    cav1_x0 = oreille_x_max
    cav1_x1 = x_ext - paroi
    cav1 = (
        cq.Workplane("XY")
        .workplane(offset=fond)
        .center(0.5 * (cav1_x0 + cav1_x1), 0.0)
        .rect(cav1_x1 - cav1_x0, haut - 2.0 * paroi)
        .extrude(Z_tot - fond + 0.5)
    )
    boitier = boitier.cut(cav1)

    # Zone au-dessus de la bride d'oreille (X ∈ [x_int + paroi, oreille_x_max + 0.5], Z ∈ [z_bride_top, Z_tot])
    z_bride_top = cfg.oreille_ep + cfg.pivot_bride_ep  # 14.0 mm
    cav2_x0 = x_int + paroi
    cav2_x1 = oreille_x_max + 0.5
    cav2 = (
        cq.Workplane("XY")
        .workplane(offset=z_bride_top)
        .center(0.5 * (cav2_x0 + cav2_x1), 0.0)
        .rect(cav2_x1 - cav2_x0, haut - 2.0 * paroi)
        .extrude(Z_tot - z_bride_top + 0.5)
    )
    boitier = boitier.cut(cav2)

    # 4. Bossages d'angle M4 pour capot_pivot (4 coins : internes et externes)
    capot_pts = [
        (cfg.capot_pivot_m4_x_int, cfg.capot_pivot_m4_y),
        (cfg.capot_pivot_m4_x_int, -cfg.capot_pivot_m4_y),
        (cfg.capot_pivot_m4_x_ext, cfg.capot_pivot_m4_y),
        (cfg.capot_pivot_m4_x_ext, -cfg.capot_pivot_m4_y),
    ]
    bossages_capot = (
        cq.Workplane("XY")
        .workplane(offset=fond - 0.5)
        .pushPoints(capot_pts)
        .circle(5.2)
        .extrude(Z_tot - fond + 0.5)
    )
    boitier = boitier.union(bossages_capot)

    # 5. Deux plots surélevés de montage des micro-rupteurs KW12-3 (haut et bas)
    # Le corps du KW12-3 (ep = 6 mm) est centré sur pivot_z_milieu (20 mm) -> repose à Z = 17.0 mm
    z_siege_kw12 = cfg.pivot_z_milieu - cfg.kw12_ep / 2.0  # 17.0 mm
    for sign_y in (-1.0, 1.0):
        plot = (
            cq.Workplane("XY")
            .workplane(offset=fond - 0.5)
            .center(cfg.kw12_pos_x, sign_y * cfg.kw12_pos_y)
            .rect(cfg.kw12_long + 1.0, cfg.kw12_haut + 0.6)
            .extrude(z_siege_kw12 - fond + 0.5)
        )
        boitier = boitier.union(plot)

    # 6. Mécanisme de crantage intégré (languette flexible FDM + logement ressort Ø5 mm optionnel)
    # Position du nez de crantage : tangente la piste crantée à X = pivot_centre_x - crantage_rayon
    nez_x = cfg.pivot_centre_x - cfg.crantage_rayon + 0.6  # 64.1 mm (engage le cran de 1.6 mm)
    z_crant_bas = cfg.pivot_z_milieu - cfg.came_ep_z / 2.0 + 0.5  # 15.5 mm
    h_crant = cfg.came_ep_z - 1.0                                 # 9.0 mm

    # Deux piliers d'ancrage latéraux de la lame flexible en X = 58.0, Y = ±11.5
    piliers_crant = (
        cq.Workplane("XY")
        .workplane(offset=z_bride_top - 0.5)
        .pushPoints([(57.5, 11.5), (57.5, -11.5)])
        .rect(4.0, 4.0)
        .extrude(z_crant_bas + h_crant - z_bride_top + 0.5)
    )
    boitier = boitier.union(piliers_crant)

    # Lame élastique arquée + nez triangulaire arrondi en contact avec la came
    lame_pts = [
        (58.5, -11.5),
        (60.5, -11.5),
        (61.5, -3.0),
        (nez_x, 0.0),
        (61.5, 3.0),
        (60.5, 11.5),
        (58.5, 11.5),
        (59.6, 2.5),
        (61.4, 0.0),
        (59.6, -2.5),
    ]
    lame_crantage = (
        cq.Workplane("XY")
        .workplane(offset=z_crant_bas)
        .polyline(lame_pts)
        .close()
        .extrude(h_crant)
    )
    boitier = boitier.union(lame_crantage)

    # Logement cylindrique optionnel derrière la lame (pour ajouter un ressort Ø5 mm si souhaité)
    boss_ressort = (
        cq.Workplane("XY")
        .workplane(offset=z_bride_top - 0.5)
        .center(54.0, 0.0)
        .rect(5.5, 8.5)
        .extrude(z_crant_bas + h_crant - z_bride_top + 0.5)
    )
    boitier = boitier.union(boss_ressort)
    trou_ressort = (
        cq.Workplane("YZ")
        .workplane(offset=53.0)
        .center(0.0, cfg.pivot_z_milieu)
        .circle(cfg.ressort_diam / 2.0)
        .extrude(5.5)
    )
    boitier = boitier.cut(trou_ressort)

    # 7. Lumière de sortie du bras sur la paroi externe (X = x_ext) — sert aussi de butée ±18.5°
    slot_demi_y = 16.5
    slot_z_bas = cfg.pivot_z_milieu - (cfg.bras_ep_z / 2.0 + 0.6)
    slot_h_z = cfg.bras_ep_z + 1.2
    lumiere_bras = (
        cq.Workplane("XY")
        .workplane(offset=slot_z_bas)
        .center(x_ext - paroi / 2.0, 0.0)
        .rect(paroi + 2.5, 2.0 * slot_demi_y)
        .extrude(slot_h_z)
    )
    boitier = boitier.cut(lumiere_bras)

    # 8. Fenêtre de passage de câbles sur la paroi interne (alignée avec base_centrale)
    fenetre_fils = (
        cq.Workplane("XY")
        .workplane(offset=14.0)
        .center(x_int + paroi / 2.0, 0.0)
        .rect(paroi + 2.5, 16.0)
        .extrude(12.0)
    )
    boitier = boitier.cut(fenetre_fils)

    # 9. Perçages M4 de fixation Support Pivot <-> Base Centrale (sur la bride Z ∈ [8, 14])
    bride_m4_pts = [
        (cfg.oreille_m4_x, cfg.oreille_m4_y),
        (cfg.oreille_m4_x, -cfg.oreille_m4_y),
    ]
    boitier = cut_cylinders_z(boitier, bride_m4_pts, cfg.m4_trou, cfg.oreille_ep - 1.0, z_bride_top + 1.0)

    # 10. Perçages M2 + logements écrous M2 arrière pour les 2 switchs KW12-3
    trou_dx = cfg.kw12_entraxe_m2 / 2.0  # 4.75 mm
    trou_y_abs = cfg.kw12_pos_y + (cfg.kw12_haut / 2.0 - cfg.kw12_trou_dist_fond)  # 26.5 mm
    kw12_m2_pts = [
        (cfg.kw12_pos_x - trou_dx, trou_y_abs),
        (cfg.kw12_pos_x + trou_dx, trou_y_abs),
        (cfg.kw12_pos_x - trou_dx, -trou_y_abs),
        (cfg.kw12_pos_x + trou_dx, -trou_y_abs),
    ]
    boitier = cut_cylinders_z(boitier, kw12_m2_pts, cfg.m2_trou, -1.0, z_siege_kw12 + 1.0)
    boitier = cut_hex_pockets_z(boitier, kw12_m2_pts, cfg.m2_ecrou_surplat, -0.2, cfg.m2_ecrou_ep)

    # 11. Perçage central M4 de l'axe de pivot du bras + lamage tête de vis côté arrière (Z = 0)
    pivot_pt = [(cfg.pivot_centre_x, cfg.pivot_centre_y)]
    boitier = cut_cylinders_z(boitier, pivot_pt, cfg.m4_trou, -1.0, fond + 1.0)
    boitier = cut_cylinders_z(boitier, pivot_pt, cfg.m4_lamage, -0.2, min(cfg.m4_haut_tete, fond - 2.0))

    # 12. Perçages M4 + fentes écrous M4 (ou inserts) sur les 4 bossages du capot_pivot
    boitier = _add_pivot_capot_nut_slot(
        boitier, cfg.capot_pivot_m4_x_int, cfg.capot_pivot_m4_y, dir_y=-1.0, cfg=cfg, z_top=Z_tot
    )
    boitier = _add_pivot_capot_nut_slot(
        boitier, cfg.capot_pivot_m4_x_int, -cfg.capot_pivot_m4_y, dir_y=+1.0, cfg=cfg, z_top=Z_tot
    )
    boitier = _add_pivot_capot_nut_slot(
        boitier, cfg.capot_pivot_m4_x_ext, cfg.capot_pivot_m4_y, dir_y=-1.0, cfg=cfg, z_top=Z_tot
    )
    boitier = _add_pivot_capot_nut_slot(
        boitier, cfg.capot_pivot_m4_x_ext, -cfg.capot_pivot_m4_y, dir_y=+1.0, cfg=cfg, z_top=Z_tot
    )

    if cote == "gauche":
        boitier = boitier.mirror("YZ", union=False)

    return boitier


if __name__ == "__main__":
    for c in ("droit", "gauche"):
        m = build_support_pivot(cote=c)
        cq.exporters.export(m, f"support_pivot_{c}.step")
        print(f"Exporté : support_pivot_{c}.step")
