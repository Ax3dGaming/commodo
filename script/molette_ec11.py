"""
molette_ec11.py — Capuchon rotatif ergonomique cannelé pour encodeur EC11 (axe Ø6 mm à méplat D-shaft).

Repère local de la pièce :
    - Origine (0, 0, 0) : Centre de la face arrière de la molette (côté bras de commodo).
    - Axe de révolution : Axe +X (s'étend sur X ∈ [0, molette_long]).
    - Évidement arrière Ø13 × 4.5 mm pour masquer proprement l'écrou M7 et la rondelle de l'EC11.
    - Alésage interne profilé en D (Ø6 + jeu_impression, méplat adapté) pour emmanchement sans jeu.
    - Cannelures longitudinales + chanfreins adaptés à l'impression 3D FDM.
"""

import math
import cadquery as cq
from config import CFG, ConfigCommodo
from cad_utils import safe_chamfer


def build_molette_ec11(cfg: ConfigCommodo = CFG) -> cq.Workplane:
    """Construit la molette rotative pour l'axe EC11."""
    r_ext = cfg.molette_diam_ext / 2.0
    L = cfg.molette_long
    jeu = cfg.jeu_impression

    # 1. Cylindre extérieur principal avec chanfrein frontal ergonomique et chanfrein arrière FDM
    corps = (
        cq.Workplane("YZ")
        .workplane(offset=0.0)
        .circle(r_ext)
        .extrude(L)
    )
    corps = safe_chamfer(corps, 1.8, ">X")
    corps = safe_chamfer(corps, cfg.chanfrein_int, "<X")

    # 2. Cannelures de préhension réparties autour de la circonférence
    nb = cfg.molette_nb_cannelures
    r_flute = cfg.molette_prof_cannelure
    flute_x0 = 1.2
    flute_len = max(2.0, L - 3.8)
    flute_pts = []
    for i in range(nb):
        ang = 2.0 * math.pi * i / nb
        # Centre de la gorge légèrement à l'extérieur du rayon r_ext
        rc = r_ext + r_flute * 0.15
        flute_pts.append((rc * math.cos(ang), rc * math.sin(ang)))

    cannelures = (
        cq.Workplane("YZ")
        .workplane(offset=flute_x0)
        .pushPoints(flute_pts)
        .circle(r_flute)
        .extrude(flute_len)
    )
    corps = corps.cut(cannelures)

    # 3. Lamage arrière masquant l'écrou M7 de l'encodeur EC11
    if cfg.molette_lamage_ecrou_prof > 0.0:
        lamage_ecrou = (
            cq.Workplane("YZ")
            .workplane(offset=-0.2)
            .circle(cfg.molette_lamage_ecrou_diam / 2.0)
            .extrude(cfg.molette_lamage_ecrou_prof + 0.2)
        )
        corps = corps.cut(lamage_ecrou)

    # 4. Alésage interne en D (D-shaft) adapté à l'axe Ø6 mm de l'EC11 avec tolérance FDM
    r_axe = (cfg.ec11_axe_diam + jeu) / 2.0
    prof_alesage = min(L - 2.2, cfg.molette_lamage_ecrou_prof + 11.5)
    x0_alesage = max(0.0, cfg.molette_lamage_ecrou_prof - 0.2)

    # Cylindre d'alésage amputé d'une tranche pour créer la nervure plate (méplat) dans le trou
    alesage_cyl = (
        cq.Workplane("YZ")
        .workplane(offset=x0_alesage)
        .circle(r_axe)
        .extrude(prof_alesage - x0_alesage)
    )
    # Le méplat de l'EC11 se situe à Y = ec11_meplat_ep - ec11_axe_diam/2 (+1.5 mm)
    y_meplat = (cfg.ec11_meplat_ep - cfg.ec11_axe_diam / 2.0) + jeu / 2.0
    tranche_meplat = (
        cq.Workplane("YZ")
        .workplane(offset=x0_alesage - 0.5)
        .center(y_meplat + 2.5, 0.0)
        .rect(5.0, cfg.ec11_axe_diam + 3.0)
        .extrude(prof_alesage - x0_alesage + 1.0)
    )
    alesage_d = alesage_cyl.cut(tranche_meplat)
    corps = corps.cut(alesage_d)

    # 5. Repère visuel tactile en bout de molette (petite encoche radiale côté +Y)
    repere = (
        cq.Workplane("YZ")
        .workplane(offset=L - 0.8)
        .center(r_ext * 0.55, 0.0)
        .rect(r_ext * 0.55, 1.4)
        .extrude(1.0)
    )
    corps = corps.cut(repere)

    return corps


if __name__ == "__main__":
    model = build_molette_ec11()
    cq.exporters.export(model, "molette_ec11.step")
    print("Exporté : molette_ec11.step")

