from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, func, Enum
from app.core.database import Base
import enum

class Niveau(str, enum.Enum):
    debutant = "debutant"
    intermediaire = "intermediaire"
    avance = "avance"

class TypeContenu(str, enum.Enum):
    video = "video"
    texte = "texte"
    mixte = "mixte"

class Grade(str, enum.Enum):
    A = "A"
    B = "B"
    C = "C"
    D = "D"
    F = "F"

class Formation(Base):
    __tablename__ = "formations"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(255), nullable=False, index=True)
    plateforme = Column(String(100), nullable=False)
    domaine = Column(String(100), nullable=False)
    niveau = Column(String(20), nullable=False)
    duree_heures = Column(Integer, nullable=False)
    prix_euros = Column(Float, default=0.0)
    langue = Column(String(50), default="Français")
    lien_url = Column(String(500))
    description = Column(String(1000))

    # Données pour scoring écologique
    pays_serveur = Column(String(100))
    cloud_provider = Column(String(100))
    energie_verte = Column(Boolean, default=False)
    type_contenu = Column(String(20), default="mixte")
    cdn_actif = Column(Boolean, default=False)

    # Données pour scoring souverain
    conformite_rgpd = Column(Boolean, default=False)
    partage_tiers = Column(Boolean, default=True)
    chiffrement = Column(Boolean, default=True)

    # Scores calculés
    score_ecologique = Column(Float, default=0.0)
    score_souverain = Column(Float, default=0.0)
    score_global = Column(Float, default=0.0)
    grade_eco = Column(String(1), default="C")
    grade_souverain = Column(String(1), default="C")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
