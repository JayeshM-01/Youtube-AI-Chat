import json
from app.embeddings import generate_embeddings
from app.vector_store import search

def retrieve_context(query: str,index,metadata_path: str,k: int = 3) -> list[str]:

    query_embedding = generate_embeddings([query])

    _, indices = search(index, query_embedding, k)

    with open(metadata_path, "r", encoding="utf-8") as f:
        metadata = json.load(f)

    contexts = []
    for idx in indices[0]:
        contexts.append(metadata[str(idx)]["text"])

    return contexts
