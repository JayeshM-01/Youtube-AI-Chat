import faiss
import numpy as np
import os

def create_index(embedding_dim: int) -> faiss.Index:
    return faiss.IndexFlatL2(embedding_dim)

def add_embeddings(index: faiss.Index, embeddings: np.ndarray):
    index.add(embeddings)

def save_index(index: faiss.Index, path: str):
    faiss.write_index(index, path)

def load_index(path: str) -> faiss.Index:
    if not os.path.exists(path):
        raise FileNotFoundError("FAISS index not found")
    return faiss.read_index(path)

def search(index: faiss.Index, query_embedding: np.ndarray, k: int):
    distances, indices = index.search(query_embedding, k)
    return distances, indices
