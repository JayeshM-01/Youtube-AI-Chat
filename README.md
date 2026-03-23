# 🎥 YouTube Video QnA Chat

Ask questions and get accurate answers from **YouTube videos** using their transcripts.  
Supports **multilingual videos** with automatic translation and local AI inference.

---

## 🚀 Features

- 🔗 Paste a YouTube video link
- 📝 Automatically extracts video transcript
- 🌍 Supports non-English videos (auto-translate to English)
- 💬 Ask questions about the video content
- ⚡ Fast semantic search for relevant context
- 🤖 Local LLM inference using Ollama
- 🖥️ Clean chat-based web interface

---

## 🧠 How It Works

YouTube URL
→ Transcript Extraction
→ Chunking
→ Embedding Generation
→ Vector Search
→ Context-aware Answer Generation


Answers are generated **only from the video transcript**, reducing hallucinations.

---

## 🛠️ Tech Stack

### Backend
- Python
- FastAPI
- FAISS (vector search)
- Sentence-Transformers (embeddings)
- youtube-transcript-api
- Ollama (local LLM + translation)

### Frontend
- Next.js
- Tailwind CSS

## 📡 API Endpoints

### POST `/ingest-youtube`
Indexes a YouTube video transcript.

**Request**
```json
{
  "video_url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```
### POST `/chat`
Ask a question about the loaded video.

```json
{
  "query": "What is this video about?"
}
```

## 🌍 Multilingual Support

- Uses English transcripts if available
- Falls back to auto-generated transcripts
- Automatically translates non-English text to English using a local LLM




