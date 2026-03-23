'use client';

import { useState, useRef, useEffect } from 'react';

const API_BASE = 'http://localhost:8000';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function Home() {
  const [videoUrl, setVideoUrl] = useState('');
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ---------------- Load Transcript ----------------
  const handleLoadVideo = async () => {
    if (!videoUrl.trim()) return;

    setIsLoadingVideo(true);
    setVideoReady(false);
    setMessages([]);

    try {
      const res = await fetch(`${API_BASE}/ingest-youtube`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_url: videoUrl }),
      });

      if (!res.ok) throw new Error('Failed to load transcript');

      setVideoReady(true);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : 'Failed to process YouTube video'
      );
    } finally {
      setIsLoadingVideo(false);
    }
  };

  // ---------------- Chat ----------------
  const handleSend = async () => {
    if (!input.trim() || isChatLoading || !videoReady) return;

    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsChatLoading(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMsg.content }),
      });

      if (!res.ok) throw new Error('Chat failed');

      const data = await res.json();
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: data.response },
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content:
            err instanceof Error ? err.message : 'Something went wrong',
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen justify-center bg-zinc-50 dark:bg-black">
      <div className="w-full max-w-3xl flex flex-col p-4">

        {/* Header */}
        <h1 className="text-2xl font-bold mb-2">
          YouTube Video QnA Chat
        </h1>
        <p className="text-sm text-zinc-500 mb-4">
          Paste a YouTube link and ask questions about the video
        </p>

        {/* Video URL input */}
        <div className="flex gap-2 mb-4">
          <input
            value={videoUrl}
            onChange={e => setVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="flex-1 rounded border px-3 py-2"
            disabled={isLoadingVideo}
          />
          <button
            onClick={handleLoadVideo}
            disabled={isLoadingVideo || !videoUrl.trim()}
            className="rounded bg-blue-600 px-4 py-2 text-white disabled:bg-gray-400"
          >
            {isLoadingVideo ? 'Loading…' : 'Load Video'}
          </button>
        </div>

        {/* Chat messages */}
        <div className="flex-1 overflow-y-auto space-y-3 border rounded p-3 bg-white dark:bg-zinc-900">
          {messages.length === 0 && (
            <p className="text-sm text-zinc-500 text-center mt-4">
              {videoReady
                ? 'Ask a question about the video'
                : 'Load a video to start chatting'}
            </p>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${
                m.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded px-3 py-2 text-sm ${
                  m.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {isChatLoading && (
            <p className="text-sm text-zinc-400">Thinking…</p>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex gap-2 mt-3">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={
              videoReady
                ? 'Ask a question…'
                : 'Load a video first'
            }
            disabled={!videoReady || isChatLoading}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            className="flex-1 rounded border px-3 py-2"
          />
          <button
            onClick={handleSend}
            disabled={!videoReady || !input.trim() || isChatLoading}
            className="rounded bg-green-600 px-4 py-2 text-white disabled:bg-gray-400"
          >
            Send
          </button>
        </div>
      </div>
    </main>
  );
}
