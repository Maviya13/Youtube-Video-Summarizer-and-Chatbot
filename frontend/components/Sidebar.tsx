'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface VideoInfo {
  video_id: string;
  video_title: string;
}

export default function Sidebar() {
  const [videos, setVideos] = useState<VideoInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/videos'); // Corrected to fetch from /videos endpoint
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Failed to fetch video list');
        }
        const data: VideoInfo[] = await response.json();
        setVideos(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col p-4 shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-center text-blue-300">Video Chats</h2>
      <nav className="flex-1 overflow-y-auto">
        {loading && <p className="text-gray-400 text-center">Loading videos...</p>}
        {error && <p className="text-red-400 text-center">Error: {error}</p>}
        {!loading && videos.length === 0 && <p className="text-gray-400 text-center">No videos yet.</p>}
        <ul className="space-y-2">
          {videos.map((video) => (
            <li key={video.video_id}>
              <Link
                href={`/chat/${video.video_id}`}
                className={`block p-3 rounded-md transition-colors
                  ${pathname === `/chat/${video.video_id}` ? 'bg-blue-700' : 'hover:bg-gray-700'}`}
              >
                {video.video_title || video.video_id}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto border-t border-gray-700 pt-4">
        <Link
          href="/"
          className={`block p-3 rounded-md bg-blue-600 hover:bg-blue-700 text-center font-semibold`}
        >
          Process New Video
        </Link>
      </div>
    </div>
  );
}
