"""
switch_kw12.py — Modèle 3D de référence du micro-rupteur à galet KW12-3.

Repère local de la pièce (configuration switch SUPÉRIEUR côté droit) :
    - Origine (0, 0, 0) : Centre géométrique du corps rectangulaire (20 × 10 × 6 mm).
    - Longueur (20 mm) selon X (X ∈ [-10, +10]).
    - Hauteur (10 mm) selon Y (Y ∈ [-5, +5]).
    - Épaisseur (6 mm) selon Z (Z ∈ [-3, +3]).
    - Les 3 pattes de soudure sortent par la face supérieure (+Y = +5 mm).
    - Le bouton poussoir + levier à galet se trouvent sur la face inférieure (-Y = -5 mm),
      articulé côté +X (+8 mm) et tendant le galet côté -X (-8 mm, Y = -8 mm) pour venir
      au contact de la came du bras de commodo.
    - 2 trous de fixation M2 (Ø2.2 mm) espacés de 9.5 mm selon X, à 2.5 mm du bord +Y
      (donc Y = +2.5 mm, X = ±4.75 mm).
"""

import math
import cadquery as cq
from config import CFG, ConfigCommodo


def build_switch_kw12(cfg: ConfigCommodo = CFG) -> cq.Workplane:
    """Construit la géométrie de référence d'un micro-rupteur subminiature à galet KW12-3."""
    L = cfg.kw12_long
    H = cfg.kw12_haut
    T = cfg.kw12_ep

    # 1. Corps principal rectangulaire centré en (0, 0, 0)
    corps = cq.Workplane("XY").box(L, H, T, centered=(True, True, True))

    # 2. Deux trous de fixation M2 traversants selon Z
    trou_y = H / 2.0 - cfg.kw12_trou_dist_fond  # +2.5 mm
    trou_dx = cfg.kw12_entraxe_m2 / 2.0         # ±4.75 mm
    trous = (
        cq.Workplane("XY")
        .workplane(offset=-T / 2.0 - 0.5)
        .pushPoints([(-trou_dx, trou_y), (trou_dx, trou_y)])
        .circle(cfg.kw12_trou_diam / 2.0)
        .extrude(T + 1.0)
    )
    corps = corps.cut(trous)

    # 3. Trois pattes électriques (COM, NO, NC) sortant côté +Y
    patte_xs = [-6.5, 0.0, 6.5]
    pattes = (
        cq.Workplane("XY")
        .workplane(offset=-cfg.kw12_patte_prof / 2.0)
        .pushPoints([(px, H / 2.0 + cfg.kw12_patte_long / 2.0) for px in patte_xs])
        .rect(cfg.kw12_patte_larg, cfg.kw12_patte_long)
        .extrude(cfg.kw12_patte_prof)
    )

    # 4. Petit poussoir d'actionnement interne sous la face -Y
    poussoir = (
        cq.Workplane("XY")
        .center(-2.5, -H / 2.0 - 0.8)
        .box(2.2, 1.6, 2.2, centered=(True, True, True))
    )

    # 5. Levier métallique articulé en (+8.0, -5.0) jusqu'au centre du galet (-8.0, -8.0)
    piv_x, piv_y = 8.0, -H / 2.0
    gal_x, gal_y = cfg.kw12_galet_rel_x, cfg.kw12_galet_rel_y
    dx = gal_x - piv_x
    dy = gal_y - piv_y
    lev_len = math.hypot(dx, dy)
    lev_ang_deg = math.degrees(math.atan2(dy, dx))
    mid_x = 0.5 * (piv_x + gal_x)
    mid_y = 0.5 * (piv_y + gal_y)

    levier = (
        cq.Workplane("XY")
        .center(mid_x, mid_y)
        .transformed(rotate=(0.0, 0.0, lev_ang_deg))
        .box(lev_len, cfg.kw12_levier_ep, cfg.kw12_levier_larg, centered=(True, True, True))
    )

    # 6. Galet cylindrique en bout de levier
    galet = (
        cq.Workplane("XY")
        .workplane(offset=-cfg.kw12_galet_ep / 2.0)
        .center(gal_x, gal_y)
        .circle(cfg.kw12_galet_diam / 2.0)
        .extrude(cfg.kw12_galet_ep)
    )

    return corps.union(pattes).union(poussoir).union(levier).union(galet)


if __name__ == "__main__":
    model = build_switch_kw12()
    cq.exporters.export(model, "switch_kw12.step")
    print("Exporté : switch_kw12.step")

