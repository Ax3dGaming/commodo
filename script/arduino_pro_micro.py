"""
arduino_pro_micro.py — Modèle 3D de référence de l'Arduino Pro Micro (ATmega32U4).

Repère local de la pièce :
    - Origine (0, 0, 0) : Centre du PCB en X et Y, face inférieure du PCB à Z = 0.
    - Longueur (33 mm) le long de Y (Y ∈ [-16.5, +16.5]).
    - Largeur (18 mm) le long de X (X ∈ [-9.0, +9.0]).
    - Port USB orienté vers -Y (dépasse de pro_micro_usb_depass au-delà de Y = -16.5).
    - Composants (port USB, puce ATmega32U4, rangées de pastilles/broches) sur +Z.
"""

import cadquery as cq
from config import CFG, ConfigCommodo


def build_arduino_pro_micro(cfg: ConfigCommodo = CFG) -> cq.Workplane:
    """Construit la géométrie de référence de l'Arduino Pro Micro."""
    L = cfg.pro_micro_long
    W = cfg.pro_micro_larg
    T = cfg.pro_micro_ep

    # 1. Carte PCB principale (Z ∈ [0, T])
    pcb = (
        cq.Workplane("XY")
        .box(W, L, T, centered=(True, True, False))
    )

    # 2. Connecteur USB sur le bord -Y (dépasse légèrement vers -Y)
    usb_w = cfg.pro_micro_usb_larg
    usb_l = cfg.pro_micro_usb_long
    usb_h = cfg.pro_micro_usb_haut
    usb_y_center = -L / 2.0 - cfg.pro_micro_usb_depass + usb_l / 2.0
    usb = (
        cq.Workplane("XY")
        .workplane(offset=T)
        .center(0.0, usb_y_center)
        .box(usb_w, usb_l, usb_h, centered=(True, True, False))
    )

    # 3. Microcontrôleur ATmega32U4 (boîtier QFP-44 incliné à 45° au centre)
    mcu = (
        cq.Workplane("XY")
        .workplane(offset=T)
        .center(0.0, 2.0)
        .transformed(rotate=(0.0, 0.0, 45.0))
        .box(9.5, 9.5, 1.2, centered=(True, True, False))
    )

    # 4. Deux rangées latérales de 12 broches/pastilles (pas 2.54 mm)
    pin_pitch = 2.54
    pin_x = W / 2.0 - 1.27  # 7.73 mm (entraxe rangées 15.24 mm standard DIP)
    pin_pts = []
    for side in (-1.0, 1.0):
        for i in range(12):
            y_pos = -L / 2.0 + 2.5 + i * pin_pitch
            pin_pts.append((side * pin_x, y_pos))

    pins = (
        cq.Workplane("XY")
        .workplane(offset=-1.5)
        .pushPoints(pin_pts)
        .circle(0.55)
        .extrude(T + 3.0)
    )

    return pcb.union(usb).union(mcu).union(pins)


if __name__ == "__main__":
    model = build_arduino_pro_micro()
    cq.exporters.export(model, "arduino_pro_micro.step")
    print("Exporté : arduino_pro_micro.step")

