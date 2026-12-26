import ReactMarkdown, { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
  createdAt?: string;
}

const heading: Components['h3'] = ({ children }) => (
  <h3 className="mb-1.5 mt-4 font-display text-lg font-bold first:mt-0">{children}</h3>
);

// Bold is what Pheebemi uses for Jenjo words, so it gets the brand colour.
const mdComponents: Components = {
  p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-bold text-cobalt">{children}</strong>,
  code: ({ children }) => <code className="rounded-md bg-cobalt-soft px-1.5 py-0.5 font-sans font-bold">{children}</code>,
  pre: ({ children }) => <pre className="mb-3 overflow-x-auto rounded-xl bg-cobalt-soft p-3 last:mb-0">{children}</pre>,
  ul: ({ children }) => <ul className="mb-3 list-disc space-y-1.5 pl-6 marker:text-red last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1.5 pl-6 marker:font-bold marker:text-red last:mb-0">{children}</ol>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="font-bold text-cobalt underline underline-offset-2">
      {children}
    </a>
  ),
  h1: heading,
  h2: heading,
  h3: heading,
  blockquote: ({ children }) => <blockquote className="mb-3 rounded-xl bg-gold-soft px-4 py-3 last:mb-0">{children}</blockquote>,
  table: ({ children }) => (
    <div className="mb-3 overflow-x-auto last:mb-0">
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b-2 border-ink py-2 pr-4 font-bold">{children}</th>,
  td: ({ children }) => <td className="border-b border-line py-2 pr-4 align-top">{children}</td>,
};

export default function ChatBubble({ role, content, isError, createdAt }: ChatBubbleProps) {
  const isUser = role === 'user';
  const time = createdAt
    ? new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className={`mb-5 flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[88%] break-words px-5 py-3.5 text-lg leading-relaxed ${
          isUser
            ? 'whitespace-pre-wrap rounded-3xl rounded-br-md bg-cobalt text-white'
            : `rounded-3xl rounded-bl-md ${isError ? 'bg-red-soft' : 'bg-mist'}`
        }`}
      >
        {isUser ? (
          content
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
            {content}
          </ReactMarkdown>
        )}
      </div>
      {time && <span className="mt-1 px-2 text-sm text-muted">{time}</span>}
    </div>
  );
}
