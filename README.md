# 🛡️ ProjectIQ — Intelligence Platform

> **AI-Driven Project Quality Evaluation, Software Architecture Blueprinting, Placement Readiness & Engineering Analytics**

ProjectIQ is an enterprise-grade AI intelligence platform designed to evaluate engineering projects, generate software architecture blueprints, predict sprint success probabilities, assess placement readiness, and deliver actionable technical recommendations for software teams and developers.

---

## 📸 Platform Screenshots & Interface

### 🎛️ Control Center & Active Workspaces
![Control Center](docs/screenshots/control-center.png)
*Central control hub managing active workspaces, AI platform confidence ratings, cloud cost estimation ($23/mo average), and interactive ProjectIQ AI Assistant.*

---

### 📊 Project Quality & Placement Evaluation
![Quality Evaluation](docs/screenshots/evaluation-dashboard.png)
*Deep-dive evaluation scoring overall project quality (82/100), resume impact (85/100), placement readiness (92/100), dimension breakdown (complexity, innovation, scalability, maintainability), and actionable technical improvements.*

---

### 🏗️ Software Architecture Blueprint
![Architecture Blueprint](docs/screenshots/architecture-blueprint.png)
*Interactive repository folder hierarchy visualization, database schema relationship mappings, API endpoints layout, and enterprise microservices infrastructure design.*

---

### 📈 Workspace Analytics & Risk Forecasting
![Workspace Analytics](docs/screenshots/workspace-analytics.png)
*Sprint success probability trends, risk mitigation curves, multi-dimensional radar comparison against repository averages, technology stack weight distribution, and sprint milestone tracking.*

---

### 🔐 Authentication & Emerald Cyber Security Portal
![Login Portal](docs/screenshots/login-portal.png)
*Secure emerald cyber security authentication portal supporting JWT authentication, RBAC, and secure session management.*

---

## ✨ Key Features

- **🛡️ Engineering Readiness & Placement Scoring**: Multi-dimensional scoring evaluating code complexity, architectural rigor, innovation index, scalability, and maintainability.
- **🏗️ Software Architecture Blueprinting**: Dynamic visualization of folder hierarchies, database schemas, microservice interaction maps, and infrastructure components.
- **🤖 Machine Learning Analytics Engine**: Python ML models (`scikit-learn` / `joblib`) predicting timeline estimation, project success rates, cost estimation, resume appeal index, and complexity metrics.
- **💬 ProjectIQ Copilot Assistant**: Embedded AI chat assistant delivering real-time recommendations, architectural feedback, and risk mitigation strategies.
- **📊 Real-time Sprint Analytics**: Interactive charts visualizing success probability vs residual risk per sprint, technology stack weight distribution, and sprint goal tracking.
- **🔒 Enterprise Security**: Emerald cybersecurity design with JWT auth, role-based access control, and environment configuration management.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, Lucide React Icons, Recharts |
| **Node.js Backend** | Node.js, Express / NestJS, TypeScript, MongoDB (Mongoose), Redis Caching |
| **Python ML Engine** | Python 3.10+, FastAPI, Scikit-learn, Joblib, TF-IDF Vectorizer |
| **Infrastructure** | Docker, Docker Compose, Nginx / Reverse Proxy |

---

## 📁 Repository Structure

```
ProjectIQ/
├── docs/
│   └── screenshots/              # Platform interface screenshots
│       ├── control-center.png
│       ├── evaluation-dashboard.png
│       ├── architecture-blueprint.png
│       ├── workspace-analytics.png
│       └── login-portal.png
├── backend-node/                 # Express / Node.js API Gateway & Services
│   ├── src/
│   │   ├── modules/              # Feature modules (auth, project, analytics, evaluation, architecture)
│   │   └── utils/                # Error handling, logger, pagination, response wrappers
│   ├── Dockerfile
│   └── package.json
├── backend-python/               # Machine Learning & AI Inference Microservice
│   ├── models/bin/               # Trained ML models (.joblib estimators & vectorizers)
│   ├── main.py                   # FastAPI application entrypoint
│   ├── train_models.py           # Model training & feature extraction pipeline
│   ├── Dockerfile
│   └── requirements.txt
├── src/                          # React Frontend Application
│   ├── api/                      # API client integration
│   ├── components/               # Header, Sidebar, Shared UI Components
│   ├── context/                  # React Context (ProjectContext)
│   ├── pages/                    # Workspace dashboards, Analytics, Architecture, AI Studio
│   ├── App.tsx                   # Main router & app layout
│   └── main.tsx
├── docker-compose.yml            # Multi-container orchestration (Node, Python ML, Mongo, Redis)
├── tailwind.config.js            # Emerald Dark Mode Design Tokens
├── package.json                  # Frontend dependencies & scripts
└── README.md                     # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.x or higher
- **Python**: v3.10 or higher
- **Docker & Docker Compose** (Optional for containerized run)
- **MongoDB** (Local or MongoDB Atlas) & **Redis**

---

### Option 1: Docker Compose (Quickest Method)

To spin up all services (Node backend, Python ML engine, MongoDB, Redis) simultaneously:

```bash
docker-compose up -d --build
```

Access the services:
- **Frontend App**: `http://localhost:5173`
- **Node Backend API**: `http://localhost:5000`
- **Python ML Engine**: `http://localhost:8000`

---

### Option 2: Local Development Setup

#### 1. Frontend Setup
```bash
# Install frontend dependencies
npm install

# Start Vite dev server
npm run dev
```

#### 2. Node Backend Setup
```bash
cd backend-node

# Install dependencies
npm install

# Copy environment file and configure secrets
cp .env.example .env

# Start Node backend
npm run dev
```

#### 3. Python ML Microservice Setup
```bash
cd backend-python

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install ML dependencies
pip install -r requirements.txt

# Start FastAPI ML server
python main.py
```

---

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for more information.
