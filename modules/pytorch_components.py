import torch
import torch.nn as nn
from skorch import NeuralNetClassifier
import numpy as np

class BreastCancerMLP(nn.Module):
    def __init__(self, num_features=12, hidden_units=64, dropout_rate=0.3):
        super(BreastCancerMLP, self).__init__()
        self.network = nn.Sequential(
            nn.Linear(num_features, hidden_units),
            nn.BatchNorm1d(hidden_units),
            nn.ReLU(),
            nn.Dropout(dropout_rate),
            
            nn.Linear(hidden_units, hidden_units // 2),
            nn.BatchNorm1d(hidden_units // 2),
            nn.ReLU(),
            nn.Dropout(dropout_rate),
            
            nn.Linear(hidden_units // 2, 2) # 2 Output classes for skorch NeuralNetClassifier
        )

    def forward(self, x):
        # Handle cases where inputs might be passed as float64 (from Pandas/sklearn)
        if x.dtype != torch.float32:
            x = x.float()
        return self.network(x)

def get_skorch_model(num_features=12, max_epochs=100, lr=0.01):
    """
    Returns a configured skorch NeuralNetClassifier ready to be dropped into an sklearn Pipeline.
    """
    net = NeuralNetClassifier(
        BreastCancerMLP,
        module__num_features=num_features,
        max_epochs=max_epochs,
        lr=lr,
        optimizer=torch.optim.Adam,
        iterator_train__shuffle=True,
        train_split=None, # Cross-Validation is handled externally by GridSearchCV
        criterion=nn.CrossEntropyLoss,
        verbose=0,
        device='cuda' if torch.cuda.is_available() else 'cpu'
    )
    return net
