# 📚 University Question Paper Analysis & Priority Ranking System

> An AI-powered full-stack application that analyzes Previous Year Question Papers (PYQs), detects semantically similar questions using BERT, groups them intelligently, and ranks them by exam importance — helping students focus on what matters most.

---

## 🎯 What Does This Project Do?

Students preparing for university exams often have 5–10 years of previous year question papers. Manually spotting which questions repeat or are conceptually similar is tedious and error-prone.

This system automates that process:

1. **Upload** multiple PDF question papers (scanned or digital)
2. **Extract** all questions via OCR (Tesseract) or text layer (pdfplumber)
3. **Detect** exact and semantically similar questions using BERT embeddings
4. **Group** similar questions together using Union-Find clustering
5. **Count** how many papers each question appeared in
6. **Rank** questions from most important (High Priority) to least (Low Priority)
7. **Display** results in a beautiful UI with filters, expand/collapse, and JSON export

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18 + Vite | User interface |
| Routing | React Router v6 | SPA navigation |
| HTTP Client | Axios | API calls |
| Backend API | FastAPI (Python) | REST endpoints |
| PDF Text | pdfplumber | Extract text from digital PDFs |
| OCR | Tesseract + pdf2image | Extract text from scanned PDFs |
| NLP Model | `sentence-transformers/all-MiniLM-L6-v2` | BERT semantic embeddings |
| Similarity | scikit-learn cosine_similarity | Pairwise question similarity |
| Clustering | Union-Find (DSU) | Transitive question grouping |

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────┐
│              React Frontend (Vite)               │
│                                                  │
│  Home Page                 Results Page          │
│  ┌──────────────┐         ┌──────────────────┐  │
│  │ FileUpload   │         │ StatsPanel       │  │
│  │ (drag & drop │         │ (5 summary cards)│  │
│  │  multi PDF)  │         ├──────────────────┤  │
│  ├──────────────┤         │ RankedList       │  │
│  │ Threshold    │         │ (filter tabs:    │  │
│  │ Slider       │         │  All/High/Med/Low│  │
│  ├──────────────┤         ├──────────────────┤  │
│  │ ProgressBar  │         │ QuestionCard ×N  │  │
│  │ (4 steps)    │         │ (expandable)     │  │
│  └──────────────┘         └──────────────────┘  │
└────────────────┬─────────────────────────────────┘
                 │ HTTP (proxied via Vite → :8000)
┌────────────────▼─────────────────────────────────┐
│              FastAPI Backend (:8000)             │
│                                                  │
│  POST /api/upload          POST /api/analyze     │
│  ┌──────────────────┐     ┌────────────────────┐ │
│  │ Read PDF bytes   │     │ BERT embeddings    │ │
│  │ pdfplumber       │     │ Cosine similarity  │ │
│  │   ↓ no text?     │     │ Union-Find cluster │ │
│  │ pdf2image        │     │ Priority ranking   │ │
│  │ Tesseract OCR    │     └────────────────────┘ │
│  │ Regex Q-split    │                             │
│  └──────────────────┘                             │
└──────────────────────────────────────────────────┘
```

---

## 🔄 Step-by-Step Data Flow

```
1. USER uploads 3-5 PDFs via drag-and-drop
        │
        ▼
2. POST /api/upload (multipart form-data)
        │
        ▼
3. pdfplumber reads each page
   └─── No text layer? → pdf2image → Tesseract OCR (PSM 6)
        │
        ▼
4. question_extractor.py cleans text
   ├── Remove: page numbers, headers, footers, instructions
   └── Split on patterns: "Q1." "1." "(1)" "i." "a." etc.
        │
        ▼
5. Validated question list returned per paper
   e.g. paper1.pdf → ["What is Newton's 2nd law?", "Define momentum.", ...]
        │
        ▼
6. Frontend collects all questions from all papers
   Flat list: [{"source": "paper1.pdf", "text": "..."}, ...]
        │
        ▼
7. POST /api/analyze
        │
        ▼
8. bert_service.py
   ├── Load all-MiniLM-L6-v2 (384-dim, 22M params)
   ├── Generate embeddings for all N questions (batch_size=32)
   ├── L2-normalize embeddings
   └── Compute N×N cosine similarity matrix
        │
        ▼
9. find_similar_pairs() → threshold=0.80
   → list of (i, j, score) pairs where score ≥ threshold
        │
        ▼
10. Union-Find clustering
    ├── Q1 ≈ Q5 → same group
    ├── Q5 ≈ Q8 → Q1, Q5, Q8 all in same group (transitive!)
    └── Output: [[0,4,7], [1,3], [2], [5,6], ...]
        │
        ▼
11. ranking_service.py
    ├── For each group: count unique source papers = FREQUENCY
    ├── Pick representative question (centroid-nearest member)
    ├── Assign priority:
    │     frequency ≥ 3 → 🔴 HIGH
    │     frequency = 2 → 🟡 MEDIUM
    │     frequency = 1 → 🟢 LOW
    └── Sort descending by frequency
        │
        ▼
12. JSON response → React Results page
    ├── StatsPanel: total Qs, unique topics, H/M/L counts
    ├── RankedList: sorted QuestionCards with filter tabs
    └── Export JSON button
```

---

## 📁 Project Structure

```
synora-assignment/
│
├── README.md                          ← You are here
│
├── backend/                           ← FastAPI Python backend
│   ├── main.py                        ← App entry point, CORS config
│   ├── requirements.txt               ← Python dependencies
│   ├── .env                           ← Configuration variables
│   │
│   ├── routers/
│   │   ├── upload.py                  ← POST /api/upload
│   │   └── analyze.py                 ← POST /api/analyze
│   │
│   ├── services/
│   │   ├── ocr_service.py             ← pdfplumber + Tesseract OCR fallback
│   │   ├── question_extractor.py      ← Regex-based question parser
│   │   ├── bert_service.py            ← BERT embeddings + cosine similarity
│   │   ├── clustering_service.py      ← Union-Find clustering algorithm
│   │   └── ranking_service.py         ← Frequency count + priority assignment
│   │
│   ├── models/
│   │   └── schemas.py                 ← Pydantic request/response models
│   │
│   └── utils/
│       └── pdf_utils.py               ← File save/cleanup utilities
│
└── frontend/                          ← React + Vite frontend
    ├── index.html                     ← HTML entry point (Google Fonts)
    ├── vite.config.js                 ← Vite config + dev proxy to :8000
    ├── package.json                   ← npm dependencies
    │
    └── src/
        ├── main.jsx                   ← React root render
        ├── App.jsx                    ← React Router (/ and /results)
        ├── index.css                  ← Full design system (dark glassmorphism)
        │
        ├── services/
        │   └── api.js                 ← Axios client (uploadPDFs, analyzeQuestions)
        │
        ├── components/
        │   ├── Header.jsx             ← App title with gradient + feature pills
        │   ├── FileUpload.jsx         ← Drag-and-drop multi-PDF upload zone
        │   ├── ProgressBar.jsx        ← 4-step animated progress indicator
        │   ├── QuestionCard.jsx       ← Ranked group card (expandable variants)
        │   ├── RankedList.jsx         ← Filter tabs + list of QuestionCards
        │   └── StatsPanel.jsx         ← Summary stat cards (5 metrics)
        │
        └── pages/
            ├── Home.jsx               ← Upload page with threshold slider + CTA
            └── Results.jsx            ← Results: stats + ranked list + JSON export
```

---

## 🚀 Setup & Running

### Prerequisites

Install these system tools **before** running the project:

#### 1. Tesseract OCR (required for scanned PDFs)
- **Windows**: Download installer from https://github.com/UB-Mannheim/tesseract/wiki
  - Install to default path: `C:\Program Files\Tesseract-OCR\`
  - Add to PATH during installation
- **Mac**: `brew install tesseract`
- **Linux**: `sudo apt install tesseract-ocr`

#### 2. Poppler (required for pdf2image)
- **Windows**: Download from https://github.com/oschwartz10612/poppler-windows/releases
  - Extract and add the `bin/` folder to your system PATH
- **Mac**: `brew install poppler`
- **Linux**: `sudo apt install poppler-utils`

---

### Backend Setup

```bash
# Navigate to backend folder
cd synora-assignment/backend

# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install all Python dependencies
pip install -r requirements.txt

# Start the API server
uvicorn main:app --reload --port 8000
```

✅ API is live at: **http://localhost:8000**
📖 Swagger docs at: **http://localhost:8000/docs**

---

### Frontend Setup

```bash
# Navigate to frontend folder
cd synora-assignment/frontend

# Install npm packages
npm install

# Start the dev server
npm run dev
```

✅ App is live at: **http://localhost:5173**

---

## 🌐 API Reference

### `POST /api/upload`

Upload PDF files. Extracts text using pdfplumber (digital) or Tesseract (scanned).

**Request:** `multipart/form-data` — field name: `files` (supports multiple)

**Response:**
```json
{
  "status": "success",
  "papers_processed": 3,
  "results": [
    {
      "filename": "paper_2022.pdf",
      "total_pages": 4,
      "ocr_used": false,
      "questions": [
        "Define Newton's second law of motion.",
        "What is the SI unit of force?",
        "..."
      ],
      "raw_text": "..."
    }
  ]
}
```

---

### `POST /api/analyze`

Analyzes extracted questions using BERT and returns ranked groups.

**Request:**
```json
{
  "questions": [
    { "source": "paper_2022.pdf", "text": "Define Newton's second law." },
    { "source": "paper_2023.pdf", "text": "State Newton's 2nd law of motion." },
    { "source": "paper_2021.pdf", "text": "Explain Newton's second law." }
  ],
  "similarity_threshold": 0.80
}
```

**Response:**
```json
{
  "status": "success",
  "total_questions_input": 45,
  "total_unique_groups": 18,
  "high_priority_count": 4,
  "medium_priority_count": 7,
  "low_priority_count": 7,
  "similarity_threshold_used": 0.80,
  "ranked_groups": [
    {
      "group_id": 1,
      "representative_question": "Define Newton's second law of motion.",
      "frequency": 3,
      "priority": "High",
      "sources": ["paper_2021.pdf", "paper_2022.pdf", "paper_2023.pdf"],
      "variants": [
        { "source": "paper_2021.pdf", "text": "Explain Newton's second law." },
        { "source": "paper_2022.pdf", "text": "Define Newton's second law." },
        { "source": "paper_2023.pdf", "text": "State Newton's 2nd law of motion." }
      ]
    }
  ]
}
```

---

## ⚙️ Configuration (`.env`)

```env
SIMILARITY_THRESHOLD=0.80       # Cosine similarity cutoff for grouping
BERT_MODEL=sentence-transformers/all-MiniLM-L6-v2
UPLOAD_DIR=temp_uploads         # Temp folder for uploaded PDFs
HIGH_PRIORITY_MIN=3             # Min papers needed for HIGH priority
MEDIUM_PRIORITY_MIN=2           # Min papers needed for MEDIUM priority
TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe
```

---

## 🧠 How BERT Similarity Works

### 1. Model: `all-MiniLM-L6-v2`
- 22 million parameters (vs 110M in BERT-base)
- Produces 384-dimensional sentence vectors
- Trained specifically for semantic textual similarity

### 2. Embedding Generation
```
"Define Newton's second law"
        ↓ tokenize
[CLS] Define Newton's second law [SEP]
        ↓ 6 BERT encoder layers
token embeddings (T × 768)
        ↓ mean pooling
single 384-dim vector
        ↓ L2 normalization
unit vector v ∈ ℝ³⁸⁴
```

### 3. Cosine Similarity
```
similarity(A, B) = A · B / (|A| × |B|)

Since vectors are L2-normalized:
|A| = |B| = 1  →  similarity = A · B  (simple dot product)

Range: 0 (completely different) to 1 (identical meaning)
```

### 4. Threshold Interpretation

| Score | Meaning |
|---|---|
| `> 0.95` | Near-identical wording |
| `0.80 – 0.95` | Same concept, different phrasing ← default |
| `0.65 – 0.80` | Related topics |
| `< 0.65` | Different subjects |

### 5. Union-Find Clustering (Transitive Grouping)

```
If Q1 ≈ Q2 (score=0.91) and Q2 ≈ Q3 (score=0.83):
→ Q1, Q2, Q3 all belong to the SAME GROUP

Traditional pairwise matching would miss this!
Union-Find handles it with O(α·N) ≈ O(1) per operation.
```

---

## 🏷️ Priority System

| Priority | Condition | Meaning |
|---|---|---|
| 🔴 **HIGH** | Appeared in ≥ 3 papers | Almost certainly in the next exam |
| 🟡 **MEDIUM** | Appeared in 2 papers | Very likely to appear |
| 🟢 **LOW** | Appeared in 1 paper | Review if time permits |

---

## 🖥️ Frontend Features

| Feature | Description |
|---|---|
| Drag & Drop Upload | Drop multiple PDFs or click to browse |
| Threshold Slider | Adjust similarity threshold (0.50–0.99) in real time |
| 4-Step Progress Bar | Visual progress: Upload → OCR → BERT → Ranking |
| Stats Dashboard | Total questions, unique topics, H/M/L counts |
| Filter Tabs | Filter results by All / High / Medium / Low priority |
| Expandable Cards | Click to reveal all question variants from each paper |
| Source Chips | See exactly which paper each question came from |
| JSON Export | Download full results as a dated `.json` file |

---

## 🐛 Common Issues & Fixes

| Issue | Fix |
|---|---|
| `pytesseract: tesseract is not installed` | Install Tesseract and set PATH, or update `TESSERACT_CMD` in `.env` |
| `pdf2image: Unable to get page count` | Install Poppler and add its `bin/` folder to PATH |
| `CORS error` in browser | Make sure backend is running on port 8000 before starting frontend |
| No questions extracted | Try lowering threshold, or ensure PDF has readable text |
| Slow first request | BERT model downloads ~80MB on first run — wait ~30s |
| `torch` install takes long | Normal — torch is 200MB. Use CPU-only if needed: `pip install torch --index-url https://download.pytorch.org/whl/cpu` |

---

## 🚀 Possible Improvements

- **Fine-tune BERT** on domain-specific exam question corpora (e.g., engineering, medicine)
- **Redis cache** for BERT embeddings — avoid recomputation
- **Faiss HNSW index** — sub-linear approximate nearest neighbor for 10,000+ questions
- **BERTopic** — auto-label question clusters with topic names
- **Export to PDF** — generate a printable ranked study guide
- **Answer key linking** — match questions to model answers from textbooks
- **Subject detection** — auto-detect and separate questions by subject

---

## 🐳 Docker Deployment

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    poppler-utils \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```yaml
# docker-compose.yml
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - SIMILARITY_THRESHOLD=0.80
      - HIGH_PRIORITY_MIN=3

  frontend:
    build: ./frontend
    ports:
      - "5173:80"
    depends_on:
      - backend
```

---

## 👨‍💻 Author

Built as part of the Synora Assignment — University PYQ Analysis System.

**Stack**: React · FastAPI · BERT · Tesseract OCR · Python
