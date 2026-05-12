# ORIZON — ChatBot IA pour l'Orientation en E-Learning

> **PFE B3 DATA & IA — ECE Paris 2025/2026**
> Sujet 1 : ChatBot IA avec Scoring Écologique & Data Souverain

[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-green)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-blue)](https://reactjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)](https://postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue)](https://docker.com)
[![Mistral AI](https://img.shields.io/badge/IA-Mistral-orange)](https://mistral.ai)

---

## 📌 Présentation

**Orizon** est une application web full stack qui aide les apprenants à choisir leur formation en ligne grâce à un assistant conversationnel IA, en intégrant deux scores inédits :

- 🌿 **Score Écologique** — empreinte carbone estimée de chaque formation
- 🔒 **Score Data Souverain** — niveau de conformité RGPD et souveraineté des données

## 👥 Équipe

| Membre | Rôle |
|---|---|
| Joan MBALLA | Chef de projet / Développeur IA & Backend |
| Ange Darelle | Développeur Full Stack |
| Maeva Dior | UI/UX Designer & Frontend |
| Bafalack Alane | Développeur Backend & Base de données |

---

## 🛠 Stack Technique

| Couche | Technologie |
|---|---|
| Frontend | React 18 + TypeScript + Tailwind CSS |
| Backend | FastAPI (Python 3.11) |
| Base de données | PostgreSQL 15 |
| IA / ChatBot | Mistral AI (mistral-small) |
| Auth | JWT (python-jose + bcrypt) |
| DataViz | Recharts |
| Conteneurisation | Docker + Docker Compose |
| Reverse proxy | Nginx |

---

## 🚀 Lancement rapide (Docker)

### Prérequis
- Docker Desktop installé
- Git

### 1. Cloner le projet
```bash
git clone https://github.com/<votre-org>/orizon.git
cd orizon
```

### 2. Configuration
```bash
cp .env.example .env
# Éditer .env et ajouter votre clé Mistral AI (optionnel — mock par défaut)
```

### 3. Lancer avec Docker Compose
```bash
docker-compose up --build
```

### 4. Accéder à l'application
| Service | URL |
|---|---|
| Application | http://localhost:80 |
| Frontend (dev) | http://localhost:3000 |
| API Backend | http://localhost:8000 |
| Documentation API | http://localhost:8000/docs |

---

## 📁 Structure du projet

```
orizon/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/   # Routes FastAPI
│   │   │   ├── auth.py         # Register / Login / JWT
│   │   │   ├── chat.py         # ChatBot IA
│   │   │   ├── formations.py   # Catalogue formations
│   │   │   └── dashboard.py    # Statistiques
│   │   ├── core/
│   │   │   ├── config.py       # Configuration (Settings)
│   │   │   ├── database.py     # SQLAlchemy session
│   │   │   └── security.py     # JWT + bcrypt
│   │   ├── models/             # Modèles SQLAlchemy
│   │   ├── schemas/            # Schémas Pydantic
│   │   ├── services/
│   │   │   ├── scoring.py      # Moteur de scoring (éco + souverain)
│   │   │   ├── chatbot.py      # Intégration Mistral AI
│   │   │   └── seed.py         # Dataset 40 formations
│   │   └── main.py             # App FastAPI
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── ChatPage.tsx    # Interface ChatBot
│   │   │   └── DashboardPage.tsx
│   │   ├── hooks/useAuth.ts    # Zustand auth store
│   │   ├── services/api.ts     # Axios config
│   │   └── App.tsx
│   ├── Dockerfile
│   └── package.json
├── nginx/
│   └── nginx.conf
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🧮 Modèles de Scoring

### Score Écologique
```
Score_Eco = (C1×0.30) + (C2×0.25) + (C3×0.20) + (C4×0.15) + (C5×0.10)
```
| Critère | Poids |
|---|---|
| C1 — Énergie verte | 30% |
| C2 — Localisation serveurs | 25% |
| C3 — Type de contenu | 20% |
| C4 — Durée de formation | 15% |
| C5 — Optimisation CDN | 10% |

### Score Data Souverain
```
Score_Souverain = (S1×0.35) + (S2×0.25) + (S3×0.20) + (S4×0.15) + (S5×0.05)
```
| Critère | Poids |
|---|---|
| S1 — Localisation serveurs | 35% |
| S2 — Cloud provider | 25% |
| S3 — Conformité RGPD | 20% |
| S4 — Partage données tiers | 15% |
| S5 — Chiffrement | 5% |

**Grades** : A (≥8.0) · B (≥6.0) · C (≥4.0) · D (≥2.0) · F (<2.0)

---

## 🗺 Routes API

| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | /auth/register | ❌ | Inscription |
| POST | /auth/login | ❌ | Connexion + JWT |
| GET | /auth/me | ✅ | Profil utilisateur |
| POST | /chat/message | ✅ | Envoyer au chatbot |
| GET | /chat/history | ✅ | Historique conversations |
| GET | /formations | ✅ | Liste formations (filtrable) |
| GET | /formations/{id}/scores | ✅ | Détail scores |
| GET | /dashboard/stats | ✅ | Statistiques dashboard |

---

## ⚙️ Variables d'environnement

```env
DATABASE_URL=postgresql://orizon_user:orizon_pass@db:5432/orizon
SECRET_KEY=votre_cle_secrete
MISTRAL_API_KEY=votre_cle_mistral   # ou "mock" pour les tests
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

---

## 📊 Dataset

Le projet inclut **40 formations réelles** pré-remplies automatiquement au démarrage, issues de :
OpenClassrooms, Coursera, Udemy, DataCamp, LinkedIn Learning, ANSSI, CNIL, France Université Numérique, Google, Microsoft Learn, et autres.

---

## 🔐 Sécurité

- Mots de passe hashés avec **bcrypt**
- Authentification **JWT** stateless
- Variables sensibles en **variables d'environnement** (jamais dans le code)
- Application **HTTPS-ready** via Nginx
- Données conformes **RGPD** (hébergement Europe)

---

*Orizon — PFE B3 DATA & IA — ECE Paris 2025/2026*
