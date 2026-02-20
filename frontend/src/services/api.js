import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 300000, // 5 minutes — BERT model loading can take time on first run
})

/**
 * Upload multiple PDF files and extract questions.
 * @param {File[]} files
 * @param {(progress: number) => void} onProgress
 * @returns Promise<{ papers_processed, results: [{filename, questions, total_pages}] }>
 */
export async function uploadPDFs(files, onProgress) {
  const formData = new FormData()
  files.forEach((file) => formData.append('files', file))

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total))
      }
    },
  })
  return response.data
}

/**
 * Analyze extracted questions to find groups and priorities.
 * @param {{ source: string, text: string }[]} questions
 * @param {number} threshold  cosine similarity threshold (0–1)
 * @returns Promise<RankedResult>
 */
export async function analyzeQuestions(questions, threshold = 0.80) {
  const response = await api.post('/analyze', {
    questions,
    similarity_threshold: threshold,
  })
  return response.data
}
