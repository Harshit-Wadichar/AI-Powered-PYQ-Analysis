import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import FileUpload from '../components/FileUpload'
import ProgressBar from '../components/ProgressBar'
import { uploadPDFs, analyzeQuestions } from '../services/api'

export default function Home() {
  const navigate = useNavigate()
  const [files, setFiles] = useState([])
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [threshold, setThreshold] = useState(0.80)

  const handleAnalyze = useCallback(async () => {
    if (files.length === 0) {
      setError('Please select at least one PDF file.')
      return
    }
    setError(null)
    setLoading(true)

    try {
      // ── Step 1: Upload & OCR ──────────────────────────────
      setStep(1)
      const uploadResult = await uploadPDFs(files)

      // ── Step 2: Extraction done ───────────────────────────
      setStep(2)

      // Flatten questions from all papers
      const allQuestions = []
      for (const paper of uploadResult.results) {
        for (const q of paper.questions) {
          allQuestions.push({ source: paper.filename, text: q })
        }
      }

      if (allQuestions.length === 0) {
        throw new Error('No questions could be extracted from the uploaded PDFs. Please check the file quality.')
      }

      // ── Step 3: BERT analysis ─────────────────────────────
      setStep(3)
      const analysisResult = await analyzeQuestions(allQuestions, threshold)

      // ── Step 4: Done ──────────────────────────────────────
      setStep(4)

      // Navigate to results page with data in state
      navigate('/results', { state: { result: analysisResult, uploadResult } })

    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.detail ||
        err.message ||
        'An unexpected error occurred. Is the backend running?'
      )
      setStep(0)
    } finally {
      setLoading(false)
    }
  }, [files, threshold, navigate])

  return (
    <div style={{ minHeight: '100vh' }}>
      <div className="container">
        <Header />

        <div style={{ maxWidth: '720px', margin: '40px auto 80px' }}>
          {/* Main card */}
          <div className="glass-card" style={{ padding: '36px' }}>
            <FileUpload onFilesSelected={setFiles} disabled={loading} />

            {/* Threshold control */}
            <div style={{ marginTop: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ fontSize: '0.88rem', color: 'var(--clr-text-muted)', fontWeight: 500 }}>
                  Similarity Threshold
                </label>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: '0.88rem',
                  color: 'var(--clr-accent-1)', fontWeight: 600,
                  background: 'rgba(108,99,255,0.12)', padding: '2px 10px',
                  borderRadius: '99px',
                }}>
                  {threshold.toFixed(2)}
                </span>
              </div>
              <input
                type="range" min="0.5" max="0.99" step="0.01"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                disabled={loading}
                style={{
                  width: '100%', accentColor: 'var(--clr-accent-1)',
                  cursor: loading ? 'not-allowed' : 'pointer',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--clr-text-dim)', marginTop: '4px' }}>
                <span>0.50 — More groups</span>
                <span>0.99 — Exact matches only</span>
              </div>
            </div>

            <div className="divider" style={{ margin: '24px 0' }} />

            {/* Progress bar */}
            {step > 0 && (
              <ProgressBar currentStep={step} loading={loading} />
            )}

            {/* Error */}
            {error && (
              <div style={{
                padding: '14px 18px', borderRadius: 'var(--radius-md)',
                background: 'rgba(255,107,138,0.10)', border: '1px solid rgba(255,107,138,0.3)',
                color: 'var(--clr-high)', fontSize: '0.88rem', marginBottom: '16px',
              }}>
                ⚠ {error}
              </div>
            )}

            {/* CTA */}
            <button
              className="btn btn-primary"
              onClick={handleAnalyze}
              disabled={loading || files.length === 0}
              style={{ width: '100%', justifyContent: 'center', fontSize: '1rem', padding: '14px' }}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Analyzing...
                </>
              ) : (
                <>🚀 Extract & Analyze Questions</>
              )}
            </button>

            {files.length > 0 && !loading && (
              <p style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--clr-text-muted)', marginTop: '10px' }}>
                {files.length} PDF{files.length > 1 ? 's' : ''} selected · Threshold: {threshold.toFixed(2)}
              </p>
            )}
          </div>

          {/* How it works */}
          <div style={{ marginTop: '32px', textAlign: 'center', color: 'var(--clr-text-muted)', fontSize: '0.85rem' }}>
            <p style={{ marginBottom: '8px', fontWeight: 600 }}>How it works</p>
            <p>Upload PDFs → OCR & extraction → BERT embeddings → cosine similarity → clustering → priority ranking</p>
          </div>
        </div>
      </div>
    </div>
  )
}
