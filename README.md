# Advanced Breast Cancer Prediction ML Pipeline & Web Application

This repository contains a professional end-to-end machine learning pipeline for breast cancer prediction, along with a production-ready web application for model inference.

## Project Architecture

- **Machine Learning Pipeline**: Comprehensive data preprocessing, exploratory data analysis (EDA), feature selection, and comparative model analysis using scikit-learn, XGBoost, and PyTorch.
- **Model Deployment**: Optimized models exported to ONNX format for cross-platform performance.
- **FastAPI Backend**: Robust asynchronous API serving model predictions with Pydantic validation and ONNX Runtime.
- **React Frontend**: Modern, responsive dashboard built with Vite, Tailwind CSS, and Framer Motion for data visualization and inference testing.

## Model Evaluation and Results

The project involved a rigorous comparison of various classification algorithms. Performance was evaluated primarily on the F1-score to account for the clinical importance of balancing precision and recall in medical diagnostics.

### Baseline Performance (Initial Training)

| Model | Accuracy | Malignant F1-Score |
|-------|----------|--------------------|
| Logistic Regression | 0.97 | 0.96 |
| Support Vector Machine (SVM) | 0.96 | 0.95 |
| Random Forest | 0.96 | 0.95 |
| PyTorch MLP | 0.96 | 0.94 |
| K-Nearest Neighbor | 0.96 | 0.95 |
| XGBoost | 0.95 | 0.93 |
| Decision Tree | 0.94 | 0.92 |

### Hyperparameter Tuning Results

Models underwent 5-fold cross-validation grid search to identify optimal configurations.

| Model | Optimal Parameters | Tuned CV F1-Score |
|-------|--------------------|-------------------|
| **Support Vector Machine** | **C: 1, Kernel: rbf, Gamma: scale** | **0.9675** |
| PyTorch MLP Framework | LR: 0.01, Max Epochs: 100 | 0.9667 |
| Random Forest | Max Depth: None, Estimators: 300 | 0.9645 |
| XGBoost | Learning Rate: 0.01, Max Depth: 3 | 0.9644 |
| Logistic Regression | C: 1, Penalty: l2, Solver: saga | 0.9561 |

### Final Selection

The **Support Vector Machine (SVM)** was selected as the champion model for deployment, achieving the highest cross-validation F1-score of **0.9675**. This model demonstrated superior generalization capabilities during the diagnostic validation phase.

## Technical Implementation Details

1.  **Data Preprocessing**: Handling class imbalance via SMOTE, standard scaling of numerical features, and variance inflation factor (VIF) analysis for feature reduction.
2.  **Model Serialization**: All champion estimators are serialized to `.onnx` files to ensure consistent inference across different hardware environments.
3.  **API Schema**: Strict typing with Pydantic ensures that the inference engine receives valid inputs for all 11 selected high-impact clinical features.

## Getting Started

### Backend Setup (FastAPI)

1. Navigate to `webapp/backend`.
2. Install dependencies: `pip install -r requirements.txt`.
3. Start the server: `uvicorn main:app --reload`.
   - API runs at: `http://127.0.0.1:8000`

### Frontend Setup (React)

1. Navigate to `webapp/frontend`.
2. Install packages: `npm install`.
3. Start development server: `npm run dev`.
   - UI accessible at: `http://localhost:5173`
