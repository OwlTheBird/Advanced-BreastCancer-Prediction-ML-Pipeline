import React from 'react';

/**
 * SVG circular confidence gauge.
 *
 * @param {number}  value   – 0‑1 confidence.
 * @param {string}  label   – "Benign" | "Malignant".
 * @param {number}  size    – diameter in px (default 180).
 */
export default function ConfidenceGauge({ value = 0, label = '', size = 180 }) {
  const pct = Math.round(value * 100);
  const radius = 45;
  const circumference = 2 * Math.PI * radius; // ≈ 282.74
  const offset = circumference - value * circumference;

  const isMalignant = label.toLowerCase() === 'malignant';
  const strokeColor = isMalignant ? '#f87171' : '#34d399';
  const glowColor = isMalignant ? 'rgba(248,113,113,0.25)' : 'rgba(52,211,153,0.25)';

  return (
    <div
      id="confidence-gauge"
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={{ transform: 'rotate(-90deg)' }}
      >
        {/* Background track */}
        <circle
          cx="50" cy="50" r={radius}
          className="gauge-track"
        />
        {/* Glow effect */}
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={glowColor}
          strokeWidth="14"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
            filter: `blur(6px)`,
          }}
        />
        {/* Filled arc */}
        <circle
          cx="50" cy="50" r={radius}
          className="gauge-fill"
          stroke={strokeColor}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </svg>

      {/* Centre label */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span
          style={{
            fontSize: size * 0.22,
            fontWeight: 800,
            color: strokeColor,
            lineHeight: 1,
            fontFamily: "'Inter', sans-serif",
          }}
        >
          {pct}%
        </span>
        <span
          style={{
            fontSize: size * 0.07,
            color: '#64748b',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            marginTop: 4,
          }}
        >
          Confidence
        </span>
      </div>
    </div>
  );
}
