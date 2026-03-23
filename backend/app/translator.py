"""
translator.py

Uses local Ollama (Mistral) to translate any language → English.
"""

import ollama

MODEL = "mistral"


def translate_to_english(text: str) -> str:
    """
    Translate text to English using Ollama.
    """

    prompt = f"""
Translate the following text to clear, natural English.
Do not summarize.
Do not explain.
Only return the translated text.

TEXT:
{text}
"""

    response = ollama.chat(
        model=MODEL,
        messages=[
            {"role": "user", "content": prompt}
        ],
    )

    # Ollama returns structured message content
    return response["message"]["content"].strip()

