"""
base_centrale.py — Boîtier principal central du CommodoSimRacing.

Caractéristiques mécaniques :
    - S'étend sur Z ∈ [0, base_prof] (34 mm) autour de l'axe colonne (0, 0).
    - Passage central de la colonne de direction Ø = diam_passage_colonne (54 mm).
    - Compartiment inférieur dédié à l'Arduino Pro Micro (rails d'appui + guides latéraux
      + fenêtre de sortie USB inférieure).
    - Canaux internes latéraux + fenêtres de passage de câbles vers les supports de pivot.
    - 4 perçages M4 (avec puits d'accès supérieur) pour fixation sur platine_g29.
    - 2 oreilles latérales (gauche et droite) avec 2 logements écrous/inserts M4 par côté
      pour visser support_pivot gauche et droit.
    - 4 bossages d'angle M4 (avec fentes d'écrous M4 captives ou inserts) pour visser capot_base.
"""

import cadquery as cq
from config import CFG, ConfigCommodo
from cad_utils import (
    safe_chamfer,
    cut_cylinders_z,
    cut_m4_nut_or_insert_z,
)


def _add_side_nut_slot_m4(
    wp: cq.Workplane,
    x: float,
    y: float,
    dir_x: float,
    cfg: ConfigCommodo,
    z_top: float,
) -> cq.Workplane:
    """
    Découpe un trou vertical M4 + logement d'écrou M4 glissière latérale (ou insert M4)
    dans un bossage de fermeture de capot.
    dir_x = -1 pour ouvrir la fente vers -X (bossage à droite), +1 vers +X (bossage à gauche).
    """
    # Perçage M4 vertical depuis le dessus du bossage
    wp = cut_cylinders_z(wp, [(x, y)], cfg.m4_trou, z_top - 14.0, z_top + 0.5)

    if cfg.m4_utilise_inserts:
        wp = cut_m4_nut_or_insert_z(wp, [(x, y)], cfg, z_face=z_top, direction=-1)
    else:
        # Logement hexagonal M4 centré à z_nut + fente d'insertion glissière vers l'intérieur
        z_nut_bas = z_top - 10.0
        h_slot = cfg.m4_ecrou_ep + 0.2
        af = cfg.m4_ecrou_surplat
        # Hexagone centré sur (x, y)
        hex_cut = (
            cq.Workplane("XY")
            .workplane(offset=z_nut_bas)
            .center(x, y)
            .polygon(nSides=6, diameter=af, circumscribed=True)
            .extrude(h_slot)
        )
        # Fente rectangulaire d'entrée depuis l'intérieur de la cavité
        slot_len = 8.0
        slot_cut = (
            cq.Workplane("XY")
            .workplane(offset=z_nut_bas)
            .center(x + dir_x * (slot_len / 2.0), y)
            .rect(slot_len, af)
            .extrude(h_slot)
        )
        wp = wp.cut(hex_cut).cut(slot_cut)
    return wp


def build_base_centrale(cfg: ConfigCommodo = CFG) -> cq.Workplane:
    """Construit la pièce base_centrale en position réelle (Z ∈ [0, base_prof])."""
    W = cfg.base_larg
    H_top = cfg.base_haut_haut
    H_bot = cfg.base_haut_bas
    H_tot = H_top + H_bot
    Y_ctr = 0.5 * (H_top - H_bot)  # -10.0 mm
    Z_tot = cfg.base_prof
    paroi = cfg.epaisseur_paroi
    fond = cfg.base_fond_ep

    # 1. Bloc principal extérieur avec chanfreins d'angle verticaux
    corps = (
        cq.Workplane("XY")
        .center(0.0, Y_ctr)
        .rect(W, H_tot)
        .extrude(Z_tot)
    )
    corps = safe_chamfer(corps, 3.0, "|Z")

    # 2. Oreilles latérales de fixation des supports de pivot (gauche & droite, Z ∈ [0, oreille_ep])
    for side in (-1.0, 1.0):
        oreille_cx = side * (W / 2.0 + cfg.oreille_larg / 2.0 - 1.0)
        oreille = (
            cq.Workplane("XY")
            .center(oreille_cx, 0.0)
            .rect(cfg.oreille_larg + 2.0, cfg.oreille_haut)
            .extrude(cfg.oreille_ep)
        )
        oreille = safe_chamfer(oreille, 2.0, "|Z")
        corps = corps.union(oreille)

    # 3. Cavité électronique inférieure (compartiment Arduino Pro Micro + câblage)
    r_col_ext = cfg.diam_passage_colonne / 2.0 + paroi  # 30.5 mm
    cav_y_max = -r_col_ext                             # -30.5 mm
    cav_y_min = -H_bot + paroi                         # -64.5 mm
    cav_h = cav_y_max - cav_y_min
    cav_w = W - 2.0 * paroi                            # 89.0 mm
    cav_cy = 0.5 * (cav_y_max + cav_y_min)

    cavite_bas = (
        cq.Workplane("XY")
        .workplane(offset=fond)
        .center(0.0, cav_cy)
        .rect(cav_w, cav_h)
        .extrude(Z_tot - fond + 0.5)
    )
    corps = corps.cut(cavite_bas)

    # 4. Canaux internes latéraux reliant le compartiment bas aux fenêtres latérales de câblage
    for side in (-1.0, 1.0):
        canal_x_int = r_col_ext + 3.0                  # 33.5 mm
        canal_x_ext = W / 2.0 - paroi                  # 44.5 mm
        canal_w = canal_x_ext - canal_x_int
        canal_cx = side * 0.5 * (canal_x_int + canal_x_ext)
        canal_y_min = cav_y_max - 2.0
        canal_y_max = 14.0
        canal_h = canal_y_max - canal_y_min
        canal_cy = 0.5 * (canal_y_min + canal_y_max)

        canal = (
            cq.Workplane("XY")
            .workplane(offset=12.0)
            .center(canal_cx, canal_cy)
            .rect(canal_w, canal_h)
            .extrude(Z_tot - 12.0 + 0.5)
        )
        corps = corps.cut(canal)

    # 5. Bossages d'angle M4 inférieurs pour capot_base (reconstruits dans la cavité basse)
    boss_bas_pts = [
        (-cfg.capot_base_m4_x, cfg.capot_base_m4_y_bas),
        (cfg.capot_base_m4_x, cfg.capot_base_m4_y_bas),
    ]
    bossages_bas = (
        cq.Workplane("XY")
        .workplane(offset=fond - 0.5)
        .pushPoints(boss_bas_pts)
        .circle(5.5)
        .extrude(Z_tot - fond + 0.5)
    )
    corps = corps.union(bossages_bas)

    # 6. Berceau de maintien de l'Arduino Pro Micro dans la cavité inférieure
    pm_w = cfg.pro_micro_larg
    pm_l = cfg.pro_micro_long
    pm_y = cfg.pro_micro_pos_y
    pm_z = cfg.pro_micro_pos_z
    jeu = cfg.jeu_impression

    # Deux rails d'appui sous le PCB (décalés vers l'intérieur pour dégager les 2 rangées de broches)
    if pm_z > fond:
        for side in (-1.0, 1.0):
            rail = (
                cq.Workplane("XY")
                .workplane(offset=fond - 0.5)
                .center(side * (pm_w / 2.0 - 4.5), pm_y)
                .rect(2.0, pm_l - 2.0)
                .extrude(pm_z - fond + 0.5)
            )
            corps = corps.union(rail)

    # Deux parois guides latérales + butée haute maintenant le Pro Micro en place
    guide_h = 5.5
    guide_ep = 2.2
    for side in (-1.0, 1.0):
        guide_x = side * (pm_w / 2.0 + jeu + guide_ep / 2.0)
        guide = (
            cq.Workplane("XY")
            .workplane(offset=fond - 0.5)
            .center(guide_x, pm_y)
            .rect(guide_ep, pm_l - 2.0)
            .extrude(pm_z - fond + guide_h + 0.5)
        )
        corps = corps.union(guide)

    butee_y = pm_y + pm_l / 2.0 + jeu + 1.2
    butee = (
        cq.Workplane("XY")
        .workplane(offset=fond - 0.5)
        .center(0.0, butee_y)
        .rect(pm_w + 2.0 * (jeu + guide_ep), 2.4)
        .extrude(pm_z - fond + guide_h + 0.5)
    )
    corps = corps.union(butee)

    # 7. Découpe fenêtre USB sur la paroi inférieure (-Y)
    usb_win_w = max(14.0, cfg.pro_micro_usb_larg + 5.0)
    usb_win_h = max(9.0, cfg.pro_micro_usb_haut + 5.5)
    usb_z_bas = pm_z - 0.5
    fenetre_usb = (
        cq.Workplane("XY")
        .workplane(offset=usb_z_bas)
        .center(0.0, -H_bot + paroi / 2.0)
        .rect(usb_win_w, paroi + 2.0)
        .extrude(usb_win_h)
    )
    corps = corps.cut(fenetre_usb)

    # 8. Fenêtres latérales de passage de fils vers support_pivot gauche et droit
    for side in (-1.0, 1.0):
        fenetre_fils = (
            cq.Workplane("XY")
            .workplane(offset=14.0)
            .center(side * (W / 2.0 - paroi / 2.0), 0.0)
            .rect(paroi + 2.0, 16.0)
            .extrude(12.0)
        )
        corps = corps.cut(fenetre_fils)

    # 9. Passage central de la colonne de direction (Ø diam_passage_colonne)
    corps = cut_cylinders_z(corps, [(0.0, 0.0)], cfg.diam_passage_colonne, -1.0, Z_tot + 1.0)

    # 10. Interface M4 : Base Centrale <-> Platine G29 (4 vis M4 depuis +Z vers -Z)
    platine_pts = [
        (-cfg.base_platine_m4_x, cfg.base_platine_m4_y),
        (cfg.base_platine_m4_x, cfg.base_platine_m4_y),
        (-cfg.base_platine_m4_x, -cfg.base_platine_m4_y),
        (cfg.base_platine_m4_x, -cfg.base_platine_m4_y),
    ]
    corps = cut_cylinders_z(corps, platine_pts, cfg.m4_trou, -1.0, Z_tot + 1.0)
    # Puits d'accès vis & clé Allen sur les 2 trous supérieurs (au-dessus de Z = fond)
    platine_pts_haut = [
        (-cfg.base_platine_m4_x, cfg.base_platine_m4_y),
        (cfg.base_platine_m4_x, cfg.base_platine_m4_y),
    ]
    corps = cut_cylinders_z(corps, platine_pts_haut, cfg.m4_lamage + 2.6, fond + 2.0, Z_tot + 1.0)

    # 11. Interface M4 : Base Centrale <-> Supports Pivot Gauche & Droit (sur oreilles Z ∈ [0, 8])
    oreille_pts = [
        (-cfg.oreille_m4_x, cfg.oreille_m4_y),
        (-cfg.oreille_m4_x, -cfg.oreille_m4_y),
        (cfg.oreille_m4_x, cfg.oreille_m4_y),
        (cfg.oreille_m4_x, -cfg.oreille_m4_y),
    ]
    corps = cut_cylinders_z(corps, oreille_pts, cfg.m4_trou, -1.0, cfg.oreille_ep + 1.0)
    # Logements écrous hexagonaux M4 (ou inserts) côté arrière (Z = 0) des oreilles
    corps = cut_m4_nut_or_insert_z(corps, oreille_pts, cfg, z_face=0.0, direction=+1)

    # 12. Interface M4 : Fermeture Capot Base (4 vis M4 sur la face Z = base_prof)
    # 2 vis inférieures (bossages dans la cavité basse)
    corps = _add_side_nut_slot_m4(
        corps, -cfg.capot_base_m4_x, cfg.capot_base_m4_y_bas, dir_x=+1.0, cfg=cfg, z_top=Z_tot
    )
    corps = _add_side_nut_slot_m4(
        corps, cfg.capot_base_m4_x, cfg.capot_base_m4_y_bas, dir_x=-1.0, cfg=cfg, z_top=Z_tot
    )
    # 2 vis supérieures (logement écrou M4 accessible par poche latérale interne ou insert)
    for side in (-1.0, 1.0):
        bx = side * cfg.capot_base_m4_x
        by = cfg.capot_base_m4_y_haut
        corps = cut_cylinders_z(corps, [(bx, by)], cfg.m4_trou, Z_tot - 14.0, Z_tot + 0.5)
        if cfg.m4_utilise_inserts:
            corps = cut_m4_nut_or_insert_z(corps, [(bx, by)], cfg, z_face=Z_tot, direction=-1)
        else:
            # Fente écrou M4 débouchant proprement sur le flanc extérieur (masquée / accès clé)
            z_nut_bas = Z_tot - 10.0
            h_slot = cfg.m4_ecrou_ep + 0.2
            af = cfg.m4_ecrou_surplat
            hex_cut = (
                cq.Workplane("XY")
                .workplane(offset=z_nut_bas)
                .center(bx, by)
                .polygon(nSides=6, diameter=af, circumscribed=True)
                .extrude(h_slot)
            )
            slot_cut = (
                cq.Workplane("XY")
                .workplane(offset=z_nut_bas)
                .center(bx + side * 4.5, by)
                .rect(9.0, af)
                .extrude(h_slot)
            )
            corps = corps.cut(hex_cut).cut(slot_cut)

    return corps


if __name__ == "__main__":
    model = build_base_centrale()
    cq.exporters.export(model, "base_centrale.step")
    print("Exporté : base_centrale.step")

