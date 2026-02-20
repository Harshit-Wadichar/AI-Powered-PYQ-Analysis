import React, { useState } from 'react'

const priorityConfig = {
  High:   { cls: 'badge-high',   dot: 'dot-high',   emoji: '🔴' },
  Medium: { cls: 'badge-medium', dot: 'dot-medium', emoji: '🟡' },
  Low:    { cls: 'badge-low',    dot: 'dot-low',    emoji: '🟢' },
}

export default function QuestionCard({ group, rank, animDelay = 0 }) {
  const [expanded, setExpanded] = useState(false)
  const config = priorityConfig[group.priority] || priorityConfig.Low

  return (
    <div
      className="glass-card anim-up"
      style={{
        animationDelay: `${animDelay}ms`,
        marginBottom: '0',
        background: 'var(--clr-surface)',
      }}
    >
      {/* ── Header row ──────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        {/* Rank badge */}
        <div style={{
          flexShrink: 0,
          width: '40px', height: '40px',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--grad-card)',
          border: '1px solid var(--clr-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 800, fontSize: '1.1rem',
          color: 'var(--clr-text)',
        }}>
          #{rank}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          {/* Priority + frequency */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <span className={`badge ${config.cls}`}>
              <span className={`dot ${config.dot}`} />
              {group.priority} Priority
            </span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              fontSize: '0.8rem', color: 'var(--clr-text-muted)',
              background: 'var(--clr-surface-2)', border: '1px solid var(--clr-border)',
              padding: '3px 10px', borderRadius: '99px',
            }}>
              🔁 {group.frequency} paper{group.frequency !== 1 ? 's' : ''}
            </span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              fontSize: '0.8rem', color: 'var(--clr-text-muted)',
              background: 'var(--clr-surface-2)', border: '1px solid var(--clr-border)',
              padding: '3px 10px', borderRadius: '99px',
            }}>
              📋 {group.variants.length} variant{group.variants.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Representative question */}
          <div className="question-text">{group.representative_question}</div>

          {/* Sources */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
            {group.sources.map((src) => (
              <span key={src} style={{
                fontSize: '0.73rem', padding: '3px 10px',
                background: 'rgba(0,216,196,0.08)',
                border: '1px solid rgba(0,216,196,0.25)',
                color: 'var(--clr-accent-2)',
                borderRadius: '99px', fontWeight: 500,
              }}>
                {src}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Expand / Collapse variants ───────────────────── */}
      {group.variants.length > 1 && (
        <>
          <div className="divider" />
          <button
            onClick={() => setExpanded((v) => !v)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--clr-accent-1)', fontWeight: 600,
              fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px',
              padding: 0, fontFamily: 'var(--font-sans)',
            }}
          >
            <span style={{ transition: 'transform 0.2s', transform: expanded ? 'rotate(90deg)' : 'none' }}>▶</span>
            {expanded ? 'Hide' : 'Show'} {group.variants.length} variants
          </button>

          {expanded && (
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column' }}>
              {group.variants.map((v, i) => (
                <div key={i} className="variant-item">
                  <span className="variant-source">{v.source}</span>
                  <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: 'var(--clr-text-muted)' }}>
                    {v.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
