import os
import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, mean_absolute_error

def generate_synthetic_data(num_samples=1500):
    np.random.seed(42)
    
    domains = ['Fintech', 'Healthcare SaaS', 'Cybersecurity', 'E-Commerce', 'Developer Tools', 'AI / Machine Learning', 'SaaS Cloud Platform']
    difficulties = ['Easy', 'Intermediate', 'Hard', 'Expert']
    experiences = ['Junior', 'Intermediate', 'Senior']
    
    # Vocabulary helper lists to generate realistic mock texts
    vocab = {
        'Fintech': ['payment gateway', 'transaction ledger', 'double-entry ledger', 'crypto wallet', 'banking API', 'stripe checkout', 'fraud protection'],
        'Healthcare SaaS': ['patient EHR data', 'telehealth clinic', 'HIPAA encryption', 'wearable telemetry sync', 'biometric telemetry monitor', 'doctor scheduling'],
        'Cybersecurity': ['vulnerability scan pipeline', 'static analysis scanner', 'secure sandboxed runner', 'compliance audit logger', 'AST threat maps'],
        'E-Commerce': ['product catalog grid', 'stripe cart validation', 'inventory order manager', 'realtime stock tracker', 'discount coupon system'],
        'Developer Tools': ['git workspace webhook', 'metrics dashboard charts', 'docker sandbox compiler', 'api contract schema', 'CI/CD pipeline scheduler'],
        'AI / Machine Learning': ['LLM model completion', 'semantic RAG vector database', 'inference token counter', 'agent prompt playground', 'training pipeline tracker'],
        'SaaS Cloud Platform': ['auth tokens session', 'settings config card', 'notifications email hook', 'user subscriptions tracker', 'database migration backup']
    }
    
    records = []
    
    for i in range(num_samples):
        domain = np.random.choice(domains)
        difficulty = np.random.choice(difficulties)
        experience = np.random.choice(experiences)
        
        # Determine team size and budget based on difficulty and experience
        if difficulty == 'Easy':
            team_size = int(np.random.choice([1, 2]))
            budget = float(np.random.randint(1500, 6000))
        elif difficulty == 'Intermediate':
            team_size = int(np.random.choice([2, 3]))
            budget = float(np.random.randint(5000, 15000))
        elif difficulty == 'Hard':
            team_size = int(np.random.choice([3, 4, 5]))
            budget = float(np.random.randint(12000, 45000))
        else: # Expert
            team_size = int(np.random.choice([4, 5, 6, 8]))
            budget = float(np.random.randint(30000, 150000))
            
        # Select key terms for title & description based on domain
        key_terms = vocab[domain]
        title_terms = np.random.choice(key_terms, size=2, replace=False)
        desc_terms = np.random.choice(key_terms, size=3, replace=False)
        
        title = f"{title_terms[0].capitalize()} {title_terms[1]}"
        description = f"A scalable cloud-native platform focused on {desc_terms[0]}, enabling {desc_terms[1]} and optimizing {desc_terms[2]} and security."
        
        # Calculate domain-specific modifiers
        domain_complexity = {'AI / Machine Learning': 15, 'Cybersecurity': 12, 'Fintech': 10, 'Healthcare SaaS': 8, 'SaaS Cloud Platform': 5, 'Developer Tools': 2, 'E-Commerce': 0}[domain]
        domain_cost_mult = {'AI / Machine Learning': 1.6, 'Cybersecurity': 1.3, 'Fintech': 1.4, 'Healthcare SaaS': 1.25, 'SaaS Cloud Platform': 1.1, 'Developer Tools': 1.0, 'E-Commerce': 0.9}[domain]
        domain_timeline_mult = {'AI / Machine Learning': 1.25, 'Healthcare SaaS': 1.2, 'Cybersecurity': 1.15, 'Fintech': 1.1, 'SaaS Cloud Platform': 1.0, 'Developer Tools': 0.95, 'E-Commerce': 0.85}[domain]

        # 1. Success Probability (Range: 0.10 to 0.98)
        difficulty_weight = {'Easy': 0.85, 'Intermediate': 0.75, 'Hard': 0.62, 'Expert': 0.48}[difficulty]
        exp_weight = {'Junior': 0.45, 'Intermediate': 0.70, 'Senior': 0.92}[experience]
        budget_sufficiency = min(budget / (team_size * 8000), 1.2)
        team_adequacy = 1.0 if (difficulty in ['Easy', 'Intermediate'] or team_size >= 3) else 0.7
        
        success_prob = (difficulty_weight * 0.35) + (exp_weight * 0.35) + (budget_sufficiency * 0.15) + (team_adequacy * 0.15) + np.random.uniform(-0.06, 0.06)
        success_prob = min(max(success_prob, 0.10), 0.98)
        success_label = 1 if success_prob >= 0.65 else 0
        
        # 2. Complexity Score (10-100) - strongly varies by difficulty, domain, and text
        base_complexity = {'Easy': 24, 'Intermediate': 48, 'Hard': 72, 'Expert': 88}[difficulty]
        exp_comp_sub = {'Junior': 5, 'Intermediate': 0, 'Senior': -6}[experience]
        complexity_score = base_complexity + domain_complexity + exp_comp_sub + np.random.randint(-4, 5)
        complexity_score = min(max(complexity_score, 10), 100)
        
        # 3. Timeline weeks (2-48 weeks) - varies by domain, difficulty, budget, team size
        base_timeline = {'Easy': 4, 'Intermediate': 8, 'Hard': 15, 'Expert': 24}[difficulty]
        team_factor = 1.0 - (min(team_size, 6) * 0.06)
        timeline_weeks = int((base_timeline * domain_timeline_mult * team_factor) + np.random.randint(-1, 3))
        timeline_weeks = min(max(timeline_weeks, 2), 48)
        
        # 4. Monthly cloud cost (in USD) - varies by domain, budget, team size, difficulty
        difficulty_cost_base = {'Easy': 30, 'Intermediate': 120, 'Hard': 350, 'Expert': 850}[difficulty]
        base_cost = (team_size * 150) + (budget * 0.014 * domain_cost_mult) + difficulty_cost_base
        monthly_cost = round(base_cost + np.random.uniform(-40, 60), 2)
        monthly_cost = max(monthly_cost, 25.0)
        
        # 5. Resume Match Percentage (20-100)
        base_resume = {'Junior': 58, 'Intermediate': 76, 'Senior': 92}[experience]
        resume_match = base_resume + (10 if 'AI' in domain or 'Cyber' in domain else 0) + np.random.randint(-8, 8)
        resume_match = min(max(resume_match, 20), 100)
        
        records.append({
            'title': title,
            'description': description,
            'domain': domain,
            'difficulty': difficulty,
            'experience': experience,
            'budget': budget,
            'team_size': team_size,
            'success_label': success_label,
            'complexity_score': complexity_score,
            'timeline_weeks': timeline_weeks,
            'monthly_cost': monthly_cost,
            'resume_match': resume_match
        })
        
    return pd.DataFrame(records)

def train_and_export():
    print("Generating synthetic project metrics dataset...")
    df = generate_synthetic_data(12000)
    
    # 1. Text Vectorization Setup
    combined_text = df['title'] + " " + df['description']
    vectorizer = TfidfVectorizer(max_features=100)
    vectorizer.fit(combined_text)
    
    # TF-IDF Feature matrix
    X_text = vectorizer.transform(combined_text).toarray()
    
    # 2. Categorical Dummy Variable Layout Setup
    df_categorical = df[['domain', 'difficulty', 'experience']]
    df_dummies = pd.get_dummies(df_categorical)
    meta_columns = list(df_dummies.columns)
    X_meta = df_dummies.values
    
    # 3. Numeric Preprocessing
    X_numeric = df[['budget', 'team_size']].values
    
    # Combine feature matrices
    X = np.hstack([X_text, X_meta, X_numeric])
    
    # Targets mapping
    y_success = df['success_label'].values
    y_complexity = df['complexity_score'].values
    y_timeline = df['timeline_weeks'].values
    y_cost = df['monthly_cost'].values
    y_resume = df['resume_match'].values
    
    # Create bin directory
    bin_dir = os.path.join(os.path.dirname(__file__), "models", "bin")
    os.makedirs(bin_dir, exist_ok=True)
    
    # Train Success Predictor (Random Forest Classifier)
    print("Training Success Predictor classifier...")
    X_train, X_test, y_train, y_test = train_test_split(X, y_success, test_size=0.2, random_state=42)
    success_model = RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42)
    success_model.fit(X_train, y_train)
    success_acc = accuracy_score(y_test, success_model.predict(X_test))
    print(f"   Accuracy: {success_acc * 100:.2f}%")
    
    # Train Complexity Estimator (Regressor)
    print("Training Complexity Estimator regressor...")
    X_train, X_test, y_train, y_test = train_test_split(X, y_complexity, test_size=0.2, random_state=42)
    complexity_model = RandomForestRegressor(n_estimators=80, max_depth=10, random_state=42)
    complexity_model.fit(X_train, y_train)
    complexity_mae = mean_absolute_error(y_test, complexity_model.predict(X_test))
    print(f"   Mean Absolute Error: {complexity_mae:.4f}")
    
    # Train Timeline Estimator (Regressor)
    print("Training Timeline Estimator regressor...")
    X_train, X_test, y_train, y_test = train_test_split(X, y_timeline, test_size=0.2, random_state=42)
    timeline_model = RandomForestRegressor(n_estimators=80, max_depth=10, random_state=42)
    timeline_model.fit(X_train, y_train)
    timeline_mae = mean_absolute_error(y_test, timeline_model.predict(X_test))
    print(f"   Mean Absolute Error: {timeline_mae:.4f} weeks")
    
    # Train Cost Estimator (Regressor)
    print("Training Cost Estimator regressor...")
    X_train, X_test, y_train, y_test = train_test_split(X, y_cost, test_size=0.2, random_state=42)
    cost_model = RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42)
    cost_model.fit(X_train, y_train)
    cost_mae = mean_absolute_error(y_test, cost_model.predict(X_test))
    print(f"   Mean Absolute Error: ${cost_mae:.2f}")
    
    # Train Resume Evaluator (Regressor)
    print("Training Resume Evaluator regressor...")
    X_train, X_test, y_train, y_test = train_test_split(X, y_resume, test_size=0.2, random_state=42)
    resume_model = RandomForestRegressor(n_estimators=80, max_depth=8, random_state=42)
    resume_model.fit(X_train, y_train)
    resume_mae = mean_absolute_error(y_test, resume_model.predict(X_test))
    print(f"   Mean Absolute Error: {resume_mae:.4f}% match")
    
    # Export all joblib binaries
    print(f"Saving model binaries to {bin_dir}...")
    joblib.dump(vectorizer, os.path.join(bin_dir, "tfidf_vectorizer.joblib"))
    joblib.dump(success_model, os.path.join(bin_dir, "success_predictor.joblib"))
    joblib.dump(complexity_model, os.path.join(bin_dir, "complexity_estimator.joblib"))
    joblib.dump(timeline_model, os.path.join(bin_dir, "timeline_estimator.joblib"))
    joblib.dump(cost_model, os.path.join(bin_dir, "cost_estimator.joblib"))
    joblib.dump(resume_model, os.path.join(bin_dir, "resume_evaluator.joblib"))
    joblib.dump(meta_columns, os.path.join(bin_dir, "features_meta_columns.joblib"))
    
    print("Model training and export complete! Ready for ML inference.")

if __name__ == "__main__":
    train_and_export()
