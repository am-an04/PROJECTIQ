import os
import numpy as np
import pandas as pd
import joblib
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(
    title="ProjectIQ Machine Learning Inference Service",
    description="Microservice running XGBoost and Scikit-Learn estimators for project metrics prediction.",
    version="1.0.0"
)

import forecast
app.include_router(forecast.router)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGIN","http://localhost:5173,http://127.0.0.1:5173").split(",")],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Locate model binaries directory
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models", "bin")

# Global variables for models
vectorizer = None
success_model = None
complexity_model = None
timeline_model = None
cost_model = None
resume_model = None
meta_columns = None

# Attempt to load trained models
try:
    if os.path.exists(MODELS_DIR):
        vectorizer = joblib.load(os.path.join(MODELS_DIR, "tfidf_vectorizer.joblib"))
        success_model = joblib.load(os.path.join(MODELS_DIR, "success_predictor.joblib"))
        complexity_model = joblib.load(os.path.join(MODELS_DIR, "complexity_estimator.joblib"))
        timeline_model = joblib.load(os.path.join(MODELS_DIR, "timeline_estimator.joblib"))
        cost_model = joblib.load(os.path.join(MODELS_DIR, "cost_estimator.joblib"))
        resume_model = joblib.load(os.path.join(MODELS_DIR, "resume_evaluator.joblib"))
        meta_columns = joblib.load(os.path.join(MODELS_DIR, "features_meta_columns.joblib"))
        print("ML model binaries loaded successfully from models/bin/")
except Exception as e:
    print(f"Warning: Could not load ML model binaries: {e}. Running in algorithmic fallback mode.")

# --- Pydantic Schemas ---

class SuccessInput(BaseModel):
    title: str
    description: str
    domain: str
    difficulty: str
    experience: Optional[str] = "Intermediate"
    budget: float
    team_size: int

class ComplexityInput(BaseModel):
    title: str
    description: str
    domain: str
    difficulty: str
    experience: Optional[str] = "Intermediate"
    budget: Optional[float] = 10000.0
    team_size: Optional[int] = 3

class TimelineInput(BaseModel):
    title: str
    description: str
    domain: str
    difficulty: str
    experience: Optional[str] = "Intermediate"
    budget: float
    team_size: int

class CostInput(BaseModel):
    title: Optional[str] = "App"
    description: Optional[str] = "Description"
    budget: float
    team_size: int
    domain: str
    difficulty: str
    experience: Optional[str] = "Intermediate"

class ResumeInput(BaseModel):
    title: Optional[str] = "Project"
    description: str
    resume_text: str
    experience: str
    domain: Optional[str] = "Developer Tools"
    difficulty: Optional[str] = "Intermediate"
    budget: Optional[float] = 10000.0
    team_size: Optional[int] = 3

class ProjectItem(BaseModel):
    id: str
    title: str
    description: str

class SimilarityInput(BaseModel):
    target_title: str
    target_description: str
    projects: List[ProjectItem]

class VideoScriptInput(BaseModel):
    title: str
    description: str
    domain: str
    preferred_tech: List[str]
    budget: float
    difficulty: str
    experience: Optional[str] = "Intermediate"
    team_size: Optional[int] = 3

# --- Helper Feature Pipelines ---

def construct_features(title: str, description: str, domain: str, difficulty: str, experience: str, budget: float, team_size: int):
    """
    Constructs feature matrix array aligning TF-IDF vectorization, dummy columns, and numeric features.
    """
    if not vectorizer or not meta_columns:
        return None

    # Text TF-IDF Vectorization
    text_combined = f"{title} {description}"
    X_text = vectorizer.transform([text_combined]).toarray()

    # Dynamic Dummy columns matching
    df_raw = pd.DataFrame([{'domain': domain, 'difficulty': difficulty, 'experience': experience}])
    df_dummies = pd.get_dummies(df_raw)
    
    # Align to trained model meta columns
    X_meta = np.zeros((1, len(meta_columns)))
    for col_idx, col_name in enumerate(meta_columns):
        if col_name in df_dummies.columns:
            X_meta[0, col_idx] = df_dummies.iloc[0][col_name]

    # Numeric features
    X_numeric = np.array([[budget, team_size]])

    # Concatenate features horizontally
    X_all = np.hstack([X_text, X_meta, X_numeric])
    return X_all

# --- API Routes ---

@app.get("/")
def root():
    return {
        "message": "Welcome to ProjectIQ ML Inference Service",
        "docs": "/docs",
        "health": "/health"
    }

@app.get("/health")
def health_check():
    has_models = all([vectorizer, success_model, complexity_model, timeline_model, cost_model, resume_model])
    return {
        "status": "online",
        "has_trained_models": has_models,
        "phase9_ready": forecast.bundle is not None,
        "active_model": forecast.version if forecast.bundle else None,
        "mode": "ML Inference" if has_models else "Algorithmic Fallback"
    }

@app.post("/api/v1/predict/success")
def predict_success(data: SuccessInput):
    exp = data.experience or "Intermediate"
    X = construct_features(data.title, data.description, data.domain, data.difficulty, exp, data.budget, data.team_size)
    
    if X is not None and success_model:
        probs = success_model.predict_proba(X)[0]
        prob_success = float(probs[1])
        prediction = int(success_model.predict(X)[0])
        is_fallback = False
    else:
        complexity_bias = {'Easy': 12, 'Intermediate': 5, 'Hard': -8, 'Expert': -20}[data.difficulty]
        exp_bias = {'Junior': -8, 'Intermediate': 4, 'Senior': 16}[exp]
        budget_score = min(data.budget / (data.team_size * 8000) * 15, 20)
        
        prob_val = 62 + complexity_bias + exp_bias + budget_score
        prob_success = min(max(prob_val / 100, 0.1), 0.98)
        prediction = 1 if prob_success >= 0.65 else 0
        is_fallback = True

    return {
        "success_probability": round(prob_success, 4),
        "prediction": prediction,
        "model_version": "v1.0.0-randomforest" if not is_fallback else "v1.0.0-fallback",
        "is_fallback": is_fallback
    }

@app.post("/api/v1/predict/complexity")
def predict_complexity(data: ComplexityInput):
    exp = data.experience or "Intermediate"
    bgt = data.budget if data.budget is not None else 10000.0
    ts = data.team_size or 3
    X = construct_features(data.title, data.description, data.domain, data.difficulty, exp, bgt, ts)
    
    if X is not None and complexity_model:
        pred_val = float(complexity_model.predict(X)[0])
        is_fallback = False
    else:
        domain_add = {'AI / Machine Learning': 15, 'Cybersecurity': 12, 'Fintech': 10, 'Healthcare SaaS': 8}.get(data.domain, 0)
        complexity_map = {'Easy': 24, 'Intermediate': 48, 'Hard': 72, 'Expert': 88}
        pred_val = complexity_map.get(data.difficulty, 50) + domain_add
        is_fallback = True
        
    complexity = min(max(int(pred_val), 10), 100)
    return {
        "complexity_score": complexity,
        "rating": "High" if complexity >= 75 else "Medium" if complexity >= 45 else "Low",
        "is_fallback": is_fallback
    }

@app.post("/api/v1/predict/timeline")
def predict_timeline(data: TimelineInput):
    exp = data.experience or "Intermediate"
    X = construct_features(data.title, data.description, data.domain, data.difficulty, exp, data.budget, data.team_size)
    
    if X is not None and timeline_model:
        pred_val = float(timeline_model.predict(X)[0])
        is_fallback = False
    else:
        domain_mult = {'AI / Machine Learning': 1.25, 'Healthcare SaaS': 1.2, 'Cybersecurity': 1.15, 'Fintech': 1.1}.get(data.domain, 1.0)
        difficulty_bias = {'Easy': 4, 'Intermediate': 8, 'Hard': 15, 'Expert': 24}[data.difficulty]
        team_factor = 1.0 - (min(data.team_size, 6) * 0.06)
        pred_val = difficulty_bias * domain_mult * team_factor
        is_fallback = True
        
    weeks = min(max(int(pred_val), 2), 48)
    return {
        "timeline_weeks": weeks,
        "is_fallback": is_fallback
    }

@app.post("/api/v1/predict/cost")
def predict_cost(data: CostInput):
    t = data.title or "App"
    d = data.description or "Desc"
    exp = data.experience or "Intermediate"
    X = construct_features(t, d, data.domain, data.difficulty, exp, data.budget, data.team_size)
    
    if X is not None and cost_model:
        pred_val = float(cost_model.predict(X)[0])
        is_fallback = False
    else:
        domain_mult = {'AI / Machine Learning': 1.6, 'Cybersecurity': 1.3, 'Fintech': 1.4, 'Healthcare SaaS': 1.25}.get(data.domain, 1.0)
        diff_base = {'Easy': 30, 'Intermediate': 120, 'Hard': 350, 'Expert': 850}.get(data.difficulty, 100)
        monthly_cost_base = (data.team_size * 150) + (data.budget * 0.014 * domain_mult) + diff_base
        pred_val = monthly_cost_base
        is_fallback = True
        
    cost = round(max(pred_val, 25.0), 2)
    return {
        "monthly_cost": cost,
        "details": f"Estimated cloud resources cost for {data.domain} matching target {data.difficulty} scale.",
        "is_fallback": is_fallback
    }

@app.post("/api/v1/predict/resume")
def predict_resume(data: ResumeInput):
    X = construct_features("Temp", f"{data.description} {data.resume_text}", "Developer Tools", "Intermediate", data.experience, 5000.0, 2)
    
    tech_keywords = ['react', 'node', 'typescript', 'mongodb', 'express', 'docker', 'redis', 'python', 'fastapi', 'aws']
    resume_lower = data.resume_text.lower()
    desc_lower = data.description.lower()
    
    detected_words = [word for word in tech_keywords if word in resume_lower and word in desc_lower]
    missing_words = [word for word in tech_keywords if word in desc_lower and word not in resume_lower]

    if X is not None and resume_model:
        pred_val = float(resume_model.predict(X)[0])
        is_fallback = False
    else:
        overlap_factor = len(detected_words) / max(len(detected_words) + len(missing_words), 1)
        base_exp = {'Junior': 55, 'Intermediate': 75, 'Senior': 90}[data.experience]
        pred_val = base_exp * 0.6 + (overlap_factor * 40) + np.random.randint(-5, 5)
        is_fallback = True
        
    score = min(max(int(pred_val), 20), 100)
    return {
        "match_percentage": score,
        "detected_keywords": detected_words,
        "missing_keywords": missing_words,
        "suggestions": [f"Incorporate '{word}' keyword skills into your resume profile summaries." for word in missing_words[:3]],
        "is_fallback": is_fallback
    }

@app.post("/api/v1/predict/similarity")
def check_similarity(data: SimilarityInput):
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import cosine_similarity
        
        target_text = f"{data.target_title} {data.target_description}"
        texts = [target_text]
        proj_ids = []
        
        for p in data.projects:
            texts.append(f"{p.title} {p.description}")
            proj_ids.append(p.id)
            
        vectorizer_local = TfidfVectorizer(max_features=100)
        tfidf_matrix = vectorizer_local.fit_transform(texts)
        
        similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:])[0]
        
        results = []
        for idx, score in enumerate(similarities):
            results.append({
                "project_id": proj_ids[idx],
                "similarity_score": round(float(score), 4)
            })
            
        results = sorted(results, key=lambda x: x['similarity_score'], reverse=True)
        return {"similarities": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Similarity parsing failed: {e}")

@app.post("/api/v1/predict/video-script")
def predict_video_script(data: VideoScriptInput):
    # 1. Run ML Model Estimators
    X = construct_features(
        title=data.title,
        description=data.description,
        domain=data.domain,
        difficulty=data.difficulty,
        experience="Intermediate",
        budget=data.budget,
        team_size=3
    )

    if X is not None and success_model and complexity_model and timeline_model and cost_model:
        prob_success = float(success_model.predict_proba(X)[0][1])
        complexity_score = int(complexity_model.predict(X)[0])
        timeline_weeks = int(timeline_model.predict(X)[0])
        monthly_cost = float(cost_model.predict(X)[0])
        model_ver = "v1.0.0-randomforest"
    else:
        # Fallback heuristic calculation if models binary not loaded
        diff_bias = {'Easy': 10, 'Intermediate': 5, 'Hard': -5, 'Expert': -15}.get(data.difficulty, 0)
        prob_success = min(max((70 + diff_bias) / 100, 0.4), 0.98)
        complexity_score = {'Easy': 25, 'Intermediate': 55, 'Hard': 78, 'Expert': 94}.get(data.difficulty, 50)
        timeline_weeks = {'Easy': 4, 'Intermediate': 8, 'Hard': 16, 'Expert': 24}.get(data.difficulty, 8)
        monthly_cost = max(data.budget * 0.015, 30.0)
        model_ver = "v1.0.0-fallback"

    # Extract tech stack components dynamically
    fe = next((t for t in data.preferred_tech if any(k in t.lower() for k in ['react', 'next', 'angular', 'vue', 'svelte', 'expo'])), data.preferred_tech[0] if data.preferred_tech else 'React + Tailwind')
    be = next((t for t in data.preferred_tech if any(k in t.lower() for k in ['node', 'fastapi', 'python', 'go', 'express', 'nest', 'django'])), data.preferred_tech[1] if len(data.preferred_tech) > 1 else 'Node.js + NestJS')
    db = next((t for t in data.preferred_tech if any(k in t.lower() for k in ['postgres', 'mongo', 'sql', 'sqlite', 'supabase', 'redis', 'prisma'])), 'PostgreSQL + Prisma')

    # Domain specific widgets & feature configs
    domain_clean = data.domain.lower()
    if 'fintech' in domain_clean or 'bank' in domain_clean or 'crypto' in domain_clean:
        widgets = ["Live Transaction Ledger", f"Fraud Risk Score: {round((1 - prob_success/2)*100,1)}%", "Double-Entry Vault", f"Latency: {max(12, 100-complexity_score)}ms"]
        feat_name = "Real-Time Double-Entry Audit Engine"
        feat_action = "Execute Anti-Fraud Verification"
        feat_output = f"Audit Verified • {round(prob_success*100, 1)}% Security Score"
        tagline = "Enterprise Financial Infrastructure"
    elif 'health' in domain_clean or 'medical' in domain_clean or 'patient' in domain_clean:
        widgets = ["HIPAA Encrypted Vault", "Patient Vital Telemetry", f"Diagnostic Accuracy: {round(prob_success*100, 1)}%", "EHR Sync Stream"]
        feat_name = "AI Telemetry Biomarker Scanner"
        feat_action = "Analyze Patient Vital Stream"
        feat_output = f"Clinical Insights Generated • {round(prob_success*100, 1)}% Confidence"
        tagline = "HIPAA Compliant Healthcare Intelligence"
    elif 'cyber' in domain_clean or 'security' in domain_clean:
        widgets = ["Vulnerability Threat Map", "AST Code Analysis", f"Shield Rate: {round(prob_success*100, 1)}%", "Sandbox Isolate"]
        feat_name = "Zero-Day Threat Inspection Pipeline"
        feat_action = "Trigger AST Vulnerability Audit"
        feat_output = f"0 High Risks Found • {round(prob_success*100, 1)}% Protection"
        tagline = "Zero-Trust Cloud Security Matrix"
    elif 'e-commerce' in domain_clean or 'store' in domain_clean:
        widgets = ["Realtime Stock Grid", "Cart Checkout Funnel", f"Conversion Index: {round(prob_success*100, 1)}%", "Stripe Webhook Pipeline"]
        feat_name = "Smart Dynamic Pricing & Inventory Engine"
        feat_action = "Optimize Dynamic Discounts"
        feat_output = f"Conversion Rate Boosted +{round(prob_success*25, 1)}%"
        tagline = "Next-Gen E-Commerce & Retail Engine"
    elif 'ai' in domain_clean or 'machine' in domain_clean:
        widgets = ["Semantic RAG Vector DB", f"Model Accuracy: {round(prob_success*100, 1)}%", "Token Counter", f"Inference: {max(8, 60-complexity_score//2)}ms"]
        feat_name = "Autonomous Multi-Agent Prompt Orchestrator"
        feat_action = "Run RAG Vector Pipeline"
        feat_output = f"Embeddings Synthesized • {round(prob_success*100, 1)}% Accuracy"
        tagline = "Deep Learning & AI Agent Core"
    else:
        widgets = ["Active Users & Traffic", f"ML Success Prob: {round(prob_success*100, 1)}%", "Workflow Automation", "System Health"]
        feat_name = "Automated Workflows & Intelligence Core"
        feat_action = "Run Automated Analysis"
        feat_output = f"Execution Completed • {round(prob_success*100, 1)}% Rating"
        tagline = f"Cloud Native {data.domain} Ecosystem"

    # Generate 5 Dynamic Product Showcase Scenes using ML predicted outputs
    scenes = [
        {
            "id": 1,
            "title": "Product Reveal & Value Proposition",
            "duration": 7,
            "narration": f"Introducing {data.title}, a state-of-the-art solution for {data.domain}. ML models estimate a {round(prob_success*100)}% implementation success probability with a complexity score of {complexity_score}/100.",
            "visual_type": "product-hero",
            "visual_data": {
                "title": data.title,
                "domain": data.domain,
                "description": data.description,
                "tagline": tagline,
                "badge": f"ML Model Assessed • {model_ver}"
            }
        },
        {
            "id": 2,
            "title": "Interactive Application Workspace & Dashboard",
            "duration": 7,
            "narration": f"Explore the live responsive dashboard for {data.title}. Designed for high throughput, it seamlessly coordinates operational analytics and real-time feeds powered by {fe} and {be}.",
            "visual_type": "app-dashboard",
            "visual_data": {
                "title": data.title,
                "domain": data.domain,
                "widgets": widgets,
                "frontend": fe,
                "backend": be
            }
        },
        {
            "id": 3,
            "title": "Core Feature & Automation Walkthrough",
            "duration": 8,
            "narration": f"Watch {feat_name} in action. With zero latency, incoming tasks are processed instantly with an AI model confidence rating of {round(prob_success*100, 1)}%.",
            "visual_type": "feature-interaction",
            "visual_data": {
                "featureName": feat_name,
                "actionLabel": feat_action,
                "outputHeader": feat_output,
                "confidenceScore": f"{round(prob_success*100, 1)}%"
            }
        },
        {
            "id": 4,
            "title": "Seamless Cross-Platform & Mobile Experience",
            "duration": 7,
            "narration": f"Built with a scalable stack comprising {fe}, {be}, and {db}, {data.title} maintains pixel-perfect responsiveness across Desktop, Tablet, and Mobile devices.",
            "visual_type": "multi-device",
            "visual_data": {
                "devices": ["Desktop Web Workstation", "Tablet Dashboard View", "Mobile iOS/Android App"],
                "techStack": [fe, be, db]
            }
        },
        {
            "id": 5,
            "title": "Product Launch Readiness & Call to Action",
            "duration": 6,
            "narration": f"{data.title} is production-ready with an estimated delivery timeline of {timeline_weeks} weeks and estimated monthly infrastructure cost of ${round(monthly_cost):,}.",
            "visual_type": "product-launch",
            "visual_data": {
                "title": data.title,
                "ctaText": "Launch Live Demo Workspace",
                "stats": [
                    {"label": "ML Success Probability", "value": f"{round(prob_success*100)}%"},
                    {"label": "Est. Delivery Timeline", "value": f"{timeline_weeks} Weeks"},
                    {"label": "Est. Monthly Cloud Cost", "value": f"${round(monthly_cost):,}/mo"}
                ]
            }
        }
    ]

class VideoPromptInput(BaseModel):
    prompt: str
    style: Optional[str] = "cyber-neon"
    duration_seconds: Optional[int] = 30
    aspect_ratio: Optional[str] = "16:9"
    resolution: Optional[str] = "1080p"
    narrator_voice: Optional[str] = "male-professional"
    provider: Optional[str] = "local-canvas"
    api_key: Optional[str] = None

class PromptEnhanceInput(BaseModel):
    prompt: str
    style: Optional[str] = "cyber-neon"
    domain: Optional[str] = None

@app.post("/api/v1/enhance-video-prompt")
def enhance_video_prompt(data: PromptEnhanceInput):
    raw = data.prompt.strip()
    if not raw:
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")
    
    style_modifiers = {
        "cyber-neon": "hyper-detailed dark cyberpunk UI aesthetic, glowing cyan and violet neon accents, volumetric particle lighting, sleek glassmorphism panels, 8K resolution, smooth pan camera motions",
        "photorealistic": "photorealistic 3D rendering, cinematic studio lighting, depth of field blur, metallic reflections, premium silver and midnight blue color palette, 60fps smooth pan",
        "corporate-saas": "clean modern enterprise SaaS aesthetic, vibrant blue and teal gradients, polished white typography, smooth card animations, minimal slate background",
        "cinematic-scifi": "cinematic sci-fi workstation UI, holographic HUD overlays, glowing telemetry feeds, anamorphic lens flare, high-tech command center feel",
        "minimalist": "ultra-minimalist monochrome dark mode design, crisp grid lines, elegant typography, smooth micro-interactions, subtle shadow effects"
    }

    modifier = style_modifiers.get(data.style, style_modifiers["cyber-neon"])
    enhanced = f"Cinematic 8K product walkthrough video of {raw}. {modifier}. Features interactive real-time data feeds, live telemetry charts, seamless device transitions, and voiceover explanation."

    return {
        "success": True,
        "original_prompt": raw,
        "enhanced_prompt": enhanced,
        "style": data.style
    }

@app.post("/api/v1/generate-video")
def generate_ai_video(data: VideoPromptInput):
    import urllib.parse
    
    p = data.prompt.strip()
    if not p:
        p = "Enterprise Cloud Platform"
    
    # Format Title
    title = p.strip()
    if len(title) > 42:
        title = title[:40] + "..."

    style = data.style or "cyber-neon"
    
    # Generate scene-specific AI images using Pollinations AI
    def make_ai_img_url(prompt_text: str, scene_type: str, seed: int):
        clean_prompt = f"Cinematic {style} 8K video keyframe frame of {prompt_text}, {scene_type}, futuristic interface HUD overlay, volumetric lighting, photorealistic 3D render, studio lighting"
        encoded = urllib.parse.quote(clean_prompt)
        return f"https://image.pollinations.ai/prompt/{encoded}?width=1280&height=720&nologo=true&seed={seed}"

    # Extract keyword widgets dynamically from the prompt text
    words = [w for w in p.split() if len(w) > 3]
    w1 = f"{words[0].capitalize() if words else 'Core'} Matrix"
    w2 = f"{words[1].capitalize() if len(words) > 1 else 'Real-Time'} Telemetry Stream"
    w3 = f"{words[2].capitalize() if len(words) > 2 else 'System'} Health: 99.8%"
    w4 = "Latency: 1.8ms"
    widgets = [w1, w2, w3, w4]

    # Calculate dynamic scene durations
    total_dur = max(15, min(120, data.duration_seconds or 30))
    d1 = round(total_dur * 0.20)
    d2 = round(total_dur * 0.25)
    d3 = round(total_dur * 0.25)
    d4 = round(total_dur * 0.15)
    d5 = total_dur - (d1 + d2 + d3 + d4)

    kw1 = words[0].capitalize() if words else "Core"
    kw2 = words[1].capitalize() if len(words) > 1 else "Automation"

    # 5 Dynamic Prompt-Specific Video Scenes
    scenes = [
        {
            "id": 1,
            "title": f"Scene 1: {title} Product Vision",
            "duration": d1,
            "narration": f"Welcome to the official AI video showcase for {p}. Designed to deliver intelligent automation, real-time performance, and a modern experience.",
            "visual_type": "product-hero",
            "image_url": make_ai_img_url(p, "product hero vision reveal showcase concept", 101),
            "visual_data": {
                "title": title,
                "domain": p,
                "description": f"AI Video Walkthrough synthesized specifically for input: {p}",
                "tagline": f"AI-Synthesized Video Walkthrough • {style.upper()}",
                "badge": "Prompt-Synthesized AI Video"
            }
        },
        {
            "id": 2,
            "title": f"Scene 2: {title} Interactive Workspace",
            "duration": d2,
            "narration": f"Exploring the live interactive workspace for {p}. Featuring automated telemetry feeds, instant data feedback, and high throughput workflows.",
            "visual_type": "app-dashboard",
            "image_url": make_ai_img_url(p, "interactive application dashboard UI screen", 202),
            "visual_data": {
                "title": title,
                "domain": p,
                "widgets": widgets,
                "frontend": "React + Tailwind",
                "backend": "FastAPI + Python"
            }
        },
        {
            "id": 3,
            "title": f"Scene 3: {kw1} {kw2} Processing Engine",
            "duration": d3,
            "narration": f"Executing core processing pipeline for {p}. Intelligent algorithms analyze data streams with 99.8% accuracy and sub-millisecond latency.",
            "visual_type": "feature-interaction",
            "image_url": make_ai_img_url(p, "high speed automated AI processing pipeline action", 303),
            "visual_data": {
                "featureName": f"{kw1} {kw2} Pipeline",
                "actionLabel": f"Run {kw1} Engine",
                "outputHeader": "Execution Successful • 99.8% Score",
                "confidenceScore": "99.8%"
            }
        },
        {
            "id": 4,
            "title": f"Scene 4: Multi-Device Deployment & Web Workspace",
            "duration": d4,
            "narration": f"Experience {p} seamlessly across Desktop, Mobile, and Cloud environments. Pixel-perfect responsiveness everywhere.",
            "visual_type": "multi-device",
            "image_url": make_ai_img_url(p, "responsive multi device workstation app presentation", 404),
            "visual_data": {
                "devices": ["Desktop Workstation", "Mobile iOS/Android App", "Tablet View"],
                "techStack": ["React", "Python FastAPI", "AI Video Engine"]
            }
        },
        {
            "id": 5,
            "title": f"Scene 5: {title} Launch Readiness",
            "duration": d5,
            "narration": f"{p} is production ready for live deployment. High performance, zero latency, and end-to-end reliability.",
            "visual_type": "product-launch",
            "image_url": make_ai_img_url(p, "successful product launch digital dashboard deployment", 505),
            "visual_data": {
                "title": title,
                "ctaText": "Launch Live Demo Workspace",
                "stats": [
                    {"label": "AI Performance", "value": "99.8%"},
                    {"label": "Uptime Rating", "value": "99.99%"},
                    {"label": "Status", "value": "Production Ready"}
                ]
            }
        }
    ]

    return {
        "success": True,
        "prompt": p,
        "title": title,
        "style": style,
        "aspect_ratio": data.aspect_ratio or "16:9",
        "resolution": data.resolution or "1080p",
        "narrator_voice": data.narrator_voice or "male-professional",
        "provider": data.provider or "local-canvas",
        "scenes": scenes,
        "total_duration": total_dur
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

