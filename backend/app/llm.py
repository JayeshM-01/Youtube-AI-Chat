import ollama

def check_ollama_available() -> bool:
    """
    Check if Ollama is available and running.
    
    Returns:
        True if Ollama is accessible, False otherwise
    """
    try:
        # Try to list models (lightweight operation)
        ollama.list()
        return True
    except:
        return False

def generate_response(prompt: str, model: str = "mistral") -> str:
    try:
        response = ollama.chat(
            model=model,
            messages=[{"role": "user", "content": prompt}]
        )
        return response["message"]["content"]
    except Exception as e:
        raise RuntimeError(f"LLM error: {e}")
