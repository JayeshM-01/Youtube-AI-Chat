"""
youtube_ingest.py

Fetches YouTube transcripts.
- Uses English transcript if available
- Falls back to auto-generated Hindi
- Translates Hindi → English
"""

from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api._errors import NoTranscriptFound, TranscriptsDisabled
from app.translator import translate_to_english


def extract_video_id(url: str) -> str:
    """
    Extract YouTube video ID from URL.

    Args:
        url (str): YouTube URL

    Returns:
        str: video ID
    """
    if "v=" in url:
        return url.split("v=")[1].split("&")[0]
    elif "youtu.be/" in url:
        return url.split("youtu.be/")[1].split("?")[0]
    else:
        raise ValueError("Invalid YouTube URL")


def extract_transcript(video_url: str) -> str:
    """
    Extract transcript from YouTube video.
    Priority:
    1. English transcript (manual or generated)
    2. Auto-generated Hindi transcript → translated to English

    Args:
        video_url (str): YouTube URL

    Returns:
        str: English transcript text
    """
    video_id = extract_video_id(video_url)
    ytt_api = YouTubeTranscriptApi()

    try:
        # 🔹 Try English transcript first
        transcript = ytt_api.fetch(video_id, languages=["en"])

        # Join snippet texts
        english_text = " ".join(
            snippet.text for snippet in transcript.snippets
        )
        return english_text

    except NoTranscriptFound:
        # 🔹 English not available → fallback to auto-generated transcripts
        transcript_list = ytt_api.list(video_id)

        # Dictionary: {language_code: GeneratedTranscript}
        generated = transcript_list._generated_transcripts

        if not generated:
            raise ValueError("No auto-generated transcripts available")

        # Pick first available generated transcript 
        generated_transcript = next(iter(generated.values()))
        fetched = generated_transcript.fetch()

        # Join snippet texts
        text = " ".join(
            snippet.text for snippet in fetched.snippets
        )

        # 🔁 Translate Auto → English
        return translate_to_english(text)

    except TranscriptsDisabled:
        raise ValueError("Transcripts are disabled for this video")

