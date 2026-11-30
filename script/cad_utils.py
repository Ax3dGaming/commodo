"""
cad_utils.py — Fonctions utilitaires CadQuery réutilisables pour CommodoSimRacing.

Centralise les opérations courantes adaptées à l'impression 3D FDM :
- Chanfreins sécurisés (évite les échecs noyau OpenCASCADE sur géométries limites)
- Perçages M4 avec lamage tête de vis ou logement d'écrou hexagonal / insert laiton
- Perçages M2 avec logements d'écrous M2 pour micro-rupteurs KW12-3
- Trous oblongs de réglage (platine G29)
"""

from typing import Iterable, Tuple
import cadquery as cq
from config import ConfigCommodo


def safe_chamfer(wp: cq.Workplane, distance: float, selector: str = "|Z") -> cq.Workplane:
    """Applique un chanfrein sur les arêtes sélectionnées sans planter si la cote est trop grande."""
    if distance <= 0.0:
        return wp
    try:
        return wp.edges(selector).chamfer(distance)
    except Exception:
        return wp


def safe_fillet(wp: cq.Workplane, radius: float, selector: str = "|Z") -> cq.Workplane:
    """Applique un congé sécurisé sur les arêtes sélectionnées."""
    if radius <= 0.0:
        return wp
    try:
        return wp.edges(selector).fillet(radius)
    except Exception:
        return wp


def cut_cylinders_z(
    wp: cq.Workplane,
    points: Iterable[Tuple[float, float]],
    diam: float,
    z_start: float,
    z_end: float,
) -> cq.Workplane:
    """Découpe une série de cylindres verticaux (axe Z) entre z_start et z_end."""
    pts = list(points)
    if not pts or z_end <= z_start:
        return wp
    cutter = (
        cq.Workplane("XY")
        .workplane(offset=z_start)
        .pushPoints(pts)
        .circle(diam / 2.0)
        .extrude(z_end - z_start)
    )
    return wp.cut(cutter)


def cut_hex_pockets_z(
    wp: cq.Workplane,
    points: Iterable[Tuple[float, float]],
    across_flats: float,
    z_start: float,
    z_end: float,
) -> cq.Workplane:
    """Découpe une série de logements hexagonaux d'écrous (axe Z) entre z_start et z_end."""
    pts = list(points)
    if not pts or z_end <= z_start:
        return wp
    cutter = (
        cq.Workplane("XY")
        .workplane(offset=z_start)
        .pushPoints(pts)
        .polygon(nSides=6, diameter=across_flats, circumscribed=True)
        .extrude(z_end - z_start)
    )
    return wp.cut(cutter)


def cut_m4_nut_or_insert_z(
    wp: cq.Workplane,
    points: Iterable[Tuple[float, float]],
    cfg: ConfigCommodo,
    z_face: float,
    direction: int = 1,
) -> cq.Workplane:
    """
    Découpe un logement d'écrou hexagonal M4 OU un alésage d'insert laiton M4
    à partir de la face z_face, en creusant vers +Z (direction=+1) ou -Z (direction=-1).
    """
    pts = list(points)
    if not pts:
        return wp

    if cfg.m4_utilise_inserts:
        prof = cfg.m4_prof_insert
        z0 = z_face if direction > 0 else z_face - prof
        z1 = z_face + prof if direction > 0 else z_face
        return cut_cylinders_z(wp, pts, cfg.m4_diam_insert, z0, z1)
    else:
        prof = cfg.m4_ecrou_ep
        z0 = z_face if direction > 0 else z_face - prof
        z1 = z_face + prof if direction > 0 else z_face
        return cut_hex_pockets_z(wp, pts, cfg.m4_ecrou_surplat, z0, z1)


def cut_m4_counterbore_z(
    wp: cq.Workplane,
    points: Iterable[Tuple[float, float]],
    cfg: ConfigCommodo,
    z_min: float,
    z_max: float,
    head_on_top: bool = True,
) -> cq.Workplane:
    """
    Perce des trous de passage M4 traversants de z_min à z_max, avec lamage pour tête de vis M4
    du côté +Z (head_on_top=True) ou -Z (head_on_top=False).
    """
    pts = list(points)
    if not pts:
        return wp
    wp = cut_cylinders_z(wp, pts, cfg.m4_trou, z_min - 0.1, z_max + 0.1)
    lamage_prof = min(cfg.m4_haut_tete, max(0.0, (z_max - z_min) - 1.5))
    if lamage_prof > 0.2:
        if head_on_top:
            wp = cut_cylinders_z(wp, pts, cfg.m4_lamage, z_max - lamage_prof, z_max + 0.1)
        else:
            wp = cut_cylinders_z(wp, pts, cfg.m4_lamage, z_min - 0.1, z_min + lamage_prof)
    return wp


def cut_oblong_slots_z(
    wp: cq.Workplane,
    points: Iterable[Tuple[float, float]],
    diam: float,
    course_x: float,
    z_start: float,
    z_end: float,
) -> cq.Workplane:
    """Découpe des trous oblongs horizontaux (orientés selon X) entre z_start et z_end."""
    pts = list(points)
    if not pts or z_end <= z_start:
        return wp
    total_len = course_x + diam
    cutter = (
        cq.Workplane("XY")
        .workplane(offset=z_start)
        .pushPoints(pts)
        .slot2D(total_len, diam, angle=0.0)
        .extrude(z_end - z_start)
    )
    return wp.cut(cutter)

