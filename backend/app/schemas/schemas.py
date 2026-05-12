from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# ── AUTH ──
class UserCreate(BaseModel):
    nom: str
    prenom: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    nom: str
    prenom: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

# ── FORMATIONS ──
class FormationOut(BaseModel):
    id: int
    nom: str
    plateforme: str
    domaine: str
    niveau: str
    duree_heures: int
    prix_euros: float
    langue: str
    lien_url: Optional[str]
    description: Optional[str]
    pays_serveur: Optional[str]
    cloud_provider: Optional[str]
    energie_verte: bool
    type_contenu: str
    conformite_rgpd: bool
    score_ecologique: float
    score_souverain: float
    score_global: float
    grade_eco: str
    grade_souverain: str

    class Config:
        from_attributes = True

# ── CHAT ──
class MessageIn(BaseModel):
    contenu: str
    conversation_id: Optional[int] = None

class MessageOut(BaseModel):
    id: int
    role: str
    contenu: str
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationOut(BaseModel):
    id: int
    titre: str
    created_at: datetime
    messages: List[MessageOut] = []

    class Config:
        from_attributes = True

class ChatResponse(BaseModel):
    conversation_id: int
    message: MessageOut
    formations_recommandees: List[FormationOut] = []

# ── DASHBOARD ──
class DashboardStats(BaseModel):
    total_conversations: int
    total_formations: int
    score_eco_moyen: float
    score_souverain_moyen: float
    conversations_par_jour: List[dict]
    domaines_populaires: List[dict]
