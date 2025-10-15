import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatBubbleProps {
  type: 'transcript' | 'summary' | 'notes' | 'question' | 'answer';
  content: string | string[];
  timestamp?: string;
}

export default function ChatBubble({ type, content, timestamp }: ChatBubbleProps) {
  const bubbleClasses = {
    transcript: 'bg-gray-200 text-gray-800',
    summary: 'bg-blue-100 text-blue-800',
    notes: 'bg-green-100 text-green-800',
    question: 'bg-blue-500 text-white self-end',
    answer: 'bg-gray-300 text-gray-800 self-start',
  };

  const titleMap = {
    transcript: 'Video Transcript',
    summary: 'Video Summary',
    notes: 'Key Notes',
    question: 'You asked:',
    answer: 'AI Assistant:',
  };

  return (
    <div className={`p-4 rounded-lg shadow-md max-w-[80%] ${bubbleClasses[type]} ${type === 'question' ? 'ml-auto' : 'mr-auto'}`}>
      <h3 className="font-bold mb-1">{titleMap[type]}</h3>
      {typeof content === 'string' ? (
        <div className="prose max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        </div>
      ) : (
        <ul className="list-disc list-inside">
          {content.map((item, index) => (
            <li key={index}>
              <div className="prose max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {item}
                </ReactMarkdown>
              </div>
            </li>
          ))}
        </ul>
      )}
      {timestamp && <p className="text-xs text-gray-500 mt-1">{timestamp}</p>}
    </div>
  );
}
