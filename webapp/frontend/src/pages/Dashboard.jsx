import React, { useState, useCallback } from 'react';
import InputPanel, { getDefaultFormData, getRandomFormData } from '../components/InputPanel';
import OutputPanel from '../components/OutputPanel';
import { predictClassification, predictClustering, healthCheck } from '../services/api';

/**
 * Dashboard — main page composing InputPanel + OutputPanel in a responsive 2-column grid.
 */
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('classification');
  const [formData, setFormData] = useState(getDefaultFormData);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [availableModels, setAvailableModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');

  React.useEffect(() => {
    healthCheck()
      .then(res => {
        const models = res.data.models?.available_classification_models || [];
        setAvailableModels(models);
        if (models.length > 0) setSelectedModel(models[0]);
      })
      .catch(err => console.warn("Could not fetch models", err));
  }, []);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    setResult(null);
    setError(null);
  }, []);

  const handleRandomize = useCallback(() => {
    setFormData(getRandomFormData());
    setResult(null);
    setError(null);
  }, []);

  const handleSubmit = useCallback(async () => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const apiFn = activeTab === 'classification' ? predictClassification : predictClustering;
      const payload = { ...formData };
      if (activeTab === 'classification' && selectedModel) {
        payload.model_name = selectedModel;
      }
      const res = await apiFn(payload);
      setResult(res.data);
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        'An unexpected error occurred during inference.';
      setError(detail);
    } finally {
      setLoading(false);
    }
  }, [activeTab, formData]);

  return (
    <main
      style={{
        flex: 1,
        maxWidth: '1440px',
        width: '100%',
        margin: '0 auto',
        padding: '32px',
      }}
    >
      {/* Page title area */}
      <div style={{ marginBottom: '32px' }}>
        <h2
          style={{
            margin: 0,
            fontSize: '24px',
            fontWeight: 800,
            color: '#f1f5f9',
            letterSpacing: '-0.02em',
          }}
        >
          Inference Dashboard
        </h2>
        <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#64748b' }}>
          Configure input features and run predictions using the loaded ONNX models.
        </p>
      </div>

      {/* 2-column grid */}
      <div
        className="dashboard-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '28px',
          alignItems: 'start',
        }}
      >
        <InputPanel
          formData={formData}
          onChange={setFormData}
          onSubmit={handleSubmit}
          onRandomize={handleRandomize}
          loading={loading}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          availableModels={availableModels}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
        />

        <OutputPanel
          result={result}
          loading={loading}
          error={error}
          activeTab={activeTab}
        />
      </div>

      {/* Footer note */}
      <footer
        style={{
          marginTop: '48px',
          paddingTop: '24px',
          borderTop: '1px solid rgba(51, 65, 85, 0.2)',
          textAlign: 'center',
        }}
      >
        <p style={{ margin: 0, fontSize: '11px', color: '#475569' }}>
          NocturnAI — Breast Cancer Prediction Engine · Models trained on the Wisconsin Diagnostic Dataset
        </p>
        <p style={{ margin: '4px 0 0', fontSize: '10px', color: '#334155' }}>
          Predictions are for research purposes only. Not a substitute for clinical diagnosis.
        </p>
      </footer>
    </main>
  );
}
