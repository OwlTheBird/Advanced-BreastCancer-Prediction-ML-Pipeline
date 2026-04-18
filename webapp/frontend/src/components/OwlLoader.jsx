import React from 'react';

/**
 * Animated owl loading state — minimal geometric owl with blinking eyes.
 *
 * @param {string} message – text shown beneath the owl.
 */
export default function OwlLoader({ message = 'Awaiting analysis parameters…' }) {
  return (
    <div
      id="owl-loader"
      className="owl-loader animate-float"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 0',
        gap: '20px',
      }}
    >
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Body */}
        <path
          d="M40 8C22 8 12 20 12 36C12 52 22 66 40 72C58 66 68 52 68 36C68 20 58 8 40 8Z"
          fill="rgba(129,140,248,0.04)"
          stroke="rgba(129,140,248,0.2)"
          strokeWidth="1"
        />
        {/* Ear tufts */}
        <path d="M18 14L26 26" stroke="rgba(129,140,248,0.25)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M62 14L54 26" stroke="rgba(129,140,248,0.25)" strokeWidth="1.5" strokeLinecap="round" />
        {/* Eye rings */}
        <circle cx="30" cy="36" r="10" fill="rgba(30,41,59,0.5)" stroke="rgba(129,140,248,0.2)" strokeWidth="1" />
        <circle cx="50" cy="36" r="10" fill="rgba(30,41,59,0.5)" stroke="rgba(129,140,248,0.2)" strokeWidth="1" />
        {/* Animated eyes/pupils */}
        <g className="owl-eye">
          <circle cx="30" cy="36" r="4" fill="rgba(129,140,248,0.5)" />
          <circle cx="31" cy="35" r="1.5" fill="rgba(199,210,254,0.6)" />
        </g>
        <g className="owl-eye">
          <circle cx="50" cy="36" r="4" fill="rgba(129,140,248,0.5)" />
          <circle cx="51" cy="35" r="1.5" fill="rgba(199,210,254,0.6)" />
        </g>
        {/* Beak */}
        <path d="M36 46L40 52L44 46" stroke="rgba(129,140,248,0.3)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>

      <p
        style={{
          margin: 0,
          fontSize: '13px',
          color: '#64748b',
          fontWeight: 400,
          textAlign: 'center',
          maxWidth: '220px',
          lineHeight: 1.5,
        }}
      >
        {message}
      </p>
    </div>
  );
}
