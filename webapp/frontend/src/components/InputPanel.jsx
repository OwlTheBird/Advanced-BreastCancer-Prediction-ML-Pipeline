import React from 'react';

/**
 * Feature definitions grouped by category.
 * Each group has a label, icon, and list of features with metadata.
 */
const FEATURE_GROUPS = [
  {
    id: 'size',
    label: 'Size Metrics',
    icon: '📐',
    features: [
      { key: 'radius_mean',     label: 'Radius Mean',     min: 0, max: 40,   step: 0.01, default: 14.13 },
      { key: 'radius_worst',    label: 'Radius Worst',    min: 0, max: 50,   step: 0.01, default: 16.27 },
      { key: 'area_mean',       label: 'Area Mean',       min: 0, max: 4000, step: 1,    default: 654.89 },
      { key: 'area_worst',      label: 'Area Worst',      min: 0, max: 6000, step: 1,    default: 880.58 },
      { key: 'perimeter_worst', label: 'Perimeter Worst', min: 0, max: 350,  step: 0.1,  default: 107.26 },
      { key: 'perimeter_se',    label: 'Perimeter SE',    min: 0, max: 30,   step: 0.01, default: 2.87 },
    ],
  },
  {
    id: 'texture',
    label: 'Texture Metrics',
    icon: '🔬',
    features: [
      { key: 'texture_mean',  label: 'Texture Mean',  min: 0, max: 60, step: 0.01, default: 19.29 },
      { key: 'texture_worst', label: 'Texture Worst', min: 0, max: 65, step: 0.01, default: 25.68 },
    ],
  },
  {
    id: 'concavity',
    label: 'Concavity Metrics',
    icon: '🌀',
    features: [
      { key: 'concavity_mean',        label: 'Concavity Mean',        min: 0, max: 1.0, step: 0.001, default: 0.089 },
      { key: 'concavity_worst',       label: 'Concavity Worst',       min: 0, max: 2.0, step: 0.001, default: 0.272 },
      { key: 'concave_points_mean',   label: 'Concave Pts Mean',      min: 0, max: 0.5, step: 0.0001, default: 0.049 },
      { key: 'concave_points_worst',  label: 'Concave Pts Worst',     min: 0, max: 0.5, step: 0.0001, default: 0.115 },
    ],
  },
];

/**
 * Build a default form-data object from the feature definitions.
 */
export function getDefaultFormData() {
  const data = {};
  FEATURE_GROUPS.forEach((g) =>
    g.features.forEach((f) => {
      data[f.key] = f.default;
    }),
  );
  return data;
}

/**
 * Build a randomised form-data object within valid ranges.
 */
export function getRandomFormData() {
  const data = {};
  FEATURE_GROUPS.forEach((g) =>
    g.features.forEach((f) => {
      const range = f.max - f.min;
      const raw = f.min + Math.random() * range;
      // Round to step precision
      const decimals = (f.step.toString().split('.')[1] || '').length;
      data[f.key] = parseFloat(raw.toFixed(decimals));
    }),
  );
  return data;
}

/**
 * InputPanel — grouped form with sliders + number inputs.
 */
export default function InputPanel({
  formData,
  onChange,
  onSubmit,
  onRandomize,
  loading,
  activeTab,
  onTabChange,
  availableModels = [],
  selectedModel = '',
  onModelChange,
}) {
  const handleSlider = (key, value) => {
    onChange({ ...formData, [key]: parseFloat(value) });
  };

  const handleInput = (key, value) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      onChange({ ...formData, [key]: num });
    }
  };

  return (
    <div className="glass-card" style={{ padding: '28px' }}>
      {/* Tabs */}
      <div
        id="mode-tabs"
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          padding: '4px',
          background: 'rgba(15, 23, 42, 0.5)',
          borderRadius: '14px',
        }}
      >
        <button
          className={`tab-button ${activeTab === 'classification' ? 'active' : ''}`}
          onClick={() => onTabChange('classification')}
          style={{ flex: 1 }}
          id="tab-classification"
        >
          🧬 Classification
        </button>
        <button
          className={`tab-button ${activeTab === 'clustering' ? 'active' : ''}`}
          onClick={() => onTabChange('clustering')}
          style={{ flex: 1 }}
          id="tab-clustering"
        >
          🔮 Clustering
        </button>
      </div>

      {/* Header row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: '16px',
            fontWeight: 700,
            color: '#f1f5f9',
          }}
        >
          Input Features
        </h2>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {activeTab === 'classification' && availableModels.length > 0 && (
            <select
              value={selectedModel}
              onChange={(e) => onModelChange?.(e.target.value)}
              style={{
                background: 'rgba(15, 23, 42, 0.5)',
                color: '#f1f5f9',
                border: '1px solid rgba(51, 65, 85, 0.5)',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {availableModels.map((m) => (
                <option key={m} value={m}>{m.replace('_model.onnx', '').replace(/_/g, ' ')}</option>
              ))}
            </select>
          )}

          <button className="btn-ghost" onClick={onRandomize} id="btn-randomize">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
            </svg>
            Randomize
          </button>
        </div>
      </div>

      {/* Feature Groups */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {FEATURE_GROUPS.map((group) => (
            <div key={group.id} className="feature-group animate-fade-in-up">
              <div className="feature-group-title">
                <span>{group.icon}</span>
                <span>{group.label}</span>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '14px',
                }}
              >
                {group.features.map((feat) => (
                  <div key={feat.key}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '10px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: '#64748b',
                        marginBottom: '6px',
                      }}
                    >
                      {feat.label}
                    </label>
                    <input
                      type="range"
                      min={feat.min}
                      max={feat.max}
                      step={feat.step}
                      value={formData[feat.key] ?? feat.default}
                      onChange={(e) => handleSlider(feat.key, e.target.value)}
                      style={{ marginBottom: '6px' }}
                    />
                    <input
                      type="number"
                      className="input-field"
                      step={feat.step}
                      min={feat.min}
                      max={feat.max}
                      value={formData[feat.key] ?? feat.default}
                      onChange={(e) => handleInput(feat.key, e.target.value)}
                      id={`input-${feat.key}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
          id="btn-run-analysis"
          style={{ width: '100%', marginTop: '24px' }}
        >
          {loading ? (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: 'spin-slow 1s linear infinite' }}>
                <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="10" strokeLinecap="round" />
              </svg>
              Processing…
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
              Run Analysis
            </>
          )}
        </button>
      </form>
    </div>
  );
}
