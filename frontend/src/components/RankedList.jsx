import React, { useState } from 'react'
import QuestionCard from './QuestionCard'

const TABS = ['All', 'High', 'Medium', 'Low']

export default function RankedList({ rankedGroups }) {
  const [activeTab, setActiveTab] = useState('All')

  const filtered = activeTab === 'All'
    ? rankedGroups
    : rankedGroups.filter((g) => g.priority === activeTab)

  const counts = {
    All: rankedGroups.length,
    High: rankedGroups.filter((g) => g.priority === 'High').length,
    Medium: rankedGroups.filter((g) => g.priority === 'Medium').length,
    Low: rankedGroups.filter((g) => g.priority === 'Low').length,
  }

  return (
    <div>
      {/* Filter Tabs */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '12px', marginBottom: '20px',
      }}>
        <h2 style={{ fontSize: '1.35rem' }}>Ranked Questions</h2>
        <div className="filter-tabs">
          {TABS.map((tab) => (
            <button
              key={tab}
              className={`filter-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              {counts[tab] > 0 && (
                <span style={{
                  marginLeft: '6px', fontSize: '0.75rem',
                  background: activeTab === tab ? 'rgba(255,255,255,0.25)' : 'var(--clr-surface-2)',
                  padding: '1px 7px', borderRadius: '99px',
                }}>
                  {counts[tab]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Question Cards */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '48px',
          color: 'var(--clr-text-muted)',
          background: 'var(--clr-surface)',
          border: '1px solid var(--clr-border)',
          borderRadius: 'var(--radius-lg)',
        }}>
          <p style={{ fontSize: '2rem', marginBottom: '8px' }}>🔍</p>
          <p>No {activeTab !== 'All' ? activeTab + '-priority ' : ''}questions found.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((group, i) => (
            <QuestionCard
              key={group.group_id}
              group={group}
              rank={i + 1}
              animDelay={i * 40}
            />
          ))}
        </div>
      )}
    </div>
  )
}
