from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.database import engine, Base
from app.api.v1.endpoints import auth, formations, chat, dashboard
import app.models.user
import app.models.formation
import app.models.conversation

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Création des tables au démarrage
    Base.metadata.create_all(bind=engine)
    # Peuplement du dataset
    from app.services.seed import seed
    seed()
    yield

app = FastAPI(
    title="Orizon API",
    description="ChatBot IA pour l'Orientation en E-Learning avec Scoring Écologique & Data Souverain",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router)
app.include_router(formations.router)
app.include_router(chat.router)
app.include_router(dashboard.router)

@app.get("/", tags=["Health"])
async def root():
    return {
        "project": "Orizon",
        "version": "1.0.0",
        "status": "running",
        "description": "ChatBot IA — E-Learning avec Scoring Écologique & Data Souverain",
    }

@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok"}
