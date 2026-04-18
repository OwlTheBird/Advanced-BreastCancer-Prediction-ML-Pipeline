import React, { useState, useEffect } from 'react';
import { healthCheck } from '../services/api';

/**
 * Geometric owl SVG used as the brand mark.
 */
const OwlLogo = () => (
  <svg width="36" height="36" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Head outline */}
    <path
      d="M32 6C18 6 10 16 10 28C10 40 18 52 32 58C46 52 54 40 54 28C54 16 46 6 32 6Z"
      fill="rgba(129,140,248,0.06)"
      stroke="#818cf8"
      strokeWidth="1.5"
    />
    {/* Ear tufts */}
    <path d="M14 14L20 22" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M50 14L44 22" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round" />
    {/* Left eye ring */}
    <circle cx="24" cy="28" r="8" fill="rgba(30,41,59,0.8)" stroke="#818cf8" strokeWidth="1.2" />
    {/* Right eye ring */}
    <circle cx="40" cy="28" r="8" fill="rgba(30,41,59,0.8)" stroke="#818cf8" strokeWidth="1.2" />
    {/* Left pupil */}
    <circle cx="24" cy="28" r="3.5" fill="#818cf8" />
    <circle cx="25" cy="27" r="1.2" fill="#c7d2fe" />
    {/* Right pupil */}
    <circle cx="40" cy="28" r="3.5" fill="#818cf8" />
    <circle cx="41" cy="27" r="1.2" fill="#c7d2fe" />
    {/* Beak */}
    <path d="M29 36L32 40L35 36" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    {/* Chest pattern */}
    <path d="M26 44C28 46 36 46 38 44" stroke="rgba(129,140,248,0.3)" strokeWidth="1" strokeLinecap="round" />
    <path d="M24 48C28 50 36 50 40 48" stroke="rgba(129,140,248,0.2)" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export default function Header() {
  const [apiStatus, setApiStatus] = useState('loading'); // 'online' | 'offline' | 'loading'

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await healthCheck();
        if (res.data?.status === 'healthy') {
          setApiStatus('online');
        } else {
          setApiStatus('offline');
        }
      } catch {
        setApiStatus('offline');
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const statusLabels = {
    online: 'API Connected',
    offline: 'API Offline',
    loading: 'Connecting…',
  };

  return (
    <header
      id="app-header"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        background: 'rgba(10, 14, 26, 0.75)',
        borderBottom: '1px solid rgba(51, 65, 85, 0.3)',
      }}
    >
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '14px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <OwlLogo />
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: '20px',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #818cf8, #c084fc)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              NocturnAI
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: '11px',
                color: '#64748b',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                fontWeight: 500,
              }}
            >
              Cancer Prediction Engine
            </p>
          </div>
        </div>

        {/* Status Indicator */}
        <div
          id="api-status-indicator"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 16px',
            borderRadius: '12px',
            background: 'rgba(17, 24, 39, 0.6)',
            border: '1px solid rgba(51, 65, 85, 0.3)',
          }}
        >
          <div className={`status-dot ${apiStatus}`} />
          <span
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: apiStatus === 'online' ? '#34d399' : apiStatus === 'offline' ? '#f87171' : '#fbbf24',
            }}
          >
            {statusLabels[apiStatus]}
          </span>
        </div>
      </div>
    </header>
  );
}
