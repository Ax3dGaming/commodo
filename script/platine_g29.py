"""
platine_g29.py — Platine arrière modulable de fixation sur volant Logitech G29 (ou autre base).

Caractéristiques mécaniques :
    - S'étend sur Z ∈ [-platine_epaisseur, 0] (plaquée à l'arrière de base_centrale en Z = 0).
    - Bague de centrage cylindrique vers -Z s'ajustant sur le nez du carter du G29.
    - Passage central de colonne Ø = diam_passage_colonne (54 mm).
    - 4 perçages M4 standardisés avec logements d'écrous M4 captifs côté -Z pour solidariser
      base_centrale (interface universelle : il suffit de modifier les entraxes G29 dans
      config.py pour adapter le commodo à un Thrustmaster, Fanatec, Moza ou Simagic).
    - 4 trous oblongs de réglage (entraxe horizontal G29 = 68 mm par défaut) pour fixation
      directe sur support/étrier G29 ou profilé aluminium.
"""

import cadquery as cq
from config import CFG, ConfigCommodo
from cad_utils import (
    safe_chamfer,
    cut_cylinders_z,
    cut_m4_nut_or_insert_z,
    cut_oblong_slots_z,
)


def build_platine_g29(cfg: ConfigCommodo = CFG) -> cq.Workplane:
    """Construit la platine modulable G29 en position réelle (Z ∈ [-platine_epaisseur, 0])."""
    W = cfg.platine_larg
    H_top = cfg.platine_haut_haut
    H_bot = cfg.platine_haut_bas
    H_tot = H_top + H_bot
    Y_ctr = 0.5 * (H_top - H_bot)  # -6.0 mm
    ep = cfg.platine_epaisseur

    # 1. Plaque principale arrière (Z ∈ [-ep, 0])
    plaque = (
        cq.Workplane("XY")
        .workplane(offset=-ep)
        .center(0.0, Y_ctr)
        .rect(W, H_tot)
        .extrude(ep)
    )
    plaque = safe_chamfer(plaque, 5.0, "|Z")
    plaque = safe_chamfer(plaque, cfg.chanfrein_int, ">Z")

    # 2. Bague de centrage sur le carter du Logitech G29 (dépasse vers -Z)
    if cfg.platine_collier_prof > 0.0:
        collier = (
            cq.Workplane("XY")
            .workplane(offset=-ep - cfg.platine_collier_prof)
            .circle(cfg.platine_collier_diam_ext / 2.0)
            .extrude(cfg.platine_collier_prof + 0.5)
        )
        collier = safe_chamfer(collier, cfg.chanfrein_int, "<Z")
        plaque = plaque.union(collier)

    # 3. Passage central de la colonne de direction (concentricité exacte avec base_centrale)
    plaque = cut_cylinders_z(
        plaque,
        [(0.0, 0.0)],
        cfg.diam_passage_colonne,
        -ep - cfg.platine_collier_prof - 1.0,
        1.0,
    )

    # 4. Interface universelle M4 : Platine <-> Base Centrale (4 vis M4)
    base_m4_pts = [
        (-cfg.base_platine_m4_x, cfg.base_platine_m4_y),
        (cfg.base_platine_m4_x, cfg.base_platine_m4_y),
        (-cfg.base_platine_m4_x, -cfg.base_platine_m4_y),
        (cfg.base_platine_m4_x, -cfg.base_platine_m4_y),
    ]
    plaque = cut_cylinders_z(plaque, base_m4_pts, cfg.m4_trou, -ep - 1.0, 1.0)
    # Écrous hexagonaux M4 captifs (ou inserts) côté arrière (-Z) de la platine
    plaque = cut_m4_nut_or_insert_z(plaque, base_m4_pts, cfg, z_face=-ep, direction=+1)

    # 5. Trous oblongs modulables de fixation sur volant G29 / support cockpit
    g29_dx = cfg.g29_entraxe_x / 2.0
    g29_pts = [
        (-g29_dx, cfg.g29_pos_y_haut),
        (g29_dx, cfg.g29_pos_y_haut),
        (-g29_dx, cfg.g29_pos_y_bas),
        (g29_dx, cfg.g29_pos_y_bas),
    ]
    plaque = cut_oblong_slots_z(
        plaque,
        g29_pts,
        diam=cfg.g29_diam_trou,
        course_x=cfg.g29_oblong_course,
        z_start=-ep - 1.0,
        z_end=1.0,
    )

    return plaque


if __name__ == "__main__":
    model = build_platine_g29()
    cq.exporters.export(model, "platine_g29.step")
    print("Exporté : platine_g29.step")

