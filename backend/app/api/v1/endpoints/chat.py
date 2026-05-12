from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.conversation import Conversation, Message, Recommandation
from app.models.formation import Formation
from app.schemas.schemas import MessageIn, ConversationOut, ChatResponse, MessageOut, FormationOut
from app.services.chatbot import get_chatbot_response, build_formations_context
import re

router = APIRouter(prefix="/chat", tags=["ChatBot"])

KEYWORDS_DOMAINES = {
    "data": "Data Science",
    "python": "Data Science",
    "machine learning": "Data Science",
    "ia": "Data Science",
    "intelligence artificielle": "Data Science",
    "web": "Développement Web",
    "react": "Développement Web",
    "javascript": "Développement Web",
    "frontend": "Développement Web",
    "backend": "Développement Web",
    "design": "Design UX/UI",
    "ux": "Design UX/UI",
    "figma": "Design UX/UI",
    "marketing": "Marketing Digital",
    "seo": "Marketing Digital",
    "cyber": "Cybersécurité",
    "sécurité": "Cybersécurité",
    "cloud": "Cloud & DevOps",
    "devops": "Cloud & DevOps",
}

def extract_domaine(text: str) -> str:
    text_lower = text.lower()
    for keyword, domaine in KEYWORDS_DOMAINES.items():
        if keyword in text_lower:
            return domaine
    return ""

@router.post("/message", response_model=ChatResponse)
async def send_message(
    data: MessageIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Créer ou récupérer la conversation
    if data.conversation_id:
        conv = db.query(Conversation).filter(
            Conversation.id == data.conversation_id,
            Conversation.user_id == current_user.id
        ).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation non trouvée")
    else:
        titre = data.contenu[:50] + "..." if len(data.contenu) > 50 else data.contenu
        conv = Conversation(user_id=current_user.id, titre=titre)
        db.add(conv)
        db.commit()
        db.refresh(conv)

    # Sauvegarder le message utilisateur
    user_msg = Message(conversation_id=conv.id, role="user", contenu=data.contenu)
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    # Récupérer l'historique pour le contexte
    history = db.query(Message).filter(
        Message.conversation_id == conv.id
    ).order_by(Message.created_at).all()

    messages_for_api = [{"role": m.role, "content": m.contenu} for m in history]

    # Récupérer les formations pertinentes pour le contexte
    domaine = extract_domaine(data.contenu)
    query = db.query(Formation)
    if domaine:
        query = query.filter(Formation.domaine.ilike(f"%{domaine}%"))
    formations = query.order_by(Formation.score_global.desc()).limit(15).all()
    formations_context = build_formations_context(formations)

    # Appel IA
    bot_response = await get_chatbot_response(messages_for_api, formations_context)

    # Sauvegarder la réponse du bot
    bot_msg = Message(conversation_id=conv.id, role="assistant", contenu=bot_response)
    db.add(bot_msg)
    db.commit()
    db.refresh(bot_msg)

    # Recommandations (top 3 formations pertinentes)
    top_formations = formations[:3] if formations else []
    for f in top_formations:
        reco = Recommandation(conversation_id=conv.id, formation_id=f.id)
        db.add(reco)
    db.commit()

    return ChatResponse(
        conversation_id=conv.id,
        message=MessageOut.model_validate(bot_msg),
        formations_recommandees=[FormationOut.model_validate(f) for f in top_formations],
    )

@router.get("/history", response_model=List[ConversationOut])
async def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    convs = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).order_by(Conversation.created_at.desc()).limit(20).all()
    return convs

@router.get("/history/{conv_id}", response_model=ConversationOut)
async def get_conversation(
    conv_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = db.query(Conversation).filter(
        Conversation.id == conv_id,
        Conversation.user_id == current_user.id
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation non trouvée")
    return conv
