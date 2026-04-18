import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier
from skl2onnx import to_onnx
import warnings
import os

print("Loading data...")
df = pd.read_csv('data.csv')

# Prepare X
cols_map = {
    'concave points_worst': 'concave_points_worst',
    'concave points_mean': 'concave_points_mean'
}
df = df.rename(columns=cols_map)

features = [
    'concave_points_worst', 'concave_points_mean', 'radius_worst', 
    'perimeter_worst', 'area_worst', 'perimeter_se', 
    'texture_worst', 'radius_mean', 'texture_mean', 
    'concavity_worst', 'area_mean', 'concavity_mean'
]
X = df[features]

# Prepare Y
y = df['diagnosis'].map({'M': 1, 'B': 0})

print("Training Random Forest...")
rf_pipeline = Pipeline([
    ('scaler', StandardScaler()),
    ('model', RandomForestClassifier(n_estimators=100, random_state=42))
])
rf_pipeline.fit(X, y)

print("Training SVM...")
svm_pipeline = Pipeline([
    ('scaler', StandardScaler()),
    ('model', SVC(probability=True, random_state=42))
])
svm_pipeline.fit(X, y)

print("Exporting Random Forest to ONNX (without ZipMap)...")
try:
    with warnings.catch_warnings():
        warnings.simplefilter('ignore')
        # Setting zipmap=False for the model
        options = {id(rf_pipeline): {'zipmap': False}}
        onx_rf = to_onnx(rf_pipeline, X=X[:1].astype(float), options=options)
        with open('models/Random_Forest_model.onnx', 'wb') as f:
            f.write(onx_rf.SerializeToString())
    print("Random Forest -> Success.")
except Exception as e:
    print("RF Error:", e)

print("Exporting SVM to ONNX (without ZipMap)...")
try:
    with warnings.catch_warnings():
        warnings.simplefilter('ignore')
        options = {id(svm_pipeline): {'zipmap': False}}
        onx_svm = to_onnx(svm_pipeline, X=X[:1].astype(float), options=options)
        with open('models/SVM_model.onnx', 'wb') as f:
            f.write(onx_svm.SerializeToString())
    print("SVM -> Success.")
except Exception as e:
    print("SVM Error:", e)

print("Models Re-exported successfully.")
