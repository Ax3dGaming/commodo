"""
export_all.py — Script principal de génération et d'exportation STEP & STL de CommodoSimRacing.

Usage (depuis la racine du projet) :
    pip install -r requirements.txt
    python script/export_all.py

Options en ligne de commande :
    python script/export_all.py --output ./export --no-check --angle-droit 0 --angle-gauche 0

Génère automatiquement dans export/step/ et export/stl/ :
    - Toutes les pièces mécaniques imprimables en 3D (STEP + STL haute résolution)
    - Tous les composants électroniques de référence (STEP + STL)
    - L'assemblage complet en position réelle (STEP multi-corps coloré pour Onshape + STL global)
"""

import argparse
from pathlib import Path
import sys
import time

# Dossier racine du projet (parent du dossier script/)
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_EXPORT_DIR = PROJECT_ROOT / "export"

from config import CFG, ConfigCommodo
from assemblage import verifier_alignement_et_cinematique


def export_all(
    cfg: ConfigCommodo = CFG,
    output_dir: Path = DEFAULT_EXPORT_DIR,
    run_checks: bool = True,
    angle_droit: float = 0.0,
    angle_gauche: float = 0.0,
    stl_tolerance: float = 0.05,
    stl_angular_tolerance: float = 0.1,
) -> None:
    """Génère et exporte l'intégralité du projet aux formats STEP et STL."""
    t0 = time.time()

    # 1. Vérification analytique préalable (rapide)
    print("=== 1. Vérification paramétrique et cinématique ===")
    errs = verifier_alignement_et_cinematique(cfg)
    if errs:
        print("[ATTENTION] Anomalies détectées dans config.py :")
        for e in errs:
            print(f"  - {e}")
    else:
        print("  [OK] Alignements M4/M2, dégagements et course came/galets validés.")

    # Import CadQuery uniquement après les checks analytiques
    try:
        import cadquery as cq
    except ImportError:
        print(
            "\n[ERREUR] Le module 'cadquery' n'est pas installé.\n"
            "Installez les dépendances dans un environnement Python 3.10–3.12 :\n"
            "    pip install cadquery\n"
            "ou :\n"
            "    pip install -r requirements.txt",
            file=sys.stderr,
        )
        sys.exit(1)

    from arduino_pro_micro import build_arduino_pro_micro
    from switch_kw12 import build_switch_kw12
    from encodeur_ec11 import build_encodeur_ec11
    from base_centrale import build_base_centrale
    from platine_g29 import build_platine_g29
    from support_pivot import build_support_pivot
    from bras_commodo import build_bras_commodo
    from molette_ec11 import build_molette_ec11
    from capots import build_capot_base, build_capot_pivot, build_capot_ec11
    from assemblage import build_assembly, verifier_collisions_3d

    # 2. Création des dossiers de sortie
    step_dir = output_dir / "step"
    stl_dir = output_dir / "stl"
    step_dir.mkdir(parents=True, exist_ok=True)
    stl_dir.mkdir(parents=True, exist_ok=True)

    # 3. Catalogue de toutes les pièces individuelles à générer
    catalogue_pieces = [
        # --- Pièces mécaniques imprimables 3D FDM ---
        ("base_centrale", lambda: build_base_centrale(cfg)),
        ("platine_g29", lambda: build_platine_g29(cfg)),
        ("support_pivot_droit", lambda: build_support_pivot(cfg, cote="droit")),
        ("support_pivot_gauche", lambda: build_support_pivot(cfg, cote="gauche")),
        ("bras_commodo_droit", lambda: build_bras_commodo(cfg, cote="droit")),
        ("bras_commodo_gauche", lambda: build_bras_commodo(cfg, cote="gauche")),
        ("molette_ec11", lambda: build_molette_ec11(cfg)),
        ("capot_base", lambda: build_capot_base(cfg)),
        ("capot_pivot_droit", lambda: build_capot_pivot(cfg, cote="droit")),
        ("capot_pivot_gauche", lambda: build_capot_pivot(cfg, cote="gauche")),
        ("capot_ec11", lambda: build_capot_ec11(cfg)),
        # --- Composants électroniques de référence ---
        ("ref_arduino_pro_micro", lambda: build_arduino_pro_micro(cfg)),
        ("ref_switch_kw12", lambda: build_switch_kw12(cfg)),
        ("ref_encodeur_ec11", lambda: build_encodeur_ec11(cfg)),
    ]

    print(f"\n=== 2. Génération et export des {len(catalogue_pieces)} pièces individuelles ===")
    for nom, builder in catalogue_pieces:
        t_part = time.time()
        solid = builder()
        step_path = step_dir / f"{nom}.step"
        stl_path = stl_dir / f"{nom}.stl"

        cq.exporters.export(solid, str(step_path), exportType="STEP")
        cq.exporters.export(
            solid,
            str(stl_path),
            exportType="STL",
            tolerance=stl_tolerance,
            angularTolerance=stl_angular_tolerance,
        )
        dt = time.time() - t_part
        print(f"  [OK] {nom:24s} -> STEP & STL ({dt:.2f} s)")

    # 4. Vérification des collisions 3D B-Rep
    if run_checks:
        print("\n=== 3. Vérification des collisions 3D B-Rep ===")
        col_errs = verifier_collisions_3d(cfg)
        if col_errs:
            print("[ATTENTION] Collisions détectées :")
            for e in col_errs:
                print(f"  - {e}")
        else:
            print("  [OK] Aucune collision 3D détectée au neutre et contact came/galet confirmé.")

    # 5. Export de l'assemblage complet (STEP multi-corps pour Onshape + STL global)
    print("\n=== 4. Export de l'assemblage complet ===")
    assy_full = build_assembly(
        cfg,
        angle_droit=angle_droit,
        angle_gauche=angle_gauche,
        include_electronics=True,
    )
    assy_step_path = step_dir / "CommodoSimRacing_assemblage_complet.step"
    if hasattr(assy_full, "export"):
        assy_full.export(str(assy_step_path), exportType="STEP")
    else:
        assy_full.save(str(assy_step_path), exportType="STEP")
    print(f"  [OK] {assy_step_path}")

    # Export également un STEP mécanique seul (sans composants électroniques de référence)
    assy_meca = build_assembly(
        cfg,
        angle_droit=angle_droit,
        angle_gauche=angle_gauche,
        include_electronics=False,
    )
    assy_meca_path = step_dir / "CommodoSimRacing_mecanique_seule.step"
    if hasattr(assy_meca, "export"):
        assy_meca.export(str(assy_meca_path), exportType="STEP")
    else:
        assy_meca.save(str(assy_meca_path), exportType="STEP")
    print(f"  [OK] {assy_meca_path}")

    # Export STL global de l'assemblage pour aperçu rapide
    assy_stl_path = stl_dir / "CommodoSimRacing_assemblage_complet.stl"
    cq.exporters.export(
        assy_full.toCompound(),
        str(assy_stl_path),
        exportType="STL",
        tolerance=stl_tolerance,
        angularTolerance=stl_angular_tolerance,
    )
    print(f"  [OK] {assy_stl_path}")

    print(f"\nTerminé avec succès en {time.time() - t0:.2f} s. Fichiers disponibles dans : {output_dir.resolve()}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Génère et exporte les fichiers STEP et STL du projet CommodoSimRacing."
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_EXPORT_DIR,
        help="Dossier de destination des exports (défaut : ./export -> export/step et export/stl)",
    )
    parser.add_argument(
        "--no-check",
        action="store_true",
        help="Désactive la vérification des collisions 3D B-Rep (export plus rapide).",
    )
    parser.add_argument(
        "--angle-droit",
        type=float,
        default=0.0,
        help="Angle du bras droit dans l'assemblage exporté en degrés (ex: -16, 0, +16).",
    )
    parser.add_argument(
        "--angle-gauche",
        type=float,
        default=0.0,
        help="Angle du bras gauche dans l'assemblage exporté en degrés (ex: -16, 0, +16).",
    )
    args = parser.parse_args()

    export_all(
        cfg=CFG,
        output_dir=args.output,
        run_checks=not args.no_check,
        angle_droit=args.angle_droit,
        angle_gauche=args.angle_gauche,
    )


if __name__ == "__main__":
    main()

