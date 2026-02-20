import React, { useState, useCallback, useRef } from 'react'

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function FileUpload({ onFilesSelected, disabled }) {
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const addFiles = useCallback((newFiles) => {
    const pdfs = Array.from(newFiles).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    )
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name))
      const unique = pdfs.filter((f) => !existingNames.has(f.name))
      const merged = [...prev, ...unique]
      onFilesSelected?.(merged)
      return merged
    })
  }, [onFilesSelected])

  const removeFile = (name) => {
    setFiles((prev) => {
      const next = prev.filter((f) => f.name !== name)
      onFilesSelected?.(next)
      return next
    })
  }

  // ── Drag & Drop handlers ──────────────────────────────────
  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }, [addFiles])

  const onDragOver = (e) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Drop Zone */}
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        style={{
          border: `2px dashed ${dragging ? 'var(--clr-accent-1)' : 'var(--clr-border)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '48px 24px',
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          background: dragging
            ? 'rgba(108,99,255,0.08)'
            : 'rgba(255,255,255,0.02)',
          transition: 'all 0.2s ease',
          transform: dragging ? 'scale(1.01)' : 'scale(1)',
          opacity: disabled ? 0.5 : 1,
        }}
      >
        {/* Upload icon */}
        <div style={{
          width: '64px', height: '64px', borderRadius: '50%',
          background: 'var(--grad-accent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
          fontSize: '28px',
          boxShadow: 'var(--shadow-glow)',
        }}>
          📤
        </div>

        <p style={{ fontSize: '1.05rem', color: 'var(--clr-text)', marginBottom: '6px' }}>
          <strong>Drag & drop</strong> PDF files here
        </p>
        <p style={{ fontSize: '0.88rem', color: 'var(--clr-text-muted)' }}>
          or click to browse&nbsp;·&nbsp;Multiple files supported
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={(e) => addFiles(e.target.files)}
          style={{ display: 'none' }}
          disabled={disabled}
        />
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <p style={{
            fontSize: '0.82rem', color: 'var(--clr-text-muted)',
            fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em',
            marginBottom: '4px',
          }}>
            {files.length} file{files.length > 1 ? 's' : ''} selected
          </p>
          {files.map((f) => (
            <div key={f.name} className="file-item">
              <span style={{ fontSize: '20px' }}>📄</span>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <p style={{
                  fontSize: '0.88rem', fontWeight: 500, color: 'var(--clr-text)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {f.name}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
                  {formatSize(f.size)}
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(f.name) }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--clr-text-muted)', fontSize: '18px',
                  padding: '4px', borderRadius: '4px',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) => e.target.style.color = 'var(--clr-accent-3)'}
                onMouseLeave={(e) => e.target.style.color = 'var(--clr-text-muted)'}
                disabled={disabled}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
