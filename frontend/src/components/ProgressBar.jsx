import React from 'react'

const STEPS = [
  { id: 1, icon: '📤', label: 'Upload PDFs' },
  { id: 2, icon: '🔍', label: 'OCR Extraction' },
  { id: 3, icon: '🧠', label: 'BERT Analysis' },
  { id: 4, icon: '📊', label: 'Priority Ranking' },
]

export default function ProgressBar({ currentStep, loading }) {
  return (
    <div style={{ padding: '24px 0' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        position: 'relative',
        gap: '8px',
      }}>
        {/* Connecting line */}
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '10%', right: '10%',
          height: '2px',
          background: 'var(--clr-border)',
          zIndex: 0,
        }} />

        {/* Progress fill */}
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '10%',
          height: '2px',
          width: `${((Math.max(currentStep - 1, 0)) / (STEPS.length - 1)) * 80}%`,
          background: 'var(--grad-accent)',
          zIndex: 1,
          transition: 'width 0.5s ease',
        }} />

        {STEPS.map((step) => {
          const done    = currentStep > step.id
          const active  = currentStep === step.id
          const pending = currentStep < step.id

          return (
            <div
              key={step.id}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: '8px', flex: 1, zIndex: 2,
              }}
            >
              {/* Circle */}
              <div style={{
                width: '40px', height: '40px',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '16px',
                background: done
                  ? 'var(--grad-accent)'
                  : active
                  ? 'rgba(108,99,255,0.2)'
                  : 'var(--clr-surface)',
                border: active
                  ? '2px solid var(--clr-accent-1)'
                  : done
                  ? 'none'
                  : '1px solid var(--clr-border)',
                boxShadow: active ? 'var(--shadow-glow)' : 'none',
                animation: active && loading ? 'pulse-ring 1.4s ease-out infinite' : 'none',
                transition: 'all 0.3s ease',
              }}>
                {done ? '✓' : active && loading ? <span className="spinner" style={{ width: '16px', height: '16px' }} /> : step.icon}
              </div>

              {/* Label */}
              <span style={{
                fontSize: '0.75rem',
                fontWeight: active || done ? 600 : 400,
                color: active
                  ? 'var(--clr-text)'
                  : done
                  ? 'var(--clr-accent-2)'
                  : 'var(--clr-text-muted)',
                textAlign: 'center',
                transition: 'color 0.3s',
              }}>
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
