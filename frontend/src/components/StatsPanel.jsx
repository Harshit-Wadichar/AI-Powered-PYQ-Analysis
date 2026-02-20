import React from 'react'

export default function StatsPanel({ result }) {
  const stats = [
    {
      value: result.total_questions_input,
      label: 'Questions Found',
      icon: '📋',
      gradient: 'linear-gradient(135deg, #6c63ff, #9b8fff)',
    },
    {
      value: result.total_unique_groups,
      label: 'Unique Topics',
      icon: '🔗',
      gradient: 'linear-gradient(135deg, #00d8c4, #00a8e0)',
    },
    {
      value: result.high_priority_count,
      label: 'High Priority',
      icon: '🔴',
      gradient: 'linear-gradient(135deg, #ff6b8a, #ff4d6d)',
    },
    {
      value: result.medium_priority_count,
      label: 'Medium Priority',
      icon: '🟡',
      gradient: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
    },
    {
      value: result.low_priority_count,
      label: 'Low Priority',
      icon: '🟢',
      gradient: 'linear-gradient(135deg, #34d399, #10b981)',
    },
  ]

  return (
    <div>
      <h2 style={{ marginBottom: '16px', fontSize: '1.35rem' }}>Analysis Summary</h2>
      <div
        className="stats-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '12px',
          marginBottom: '32px',
        }}
      >
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card anim-up">
            <div style={{ fontSize: '22px', marginBottom: '4px' }}>{stat.icon}</div>
            <div
              className="stat-value gradient-text"
              style={{ background: stat.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            >
              {stat.value}
            </div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
