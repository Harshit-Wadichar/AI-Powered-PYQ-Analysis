import React from 'react'

export default function Header() {
  return (
    <header style={{ padding: '48px 0 20px', textAlign: 'center' }}>
      {/* Glow blob */}
      <div style={{
        position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
        width: '600px', height: '300px', borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(108,99,255,0.2) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Pill tag */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '6px 16px', borderRadius: '99px',
          background: 'rgba(108,99,255,0.12)', border: '1px solid rgba(108,99,255,0.3)',
          marginBottom: '20px',
        }}>
          <span style={{ fontSize: '18px' }}>📚</span>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#a89fff', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            AI-Powered PYQ Analysis
          </span>
        </div>

        <h1 style={{ marginBottom: '16px' }}>
          <span style={{ display: 'block', color: 'var(--clr-text)' }}>University Question</span>
          <span className="gradient-text">Paper Analyzer</span>
        </h1>

        <p style={{ maxWidth: '560px', margin: '0 auto', fontSize: '1.05rem', lineHeight: 1.7 }}>
          Upload your previous-year question papers. Our BERT-powered AI finds repeated
          patterns, clusters similar questions, and ranks them by importance — so you
          know exactly what to study.
        </p>

        {/* Feature pills */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '24px' }}>
          {[
            { icon: '🔍', label: 'Tesseract OCR' },
            { icon: '🧠', label: 'BERT Embeddings' },
            { icon: '🔗', label: 'Semantic Clustering' },
            { icon: '📊', label: 'Priority Ranking' },
          ].map(({ icon, label }) => (
            <span key={label} style={{
              padding: '6px 14px', borderRadius: '99px', fontSize: '0.82rem',
              background: 'var(--clr-surface-2)', border: '1px solid var(--clr-border)',
              color: 'var(--clr-text-muted)', fontWeight: 500,
            }}>
              {icon} {label}
            </span>
          ))}
        </div>
      </div>
    </header>
  )
}
