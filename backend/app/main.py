from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os, json

from app.chunker import chunk_text
from app.embeddings import generate_embeddings
from app.vector_store import create_index, add_embeddings, save_index, load_index
from app.youtube_ingest import extract_transcript
from app.retriever import retrieve_context
from app.llm import generate_response, check_ollama_available
from app.prompt import build_rag_prompt

# ------------------ Paths ------------------
DATA_DIR = "./data"
INDEX_PATH = f"{DATA_DIR}/faiss.index"
META_PATH = f"{DATA_DIR}/chunks.json"

os.makedirs(DATA_DIR, exist_ok=True)

# ------------------ App ------------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------ Models ------------------
class IngestRequest(BaseModel):
    video_url: str

class ChatRequest(BaseModel):
    query: str

# ------------------ Utils ------------------
def clear_data_dir():
    for f in os.listdir(DATA_DIR):
        path = os.path.join(DATA_DIR, f)
        if os.path.isfile(path):
            os.remove(path)

# ------------------ Routes ------------------
@app.get("/")
def health_check():
    return {
        "status": "Backend running",
        "ollama": "available" if check_ollama_available() else "unavailable"
    }

# 🔹 Ingest YouTube Video
@app.post("/ingest-youtube")
def ingest_youtube(req: IngestRequest):
    clear_data_dir()

    # 1. Fetch transcript
    text = extract_transcript(req.video_url)

    # 2. Chunk
    chunks = chunk_text(text)

    # 3. Embed
    embeddings = generate_embeddings(chunks)

    # 4. FAISS index
    index = create_index(embeddings.shape[1])
    add_embeddings(index, embeddings)
    save_index(index, INDEX_PATH)

    # 5. Metadata
    metadata = {str(i): {"text": c} for i, c in enumerate(chunks)}
    with open(META_PATH, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    return {"status": "YouTube transcript indexed successfully"}

# 🔹 Chat
@app.post("/chat")
def chat(req: ChatRequest):
    index = load_index(INDEX_PATH)

    contexts = retrieve_context(req.query, index, META_PATH)
    prompt = build_rag_prompt(req.query, contexts)
    answer = generate_response(prompt)

    return {"response": answer}
