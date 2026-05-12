"""
Service ChatBot — intégration Mistral AI.
En mode mock (MISTRAL_API_KEY=mock), retourne des réponses simulées.
"""
import httpx
import json
from typing import List, Dict
from app.core.config import settings

MISTRAL_API_URL = "https://api.mistral.ai/v1/chat/completions"

SYSTEM_PROMPT = """Tu es Orizon, un assistant IA spécialisé dans l'orientation en formation en ligne (e-learning).
Ton rôle est d'aider les apprenants à trouver la formation la plus adaptée à leurs besoins.

Tu dois :
1. Poser des questions pour comprendre le profil de l'utilisateur (domaine, niveau, budget, durée disponible, objectif)
2. Recommander des formations pertinentes en te basant sur le catalogue disponible
3. Expliquer clairement les scores écologiques et Data Souverain de chaque recommandation
4. Être bienveillant, pédagogue et concis

Contexte des scores :
- Score Écologique (A-F) : évalue l'empreinte carbone de la formation (hébergement, type contenu, durée)
- Score Data Souverain (A-F) : évalue la souveraineté des données (localisation serveurs, RGPD, cloud provider)
- Grade A = excellent, F = critique

Tu réponds toujours en français, de manière naturelle et conversationnelle.
Quand tu recommandes des formations, structure ta réponse clairement.
"""

MOCK_RESPONSES = [
    "Bonjour ! Je suis Orizon, votre assistant en orientation e-learning 🎓\n\nPour vous recommander les meilleures formations, j'ai besoin de mieux vous connaître. Quel domaine vous intéresse principalement ?\n\n• Développement web / mobile\n• Data Science & IA\n• Cybersécurité\n• Design UX/UI\n• Marketing digital\n• Autre ?",
    "Excellent choix ! Maintenant, quel est votre niveau actuel dans ce domaine ?\n\n• **Débutant** — je pars de zéro\n• **Intermédiaire** — j'ai des bases solides\n• **Avancé** — je veux me spécialiser",
    "Parfait. Avez-vous un budget et une durée de formation en tête ?\n\nPar exemple : formation courte (< 20h) ou longue (> 50h), gratuite ou payante ?",
    "Très bien, voici mes recommandations personnalisées pour vous. J'ai sélectionné des formations en tenant compte de vos préférences et de leur impact écologique et souveraineté des données.\n\nJe vous transmets les résultats avec leurs scores détaillés dans quelques instants.",
]

_mock_idx = 0

async def get_chatbot_response(
    messages: List[Dict[str, str]],
    formations_context: str = "",
) -> str:
    global _mock_idx

    if settings.MISTRAL_API_KEY == "mock":
        response = MOCK_RESPONSES[_mock_idx % len(MOCK_RESPONSES)]
        _mock_idx += 1
        return response

    # Appel réel à l'API Mistral
    system_with_context = SYSTEM_PROMPT
    if formations_context:
        system_with_context += f"\n\nCatalogue de formations disponibles :\n{formations_context}"

    payload = {
        "model": "mistral-small-latest",
        "messages": [
            {"role": "system", "content": system_with_context},
            *messages
        ],
        "temperature": 0.7,
        "max_tokens": 800,
    }

    async with httpx.AsyncClient() as client:
        resp = await client.post(
            MISTRAL_API_URL,
            headers={
                "Authorization": f"Bearer {settings.MISTRAL_API_KEY}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=30.0,
        )
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]

def build_formations_context(formations: list) -> str:
    """Construit le contexte des formations pour le prompt."""
    lines = []
    for f in formations[:20]:  # max 20 formations dans le contexte
        lines.append(
            f"- {f.nom} | {f.plateforme} | {f.domaine} | Niveau: {f.niveau} | "
            f"{f.duree_heures}h | {f.prix_euros}€ | "
            f"Score éco: {f.grade_eco} ({f.score_ecologique}/10) | "
            f"Score souverain: {f.grade_souverain} ({f.score_souverain}/10)"
        )
    return "\n".join(lines)
