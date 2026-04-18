import React, { useState } from 'react';
import ConfidenceGauge from './ConfidenceGauge';
import OwlLoader from './OwlLoader';

/**
 * Probability progress bar for a single class.
 */
function ProbabilityBar({ label, value, color, colorDim }) {
  const pct = Math.round(value * 100);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '12px', fontWeight: 500, color: '#94a3b8' }}>{label}</span>
        <span style={{ fontSize: '13px', fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>
          {pct}%
        </span>
      </div>
      <div className="prob-bar-track">
        <div
          className="prob-bar-fill"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${colorDim}, ${color})`,
          }}
        />
      </div>
    </div>
  );
}

/**
 * Spinning loader shown during inference.
 */
function InferenceSpinner() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        padding: '48px 0',
      }}
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#818cf8"
        strokeWidth="2"
        strokeLinecap="round"
        style={{ animation: 'spin-slow 1.2s linear infinite' }}
      >
        <circle cx="12" cy="12" r="10" strokeDasharray="40" strokeDashoffset="12" />
      </svg>
      <p style={{ margin: 0, fontSize: '13px', color: '#64748b', fontWeight: 500 }}>
        Running inference…
      </p>
    </div>
  );
}

/**
 * OutputPanel — shows placeholder, loading spinner, or rich result with XAI.
 */
export default function OutputPanel({ result, loading, error, activeTab }) {
  const [showRaw, setShowRaw] = useState(false);

  /* ── Error state ────────────────────────────────── */
  if (error) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '28px', height: '100%' }}>
        <div
          id="error-panel"
          style={{
            padding: '24px',
            borderRadius: '14px',
            background: 'rgba(248, 113, 113, 0.06)',
            border: '1px solid rgba(248, 113, 113, 0.15)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '28px', marginBottom: '12px' }}>⚠️</div>
          <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 700, color: '#f87171' }}>
            Inference Error
          </h3>
          <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: 1.6 }}>{error}</p>
        </div>
      </div>
    );
  }

  /* ── Loading state ──────────────────────────────── */
  if (loading) {
    return (
      <div className="glass-card" style={{ padding: '28px', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <InferenceSpinner />
      </div>
    );
  }

  /* ── Empty / idle state ─────────────────────────── */
  if (!result) {
    return (
      <div
        className="glass-card"
        style={{
          padding: '28px',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <OwlLoader />
      </div>
    );
  }

  /* ── Classification result ─────────────────────── */
  if (activeTab === 'classification') {
    const { prediction, label, confidence, probabilities } = result;
    const isMalignant = prediction === 1;

    return (
      <div className="glass-card animate-fade-in-up" style={{ padding: '28px', height: '100%' }}>
        {/* Section title */}
        <p
          style={{
            margin: '0 0 24px',
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            color: '#64748b',
            textAlign: 'center',
          }}
        >
          Classification Result
        </p>

        {/* Result badge */}
        <div id="prediction-badge" style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div
            style={{
              display: 'inline-block',
              padding: '10px 32px',
              borderRadius: '14px',
              background: isMalignant
                ? 'rgba(248, 113, 113, 0.1)'
                : 'rgba(52, 211, 153, 0.1)',
              border: `1px solid ${isMalignant ? 'rgba(248,113,113,0.25)' : 'rgba(52,211,153,0.25)'}`,
            }}
          >
            <span
              style={{
                fontSize: '28px',
                fontWeight: 800,
                color: isMalignant ? '#f87171' : '#34d399',
                letterSpacing: '-0.02em',
              }}
            >
              {label}
            </span>
          </div>
          <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#64748b' }}>
            {isMalignant
              ? 'Elevated risk indicators detected'
              : 'Feature profile consistent with benign tissue'}
          </p>
        </div>

        {/* Confidence gauge */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '28px' }}>
          <ConfidenceGauge value={confidence} label={label} size={160} />
        </div>

        {/* Probability breakdown */}
        <div
          id="probability-breakdown"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            padding: '20px',
            background: 'rgba(15, 23, 42, 0.4)',
            borderRadius: '14px',
            border: '1px solid rgba(30, 41, 59, 0.5)',
            marginBottom: '20px',
          }}
        >
          <p
            style={{
              margin: '0 0 4px',
              fontSize: '11px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: '#64748b',
            }}
          >
            Probability Distribution
          </p>
          <ProbabilityBar
            label="Benign (B)"
            value={probabilities?.benign ?? 0}
            color="#34d399"
            colorDim="#059669"
          />
          <ProbabilityBar
            label="Malignant (M)"
            value={probabilities?.malignant ?? 0}
            color="#f87171"
            colorDim="#dc2626"
          />
        </div>

        {/* Raw JSON toggle */}
        <div>
          <button
            className="btn-ghost"
            onClick={() => setShowRaw(!showRaw)}
            id="btn-toggle-raw"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {showRaw ? '▲ Hide' : '▼ Show'} Raw Response
          </button>
          {showRaw && (
            <pre
              style={{
                marginTop: '12px',
                padding: '16px',
                background: 'rgba(15, 23, 42, 0.5)',
                borderRadius: '10px',
                fontSize: '11px',
                fontFamily: "'JetBrains Mono', monospace",
                color: '#94a3b8',
                overflow: 'auto',
                maxHeight: '160px',
                border: '1px solid rgba(30, 41, 59, 0.5)',
              }}
            >
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      </div>
    );
  }

  /* ── Clustering result ─────────────────────────── */
  const { cluster, label: clusterLabel, message } = result;
  return (
    <div className="glass-card animate-fade-in-up" style={{ padding: '28px', height: '100%' }}>
      <p
        style={{
          margin: '0 0 24px',
          fontSize: '11px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          color: '#64748b',
          textAlign: 'center',
        }}
      >
        Clustering Result
      </p>

      {/* Cluster visual */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            background: 'rgba(129, 140, 248, 0.08)',
            border: '2px solid rgba(129, 140, 248, 0.25)',
            marginBottom: '16px',
          }}
        >
          <span
            style={{
              fontSize: '48px',
              fontWeight: 800,
              color: '#818cf8',
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {cluster}
          </span>
        </div>
        <div
          style={{
            display: 'inline-block',
            padding: '8px 24px',
            borderRadius: '12px',
            background: cluster === 1
              ? 'rgba(248, 113, 113, 0.1)'
              : 'rgba(52, 211, 153, 0.1)',
            border: `1px solid ${cluster === 1 ? 'rgba(248,113,113,0.2)' : 'rgba(52,211,153,0.2)'}`,
          }}
        >
          <span style={{
            fontSize: '18px',
            fontWeight: 700,
            color: cluster === 1 ? '#f87171' : '#34d399',
          }}>
            {clusterLabel || `Cluster ${cluster}`}
          </span>
        </div>
      </div>

      {/* Cluster description */}
      <div
        style={{
          padding: '20px',
          background: 'rgba(15, 23, 42, 0.4)',
          borderRadius: '14px',
          border: '1px solid rgba(30, 41, 59, 0.5)',
          marginBottom: '20px',
        }}
      >
        <p
          style={{
            margin: '0 0 8px',
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: '#64748b',
          }}
        >
          Cluster Interpretation
        </p>
        <p
          style={{
            margin: 0,
            fontSize: '13px',
            color: '#94a3b8',
            lineHeight: 1.7,
          }}
        >
          {message}
        </p>
      </div>

      {/* Raw JSON */}
      <div>
        <button
          className="btn-ghost"
          onClick={() => setShowRaw(!showRaw)}
          id="btn-toggle-raw-cluster"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          {showRaw ? '▲ Hide' : '▼ Show'} Raw Response
        </button>
        {showRaw && (
          <pre
            style={{
              marginTop: '12px',
              padding: '16px',
              background: 'rgba(15, 23, 42, 0.5)',
              borderRadius: '10px',
              fontSize: '11px',
              fontFamily: "'JetBrains Mono', monospace",
              color: '#94a3b8',
              overflow: 'auto',
              maxHeight: '160px',
              border: '1px solid rgba(30, 41, 59, 0.5)',
            }}
          >
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
