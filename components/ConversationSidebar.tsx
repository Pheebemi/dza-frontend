'use client';

import { ConversationSummary } from '@/lib/api';

interface Props {
  conversations: ConversationSummary[];
  activeId: string | null;
  open: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

function relativeTime(iso: string): string {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString();
}

export default function ConversationSidebar({
  conversations,
  activeId,
  open,
  onClose,
  onSelect,
  onNew,
  onDelete,
}: Props) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-ink/50 lg:hidden" onClick={onClose} />}

      <aside
        aria-label="Your chats"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-mist transition-[transform,visibility] duration-300 lg:visible lg:static lg:z-auto lg:translate-x-0 lg:border-r lg:border-line ${
          open ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2 p-3">
          <button
            onClick={onNew}
            className="flex-1 rounded-2xl bg-cobalt px-4 py-3 font-bold text-white transition-colors hover:bg-cobalt-deep"
          >
            New chat
          </button>
          <button onClick={onClose} aria-label="Close your chats" className="rounded-xl p-2.5 hover:bg-line lg:hidden">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav className="thin-scroll flex-1 overflow-y-auto px-3 pb-4">
          {conversations.length === 0 ? (
            <p className="px-2 py-4 text-muted">Your chats are saved here once you send a message.</p>
          ) : (
            <ul className="space-y-1">
              {conversations.map((c) => {
                const active = c.id === activeId;
                return (
                  <li key={c.id} className="group relative">
                    <button
                      onClick={() => onSelect(c.id)}
                      aria-current={active ? 'true' : undefined}
                      className={`w-full rounded-xl py-2.5 pl-3 pr-11 text-left transition-colors ${
                        active ? 'bg-gold' : 'hover:bg-line'
                      }`}
                    >
                      <span className="block truncate font-bold">{c.title}</span>
                      <span className={`text-sm ${active ? '' : 'text-muted'}`}>{relativeTime(c.updated_at)}</span>
                    </button>
                    <button
                      onClick={() => onDelete(c.id)}
                      aria-label={`Delete “${c.title}”`}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-2 opacity-0 transition-opacity hover:bg-red hover:text-white focus:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M5 7h14M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>
      </aside>
    </>
  );
}
