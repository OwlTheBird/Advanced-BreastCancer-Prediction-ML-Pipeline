"""
Centralised Model Manager — loads ONNX artefacts once at startup and
exposes deterministic inference helpers that return XAI-friendly payloads.
"""
import os
import onnxruntime as ort
import numpy as np
from typing import Dict, Any


class ModelManager:
    """Singleton-style manager for ONNX inference sessions."""

    # The 12 features used by the pipeline, in the exact order the models expect.
    FEATURE_ORDER = [
        "concave_points_worst", "concave_points_mean", "radius_worst",
        "perimeter_worst", "area_worst", "perimeter_se",
        "texture_worst", "radius_mean", "texture_mean",
        "concavity_worst", "area_mean", "concavity_mean",
    ]

    LABEL_MAP = {0: "Benign", 1: "Malignant"}

    def __init__(self) -> None:
        self.classification_sessions: Dict[str, ort.InferenceSession] = {}
        self.clustering_session: ort.InferenceSession | None = None
        self._models_loaded = False
        self.default_model_name = ""

    # -- Lifecycle -------------------------------------------------------
    def load_models(self) -> None:
        """Load ONNX models into memory from the project-level models/ dir."""
        # Try multiple potential base directories for robustness in deployment
        potential_dirs = [
            os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))),
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))),  # webapp/backend
            os.getcwd()
        ]
        
        models_dir = None
        for pd in potential_dirs:
            candidate_dir = os.path.join(pd, "models")
            if os.path.exists(candidate_dir) and os.path.isdir(candidate_dir):
                models_dir = candidate_dir
                break
                
        if not models_dir:
            print("[ERROR] Could not find 'models' directory in any expected location.")
            return

        clf_candidates = [
            "PyTorch_MLP_model.onnx",
            "PyTorch_MLP_Framework_model.onnx",
            "Logistic_Regression_model.onnx",
            "Random_Forest_model.onnx",
            "SVM_model.onnx",
        ]

        # Load all available classification models
        for candidate in clf_candidates:
            clf_path = os.path.join(models_dir, candidate)
            try:
                if os.path.exists(clf_path):
                    so = ort.SessionOptions()
                    so.log_severity_level = 3  # suppress verbose logs
                    session = ort.InferenceSession(clf_path, so)
                    self.classification_sessions[candidate] = session
                    if not self.default_model_name:
                        self.default_model_name = candidate
                    print(f"[OK] Classification model loaded -> {candidate}")
            except Exception as e:
                print(f"[WARN] Could not load {candidate}: {e}")

        if not self.classification_sessions:
            print("[WARN] No classification models could be loaded.")

        # Clustering / secondary model
        cluster_candidates = [
            "SVM_model.onnx",
            "PyTorch_MLP_Framework_model.onnx",
            "PyTorch_MLP_model.onnx"
        ]

        for candidate in cluster_candidates:
            cluster_path = os.path.join(models_dir, candidate)
            try:
                if os.path.exists(cluster_path):
                    so = ort.SessionOptions()
                    so.log_severity_level = 3
                    self.clustering_session = ort.InferenceSession(cluster_path, so)
                    print(f"[OK] Clustering model loaded -> {candidate}")
                    break
            except Exception as e:
                print(f"[ERROR] Error loading clustering model {candidate}: {e}")

        self._models_loaded = True

    def offload_models(self) -> None:
        self.classification_sessions.clear()
        self.clustering_session = None
        self._models_loaded = False

    def status(self) -> Dict[str, Any]:
        """Return a lightweight status dict consumed by /api/health."""
        return {
            "models_loaded": self._models_loaded,
            "classification_ready": len(self.classification_sessions) > 0,
            "clustering_ready": self.clustering_session is not None,
            "available_classification_models": list(self.classification_sessions.keys()),
        }

    # -- Helpers ---------------------------------------------------------
    def _prepare_input(self, data: dict) -> np.ndarray:
        values = [data.get(feat, 0.0) for feat in self.FEATURE_ORDER]
        return np.array([values], dtype=np.float32)

    @staticmethod
    def _softmax(x: np.ndarray) -> np.ndarray:
        e_x = np.exp(x - np.max(x))
        return e_x / e_x.sum()

    # -- Inference -------------------------------------------------------
    def predict_classification(self, data: dict, model_name: str = None) -> dict:
        if not self.classification_sessions:
            raise ValueError("Classification models are not loaded.")

        if not model_name or model_name not in self.classification_sessions:
            model_name = self.default_model_name

        session = self.classification_sessions[model_name]
        inputs = session.get_inputs()
        # Build the input feed based on what the model expects
        input_feed = {}
        for inp in inputs:
            # Detect expected numpy dtype from ONNX type string
            if "double" in inp.type or "float64" in inp.type:
                dtype = np.float64
            else:
                dtype = np.float32

            if len(inputs) == 1:
                # Model expects a single multi-feature tensor [1, 12]
                input_feed[inp.name] = self._prepare_input(data).astype(dtype)
            else:
                # Model expects multiple individual feature inputs [1, 1]
                val = data.get(inp.name, 0.0)
                input_feed[inp.name] = np.array([[val]], dtype=dtype)

        outputs = session.run(None, input_feed)

        # Try to parse based on PyTorch (logits) or Scikit-Learn (labels + probs)
        if len(outputs) == 1 and isinstance(outputs[0][0], np.ndarray) and len(outputs[0][0]) > 1:
            # PyTorch: logits -> softmax
            raw = outputs[0][0]
            probs = self._softmax(raw)
            prediction = int(np.argmax(probs))
            prob_benign = float(probs[0])
            prob_malignant = float(probs[1])
        else:
            # ONNX sklearn models: outputs[0] = labels, outputs[1] = probabilities
            prediction = int(outputs[0][0])
            
            # Try to extract per-class probabilities
            if len(outputs) > 1:
                prob_map = outputs[1]
                if isinstance(prob_map, list) and len(prob_map) > 0 and isinstance(prob_map[0], dict):
                    # skl2onnx ZipMap output: list of dicts [{0: p0, 1: p1}]
                    prob_benign = float(prob_map[0].get(0, 0.0))
                    prob_malignant = float(prob_map[0].get(1, 0.0))
                elif isinstance(prob_map, np.ndarray) and prob_map.ndim == 2:
                    probs = prob_map[0]
                    prob_benign = float(probs[0])
                    prob_malignant = float(probs[1]) if len(probs) > 1 else 1.0 - prob_benign
                else:
                    prob_benign = 1.0 if prediction == 0 else 0.0
                    prob_malignant = 1.0 - prob_benign
            else:
                prob_benign = 1.0 if prediction == 0 else 0.0
                prob_malignant = 1.0 - prob_benign

        label = self.LABEL_MAP.get(prediction, "Unknown")
        confidence = max(prob_benign, prob_malignant)

        return {
            "prediction": prediction,
            "label": label,
            "confidence": round(confidence, 4),
            "probabilities": {
                "benign": round(prob_benign, 4),
                "malignant": round(prob_malignant, 4),
            },
        }

    def predict_clustering(self, data: dict) -> dict:
        if not self.clustering_session:
            raise ValueError("Clustering model is not loaded.")

        inputs = self.clustering_session.get_inputs()
        # Build the input feed based on what the model expects
        input_feed = {}
        for inp in inputs:
            # Detect expected numpy dtype from ONNX type string
            if "double" in inp.type or "float64" in inp.type:
                dtype = np.float64
            else:
                dtype = np.float32

            if len(inputs) == 1:
                # Model expects a single multi-feature tensor [1, 12]
                input_feed[inp.name] = self._prepare_input(data).astype(dtype)
            else:
                # Model expects multiple individual feature inputs [1, 1]
                val = data.get(inp.name, 0.0)
                input_feed[inp.name] = np.array([[val]], dtype=dtype)

        outputs = self.clustering_session.run(None, input_feed)

        # Try to parse based on PyTorch (logits) or Scikit-Learn (labels)
        if len(outputs) == 1 and isinstance(outputs[0][0], np.ndarray) and len(outputs[0][0]) > 1:
            raw = outputs[0][0]
            probs = self._softmax(raw)
            prediction = int(np.argmax(probs))
        else:
            prediction = int(outputs[0][0])

        label = self.LABEL_MAP.get(prediction, "Unknown")

        cluster_descriptions = {
            0: "Cluster 0 -- Samples in this group share benign-like feature patterns: smaller size metrics, lower concavity scores, and smoother textures.",
            1: "Cluster 1 -- Samples in this group exhibit malignant-like characteristics: larger radii, higher concavity, and irregular textures.",
        }

        return {
            "cluster": prediction,
            "label": label,
            "message": cluster_descriptions.get(prediction, f"Assigned to cluster {prediction}."),
        }


# Module-level singleton
model_manager = ModelManager()
