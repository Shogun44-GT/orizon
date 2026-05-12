from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, text
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.conversation import Conversation
from app.models.formation import Formation
from app.schemas.schemas import DashboardStats

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=DashboardStats)
async def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_conversations = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).count()

    total_formations = db.query(Formation).count()

    avg_eco = db.query(func.avg(Formation.score_ecologique)).scalar() or 0
    avg_souv = db.query(func.avg(Formation.score_souverain)).scalar() or 0

    # Conversations par jour (7 derniers jours)
    conversations_par_jour = []
    jours = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
    for i, jour in enumerate(jours):
        count = db.query(Conversation).filter(
            Conversation.user_id == current_user.id,
            func.extract('dow', Conversation.created_at) == (i + 1) % 7
        ).count()
        conversations_par_jour.append({"jour": jour, "count": count})

    # Domaines populaires
    domaines_raw = db.query(
        Formation.domaine,
        func.count(Formation.id).label("count")
    ).group_by(Formation.domaine).order_by(func.count(Formation.id).desc()).limit(5).all()

    domaines_populaires = [{"domaine": d[0], "count": d[1]} for d in domaines_raw]

    return DashboardStats(
        total_conversations=total_conversations,
        total_formations=total_formations,
        score_eco_moyen=round(float(avg_eco), 2),
        score_souverain_moyen=round(float(avg_souv), 2),
        conversations_par_jour=conversations_par_jour,
        domaines_populaires=domaines_populaires,
    )
