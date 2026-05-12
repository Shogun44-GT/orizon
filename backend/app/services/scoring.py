"""
Service de calcul des scores écologique et Data Souverain.
Modèle défini dans le CDC Orizon — Phase 4.
"""

def compute_grade(score: float) -> str:
    if score >= 8.0: return "A"
    if score >= 6.0: return "B"
    if score >= 4.0: return "C"
    if score >= 2.0: return "D"
    return "F"

def score_ecologique(
    energie_verte: bool,
    pays_serveur: str,
    type_contenu: str,
    duree_heures: int,
    cdn_actif: bool,
) -> float:
    """
    Formule : Score_Eco = (C1×0.30) + (C2×0.25) + (C3×0.20) + (C4×0.15) + (C5×0.10)
    """
    # C1 — Energie verte (0-10)
    c1 = 10.0 if energie_verte else 2.0

    # C2 — Localisation serveurs (0-10)
    pays = (pays_serveur or "").lower()
    if any(p in pays for p in ["france", "allemagne", "pays-bas", "suède", "finlande", "europe"]):
        c2 = 9.0
    elif any(p in pays for p in ["canada", "uk", "royaume-uni"]):
        c2 = 6.0
    elif any(p in pays for p in ["usa", "états-unis", "etats-unis", "us"]):
        c2 = 3.0
    else:
        c2 = 2.0

    # C3 — Type de contenu (0-10)
    contenu = (type_contenu or "mixte").lower()
    if contenu == "texte":
        c3 = 9.0
    elif contenu == "mixte":
        c3 = 6.0
    else:  # video
        c3 = 3.0

    # C4 — Durée (0-10) : inversé, plus c'est long plus l'impact est élevé
    if duree_heures <= 10:
        c4 = 9.0
    elif duree_heures <= 20:
        c4 = 7.0
    elif duree_heures <= 40:
        c4 = 5.0
    elif duree_heures <= 80:
        c4 = 3.0
    else:
        c4 = 1.0

    # C5 — Optimisation CDN (0-10)
    c5 = 8.0 if cdn_actif else 3.0

    score = (c1 * 0.30) + (c2 * 0.25) + (c3 * 0.20) + (c4 * 0.15) + (c5 * 0.10)
    return round(score, 2)

def score_souverain(
    pays_serveur: str,
    cloud_provider: str,
    conformite_rgpd: bool,
    partage_tiers: bool,
    chiffrement: bool,
) -> float:
    """
    Formule : Score_Souverain = (S1×0.35) + (S2×0.25) + (S3×0.20) + (S4×0.15) + (S5×0.05)
    """
    # S1 — Localisation serveurs (0-10)
    pays = (pays_serveur or "").lower()
    if any(p in pays for p in ["france", "allemagne", "europe", "pays-bas"]):
        s1 = 10.0
    elif any(p in pays for p in ["uk", "canada", "suisse"]):
        s1 = 6.0
    elif any(p in pays for p in ["usa", "états-unis", "etats-unis", "us"]):
        s1 = 2.0
    else:
        s1 = 1.0

    # S2 — Cloud provider (0-10)
    cloud = (cloud_provider or "").lower()
    if any(c in cloud for c in ["ovh", "scaleway", "outscale", "orange"]):
        s2 = 10.0
    elif any(c in cloud for c in ["hetzner", "ionos"]):
        s2 = 7.0
    elif any(c in cloud for c in ["azure", "microsoft"]):
        s2 = 4.0
    elif any(c in cloud for c in ["aws", "amazon", "gcp", "google"]):
        s2 = 2.0
    else:
        s2 = 3.0

    # S3 — Conformité RGPD (0-10)
    s3 = 10.0 if conformite_rgpd else 2.0

    # S4 — Partage tiers (0-10)
    s4 = 8.0 if not partage_tiers else 1.0

    # S5 — Chiffrement (0-10)
    s5 = 9.0 if chiffrement else 1.0

    score = (s1 * 0.35) + (s2 * 0.25) + (s3 * 0.20) + (s4 * 0.15) + (s5 * 0.05)
    return round(score, 2)

def score_global(eco: float, souverain: float) -> float:
    return round((eco * 0.50) + (souverain * 0.50), 2)

def compute_all_scores(formation_data: dict) -> dict:
    eco = score_ecologique(
        energie_verte=formation_data.get("energie_verte", False),
        pays_serveur=formation_data.get("pays_serveur", ""),
        type_contenu=formation_data.get("type_contenu", "mixte"),
        duree_heures=formation_data.get("duree_heures", 30),
        cdn_actif=formation_data.get("cdn_actif", False),
    )
    souv = score_souverain(
        pays_serveur=formation_data.get("pays_serveur", ""),
        cloud_provider=formation_data.get("cloud_provider", ""),
        conformite_rgpd=formation_data.get("conformite_rgpd", False),
        partage_tiers=formation_data.get("partage_tiers", True),
        chiffrement=formation_data.get("chiffrement", True),
    )
    glob = score_global(eco, souv)
    return {
        "score_ecologique": eco,
        "score_souverain": souv,
        "score_global": glob,
        "grade_eco": compute_grade(eco),
        "grade_souverain": compute_grade(souv),
    }
