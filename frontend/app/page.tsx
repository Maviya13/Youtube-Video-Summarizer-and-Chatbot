'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [youtubeLink, setYoutubeLink] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/process_video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `youtube_link=${encodeURIComponent(youtubeLink)}`,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to process video');
      }

      const data = await response.json();
      router.push(`/chat/${data.video_id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold text-center text-blue-700 mb-6">YouTube AI Assistant</h1>
        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
          <label htmlFor="youtube_link" className="text-lg font-medium text-gray-700">YouTube Video URL:</label>
          <input
            type="text"
            id="youtube_link"
            value={youtubeLink}
            onChange={(e) => setYoutubeLink(e.target.value)}
            placeholder="Enter YouTube URL"
            required
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            style={{color: 'black'}}
          />
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 rounded-md text-white font-semibold transition-colors ${loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            {loading ? 'Processing...' : 'Process Video'}
          </button>
        </form>
        {error && <p className="text-red-500 mt-4 text-center">Error: {error}</p>}
      </div>
    </div>
  );
}
