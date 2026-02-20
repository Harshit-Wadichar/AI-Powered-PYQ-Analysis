import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import StatsPanel from '../components/StatsPanel'
import RankedList from '../components/RankedList'

export default function Results() {
  const { state } = useLocation()
  const navigate = useNavigate()

  if (!state?.result) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</p>
          <p style={{ color: 'var(--clr-text-muted)', marginBottom: '20px' }}>No results found. Please analyze some PDFs first.</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>← Go Back</button>
        </div>
      </div>
    )
  }

  const { result } = state

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `pyq-analysis-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '80px' }}>
      <div className="container">
        {/* Top nav */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '32px 0 24px', flexWrap: 'wrap', gap: '12px',
        }}>
          <button className="btn btn-ghost" onClick={() => navigate('/')}>
            ← Analyze More PDFs
          </button>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span style={{
              fontSize: '0.82rem', color: 'var(--clr-text-muted)',
              background: 'var(--clr-surface)', border: '1px solid var(--clr-border)',
              padding: '6px 14px', borderRadius: '99px',
            }}>
              Threshold used: <strong style={{ color: 'var(--clr-accent-2)' }}>
                {result.similarity_threshold_used?.toFixed(2)}
              </strong>
            </span>
            <button className="btn btn-ghost" onClick={handleExport}>
              💾 Export JSON
            </button>
          </div>
        </div>

        {/* Page title */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', marginBottom: '8px' }}>
            Analysis <span className="gradient-text">Results</span>
          </h1>
          <p style={{ color: 'var(--clr-text-muted)' }}>
            Questions ranked from most important to least important · sorted by frequency across papers
          </p>
        </div>

        {/* Stats */}
        <StatsPanel result={result} />

        {/* Ranked List */}
        <RankedList rankedGroups={result.ranked_groups} />
      </div>
    </div>
  )
}
