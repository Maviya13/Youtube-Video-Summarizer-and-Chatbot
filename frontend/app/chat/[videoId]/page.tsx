'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import ChatBubble from '@/components/ChatBubble';

interface ChatItem {
  type: 'transcript' | 'summary' | 'notes' | 'question' | 'answer';
  content: string | string[];
  timestamp?: string; // Optional for notes with timestamps
}

interface VideoData {
  video_id: string;
  video_title: string;
  transcript: string;
  summary: string;
  notes: string[];
  chat_history: ChatItem[];
}

export default function ChatPage() {
  const { videoId } = useParams();
  const [videoData, setVideoData] = useState<VideoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [askingQuestion, setAskingQuestion] = useState(false);

  useEffect(() => {
    const fetchVideoData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://127.0.0.1:8000/chat/${videoId}`); // Assuming a GET endpoint for chat history
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to fetch video data');
        }
        const data: VideoData = await response.json();
        setVideoData(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (videoId) {
      fetchVideoData();
    }
  }, [videoId]);

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !videoId) return;

    setAskingQuestion(true);
    setError(null);

    try {
      const response = await fetch('http://127.0.0.1:8000/ask_question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `video_id=${encodeURIComponent(videoId as string)}&question=${encodeURIComponent(question)}`,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to ask question');
      }

      const data = await response.json();
      setVideoData(data);
      setQuestion(''); // Clear the input field
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAskingQuestion(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen">Loading chat...</div>;
  if (error) return <div className="text-red-500 text-center min-h-screen">Error: {error}</div>;
  if (!videoData) return <div className="text-gray-500 text-center min-h-screen">No video data found.</div>;

  return (
    <div className="flex flex-col h-screen">
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <h1 className="text-2xl font-bold text-center">Chat with {videoData.video_title || videoData.video_id}</h1>
      </header>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        <ChatBubble type="transcript" content={videoData.transcript} />
        {videoData.chat_history.map((item, index) => (
          <ChatBubble key={index} type={item.type} content={item.content} timestamp={item.timestamp} />
        ))}
      </div>
      <form onSubmit={handleAskQuestion} className="flex p-4 border-t border-gray-200 bg-white">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question..."
          required
          className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          style={{color: 'black'}}
        />
        <button
          type="submit"
          disabled={askingQuestion}
          className={`px-6 py-2 rounded-r-md text-white font-semibold transition-colors ${askingQuestion ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {askingQuestion ? 'Asking...' : 'Ask'}
        </button>
      </form>
    </div>
  );
}
