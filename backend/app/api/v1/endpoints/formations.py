from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.formation import Formation
from app.schemas.schemas import FormationOut

router = APIRouter(prefix="/formations", tags=["Formations"])

@router.get("/", response_model=List[FormationOut])
async def get_formations(
    domaine: Optional[str] = Query(None),
    niveau: Optional[str] = Query(None),
    prix_max: Optional[float] = Query(None),
    duree_max: Optional[int] = Query(None),
    grade_eco_min: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Formation)

    if domaine:
        query = query.filter(Formation.domaine.ilike(f"%{domaine}%"))
    if niveau:
        query = query.filter(Formation.niveau == niveau)
    if prix_max is not None:
        query = query.filter(Formation.prix_euros <= prix_max)
    if duree_max is not None:
        query = query.filter(Formation.duree_heures <= duree_max)
    if search:
        query = query.filter(
            or_(
                Formation.nom.ilike(f"%{search}%"),
                Formation.plateforme.ilike(f"%{search}%"),
                Formation.domaine.ilike(f"%{search}%"),
            )
        )

    formations = query.order_by(Formation.score_global.desc()).offset(skip).limit(limit).all()
    return formations

@router.get("/{formation_id}", response_model=FormationOut)
async def get_formation(
    formation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    formation = db.query(Formation).filter(Formation.id == formation_id).first()
    if not formation:
        raise HTTPException(status_code=404, detail="Formation non trouvée")
    return formation

@router.get("/{formation_id}/scores")
async def get_formation_scores(
    formation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    f = db.query(Formation).filter(Formation.id == formation_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Formation non trouvée")
    return {
        "formation": f.nom,
        "scoring_ecologique": {
            "score": f.score_ecologique,
            "grade": f.grade_eco,
            "details": {
                "energie_verte": {"valeur": f.energie_verte, "poids": "30%"},
                "localisation_serveur": {"valeur": f.pays_serveur, "poids": "25%"},
                "type_contenu": {"valeur": f.type_contenu, "poids": "20%"},
                "duree_formation": {"valeur": f"{f.duree_heures}h", "poids": "15%"},
                "cdn_actif": {"valeur": f.cdn_actif, "poids": "10%"},
            }
        },
        "scoring_souverain": {
            "score": f.score_souverain,
            "grade": f.grade_souverain,
            "details": {
                "localisation_serveur": {"valeur": f.pays_serveur, "poids": "35%"},
                "cloud_provider": {"valeur": f.cloud_provider, "poids": "25%"},
                "conformite_rgpd": {"valeur": f.conformite_rgpd, "poids": "20%"},
                "partage_tiers": {"valeur": not f.partage_tiers, "poids": "15%"},
                "chiffrement": {"valeur": f.chiffrement, "poids": "5%"},
            }
        },
        "score_global": f.score_global,
    }
