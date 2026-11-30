"""
capots.py — Couvercles de fermeture vissés en M4 (base centrale, pivots gauche/droit)
et trappe arrière de tête EC11.

Pièces générées :
    - capot_base : ferme la face avant (+Z) de base_centrale par 4 vis M4 lamées.
    - capot_pivot_droit / capot_pivot_gauche : ferment les supports de pivot par 4 vis M4
      et assurent le maintien en double cisaillement de l'axe de pivot M4 du bras.
    - capot_ec11 : petite trappe clipsable/affleurante fermant la fenêtre de soudage EC11
      à l'arrière de la tête du bras de commodo.
"""

import cadquery as cq
from config import CFG, ConfigCommodo
from cad_utils import (
    safe_chamfer,
    cut_cylinders_z,
    cut_m4_counterbore_z,
    cut_m4_nut_or_insert_z,
)


def build_capot_base(cfg: ConfigCommodo = CFG) -> cq.Workplane:
    """Construit le capot frontal de la base centrale (Z ∈ [base_prof, base_prof + capot_ep])."""
    W = cfg.base_larg
    H_top = cfg.base_haut_haut
    H_bot = cfg.base_haut_bas
    H_tot = H_top + H_bot
    Y_ctr = 0.5 * (H_top - H_bot)
    z0 = cfg.base_prof
    ep = cfg.capot_ep
    z1 = z0 + ep

    # 1. Plaque principale avec chanfreins d'angles alignés sur base_centrale
    capot = (
        cq.Workplane("XY")
        .workplane(offset=z0)
        .center(0.0, Y_ctr)
        .rect(W, H_tot)
        .extrude(ep)
    )
    capot = safe_chamfer(capot, 3.0, "|Z")
    capot = safe_chamfer(capot, cfg.chanfrein_ext, ">Z")

    # 2. Lèvre de centrage interne dans la cavité inférieure (s'emboîte avec jeu_impression)
    paroi = cfg.epaisseur_paroi
    jeu = cfg.jeu_impression
    r_col_ext = cfg.diam_passage_colonne / 2.0 + paroi
    lev_y_max = -r_col_ext - jeu - 1.0
    lev_y_min = -H_bot + paroi + jeu + 7.5  # Laisse la place aux 2 bossages M4 inférieurs
    lev_w = W - 2.0 * (paroi + jeu + 6.5)   # Laisse la place aux bossages latéraux
    if lev_y_max > lev_y_min + 4.0 and lev_w > 10.0:
        levre = (
            cq.Workplane("XY")
            .workplane(offset=z0 - cfg.capot_levre_prof)
            .center(0.0, 0.5 * (lev_y_max + lev_y_min))
            .rect(lev_w, lev_y_max - lev_y_min)
            .extrude(cfg.capot_levre_prof + 0.5)
        )
        # Évidement au centre de la lèvre pour économiser du filament et dégager le Pro Micro
        evid = (
            cq.Workplane("XY")
            .workplane(offset=z0 - cfg.capot_levre_prof - 0.5)
            .center(0.0, 0.5 * (lev_y_max + lev_y_min))
            .rect(lev_w - 4.0, (lev_y_max - lev_y_min) - 4.0)
            .extrude(cfg.capot_levre_prof + 1.0)
        )
        capot = capot.union(levre.cut(evid))

    # 3. Passage central de la colonne de direction
    capot = cut_cylinders_z(capot, [(0.0, 0.0)], cfg.diam_passage_colonne, z0 - 2.0, z1 + 1.0)

    # 4. 4 trous de fixation M4 avec lamage pour tête de vis côté +Z
    m4_pts = [
        (-cfg.capot_base_m4_x, cfg.capot_base_m4_y_haut),
        (cfg.capot_base_m4_x, cfg.capot_base_m4_y_haut),
        (-cfg.capot_base_m4_x, cfg.capot_base_m4_y_bas),
        (cfg.capot_base_m4_x, cfg.capot_base_m4_y_bas),
    ]
    capot = cut_m4_counterbore_z(capot, m4_pts, cfg, z_min=z0, z_max=z1, head_on_top=True)

    return capot


def build_capot_pivot(cfg: ConfigCommodo = CFG, cote: str = "droit") -> cq.Workplane:
    """
    Construit le capot de fermeture du support de pivot droit ('droit') ou gauche ('gauche'),
    Z ∈ [pivot_prof, pivot_prof + capot_ep].
    """
    if cote not in ("droit", "gauche"):
        raise ValueError(f"Paramètre cote invalide : {cote!r} (attendu 'droit' ou 'gauche').")

    x_int = cfg.pivot_x_interne
    x_ext = cfg.pivot_x_externe
    larg = x_ext - x_int
    cx = 0.5 * (x_int + x_ext)
    haut = 2.0 * cfg.pivot_demi_haut
    z0 = cfg.pivot_prof
    ep = cfg.capot_ep
    z1 = z0 + ep

    # 1. Plaque principale du capot pivot
    capot = (
        cq.Workplane("XY")
        .workplane(offset=z0)
        .center(cx, 0.0)
        .rect(larg, haut)
        .extrude(ep)
    )
    capot = safe_chamfer(capot, 2.5, "|Z")
    capot = safe_chamfer(capot, cfg.chanfrein_ext, ">Z")

    # 2. 4 trous de fixation M4 lamés alignés sur les bossages de support_pivot
    m4_pts = [
        (cfg.capot_pivot_m4_x_int, cfg.capot_pivot_m4_y),
        (cfg.capot_pivot_m4_x_int, -cfg.capot_pivot_m4_y),
        (cfg.capot_pivot_m4_x_ext, cfg.capot_pivot_m4_y),
        (cfg.capot_pivot_m4_x_ext, -cfg.capot_pivot_m4_y),
    ]
    capot = cut_m4_counterbore_z(capot, m4_pts, cfg, z_min=z0, z_max=z1, head_on_top=True)

    # 3. Alésage central M4 de l'axe de pivot + logement écrou M4 (ou insert) côté +Z
    pivot_pt = [(cfg.pivot_centre_x, cfg.pivot_centre_y)]
    capot = cut_cylinders_z(capot, pivot_pt, cfg.m4_trou, z0 - 1.0, z1 + 1.0)
    capot = cut_m4_nut_or_insert_z(capot, pivot_pt, cfg, z_face=z1, direction=-1)

    if cote == "gauche":
        capot = capot.mirror("YZ", union=False)

    return capot


def build_capot_ec11(cfg: ConfigCommodo = CFG) -> cq.Workplane:
    """
    Construit la petite trappe de fermeture de la cavité de soudage EC11 en bout de bras.
    Repère local : centrée en (0, 0), face externe à Z = 0, épaisseur vers +Z.
    """
    jeu = cfg.jeu_impression
    ec11_h = cfg.ec11_corps_haut + 2.0 * jeu  # 12.4 mm
    trappe_len = cfg.ec11_corps_prof + cfg.ec11_broche_long + 5.5  # 16.0 mm

    larg_y = ec11_h - 2.0 * jeu     # 12.0 mm (ajustement glissant dans la fenêtre)
    long_x = trappe_len - 2.0 * jeu  # 15.6 mm
    ep_z = 2.4

    trappe = (
        cq.Workplane("XY")
        .rect(long_x, larg_y)
        .extrude(ep_z)
    )
    trappe = safe_chamfer(trappe, 0.5, "<Z")
    # Deux petits ergots latéraux de maintien par friction
    ergots = (
        cq.Workplane("XY")
        .workplane(offset=ep_z)
        .pushPoints([(-long_x / 2.0 + 2.0, 0.0), (long_x / 2.0 - 2.0, 0.0)])
        .rect(1.8, larg_y - 1.2)
        .extrude(2.2)
    )
    return trappe.union(ergots)


if __name__ == "__main__":
    cq.exporters.export(build_capot_base(), "capot_base.step")
    cq.exporters.export(build_capot_pivot(cote="droit"), "capot_pivot_droit.step")
    cq.exporters.export(build_capot_pivot(cote="gauche"), "capot_pivot_gauche.step")
    cq.exporters.export(build_capot_ec11(), "capot_ec11.step")
    print("Exporté : capots STEP")
