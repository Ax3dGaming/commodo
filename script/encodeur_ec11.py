"""
encodeur_ec11.py — Modèle 3D de référence de l'encodeur rotatif EC11 (avec bouton-poussoir).

Repère local de la pièce :
    - Origine (0, 0, 0) : Centre de la face avant du corps carré (plan d'appui du canon fileté M7).
    - Axe de rotation : Axe +X (aligné directement avec le bout du bras de commodo droit).
    - Corps carré (12 × 12 × 6.5 mm) : X ∈ [-6.5, 0].
    - Canon fileté M7 (Ø7 × 7 mm) : X ∈ [0, +7.0].
    - Axe rotatif Ø6 mm avec méplat D-shaft (15 mm) : X ∈ [+7.0, +22.0].
    - 5 broches de câblage (3 côté encodeur A/C/B + 2 côté switch poussoir) + 2 pattes de maintien :
      s'étendent vers -X ou -Y/-Z derrière le corps pour faciliter le soudage des fils 28 AWG.
"""

import cadquery as cq
from config import CFG, ConfigCommodo


def build_encodeur_ec11(cfg: ConfigCommodo = CFG) -> cq.Workplane:
    """Construit la géométrie de référence d'un encodeur rotatif EC11."""
    W = cfg.ec11_corps_larg
    H = cfg.ec11_corps_haut
    D = cfg.ec11_corps_prof

    # 1. Corps carré principal (X ∈ [-D, 0], Y ∈ [-H/2, +H/2], Z ∈ [-W/2, +W/2])
    corps = (
        cq.Workplane("YZ")
        .workplane(offset=-D)
        .rect(H, W)
        .extrude(D)
    )

    # 2. Canon fileté M7 (X ∈ [0, ec11_canon_long])
    canon = (
        cq.Workplane("YZ")
        .workplane(offset=0.0)
        .circle(cfg.ec11_canon_diam / 2.0)
        .extrude(cfg.ec11_canon_long)
    )

    # 3. Axe rotatif Ø6 mm avec méplat D-shaft (X ∈ [canon_long, canon_long + axe_long])
    axe_x0 = cfg.ec11_canon_long
    axe_r = cfg.ec11_axe_diam / 2.0
    axe_cyl = (
        cq.Workplane("YZ")
        .workplane(offset=axe_x0)
        .circle(axe_r)
        .extrude(cfg.ec11_axe_long)
    )

    # Découpe du méplat D-shaft sur le bout de l'axe (en +Y, laissant cote ec11_meplat_ep)
    meplat_x0 = axe_x0 + max(0.0, cfg.ec11_axe_long - cfg.ec11_meplat_long)
    meplat_y_plan = cfg.ec11_meplat_ep - axe_r  # Ex: 4.5 - 3.0 = +1.5 mm depuis l'axe
    meplat_cut = (
        cq.Workplane("YZ")
        .workplane(offset=meplat_x0)
        .center(meplat_y_plan + 2.5, 0.0)
        .rect(5.0, cfg.ec11_axe_diam + 2.0)
        .extrude(cfg.ec11_meplat_long + 0.5)
    )
    axe = axe_cyl.cut(meplat_cut)

    # 4. 5 broches de connexion sortant à l'arrière (-X) : 3 encodeur (bas) + 2 switch (haut)
    broches_pts = [
        # 3 broches encodeur (A, C, B) au pas 2.54 mm sur le bord -Y
        (-H / 2.0 + 1.5, -2.54),
        (-H / 2.0 + 1.5, 0.0),
        (-H / 2.0 + 1.5, 2.54),
        # 2 broches interrupteur poussoir sur le bord +Y
        (H / 2.0 - 1.5, -2.5),
        (H / 2.0 - 1.5, 2.5),
    ]
    broches = (
        cq.Workplane("YZ")
        .workplane(offset=-D - cfg.ec11_broche_long)
        .pushPoints(broches_pts)
        .rect(0.8, 0.8)
        .extrude(cfg.ec11_broche_long)
    )

    # 5. Deux pattes latérales de maintien mécanique (côtés ±Z)
    pattes_lat = (
        cq.Workplane("YZ")
        .workplane(offset=-D - 2.5)
        .pushPoints([(0.0, -W / 2.0 - 0.3), (0.0, W / 2.0 + 0.3)])
        .rect(2.4, 0.6)
        .extrude(2.5)
    )

    return corps.union(canon).union(axe).union(broches).union(pattes_lat)


if __name__ == "__main__":
    model = build_encodeur_ec11()
    cq.exporters.export(model, "encodeur_ec11.step")
    print("Exporté : encodeur_ec11.step")

