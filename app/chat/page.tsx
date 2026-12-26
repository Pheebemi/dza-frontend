'use client';

import { useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ChatBubble from '@/components/ChatBubble';
import ChatInput from '@/components/ChatInput';
import ConversationSidebar from '@/components/ConversationSidebar';
import { SoloStage } from '@/components/three';
import type { Subject } from '@/components/three/SoloScene';
import {
  sendMessage,
  getConversation,
  listConversations,
  deleteConversation,
  getToken,
  onAuthChange,
  SessionExpiredError,
  ConversationSummary,
  Message,
} from '@/lib/api';

const STORAGE_KEY = 'pheebemi_conversation_id';

const ASK_KEY = 'pheebemi_ask';

// Always messages[0]; shown as the empty state rather than as a bubble.
const WELCOME: Message = { role: 'assistant', content: '' };

// ə, the vowel in "Səko", is Pheebemi's face.
const FACE: Subject = { kind: 'text', text: 'ə', color: '#1b44d8', side: '#f7b51b' };

const SUGGESTIONS = [
  'How do I say hello?',
  'Teach me to count to five',
  'What does "Mɨng" mean?',
];

type UiMessage = Message & { isError?: boolean };

/** A question handed over from another page (/chat?ask=…), kept across login. */
function takeQuestion() {
  const fromUrl = new URLSearchParams(window.location.search).get('ask');
  return fromUrl ?? sessionStorage.getItem(ASK_KEY) ?? '';
}

export default function ChatPage() {
  const router = useRouter();
  const token = useSyncExternalStore(onAuthChange, getToken, () => null);
  // The chats loaded with this token; proves the server accepts it.
  const [session, setSession] = useState<{ token: string; chats: ConversationSummary[] } | null>(null);

  // No login, or one the server has just rejected: go and log in.
  useEffect(() => {
    if (getToken()) return;
    const question = takeQuestion();
    if (question) sessionStorage.setItem(ASK_KEY, question);
    router.replace('/login');
  }, [router, token]);

  // Check the login before showing the chat, by loading the chat list with it.
  useEffect(() => {
    if (!token) return;
    let live = true;
    listConversations()
      .catch((err): ConversationSummary[] => {
        if (err instanceof SessionExpiredError) throw err;
        return []; // server unreachable: that doesn't mean they're logged out
      })
      .then((chats) => live && setSession({ token, chats }))
      .catch(() => {}); // rejected: the token is gone, so the effect above redirects
    return () => {
      live = false;
    };
  }, [token]);

  if (token && session?.token === token) return <ChatRoom key={token} initialChats={session.chats} />;

  return (
    <div className="flex h-dvh flex-col">
      <Navbar />
      <p role="status" className="flex flex-1 items-center justify-center gap-3 text-lg text-muted">
        <span className="h-6 w-6 animate-spin rounded-full border-4 border-line border-t-cobalt" />
        Opening your chats…
      </p>
    </div>
  );
}

function ChatRoom({ initialChats }: { initialChats: ConversationSummary[] }) {
  const [draft] = useState(takeQuestion);
  const [messages, setMessages] = useState<UiMessage[]>([WELCOME]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState(initialChats);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(() => localStorage.getItem(STORAGE_KEY) !== null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const skipAutoScroll = useRef(false);
  const instantScroll = useRef(false);
  const typeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Typewriter: reveal the assistant reply progressively (~1s regardless of length).
  const animateReply = useCallback((fullText: string) => {
    setStreaming(true);
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: '', created_at: new Date().toISOString() },
    ]);
    const total = fullText.length;
    const chunk = Math.max(2, Math.ceil(total / 60));
    let i = 0;
    const tick = () => {
      i = Math.min(total, i + chunk);
      setMessages((prev) => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        if (last && last.role === 'assistant') {
          copy[copy.length - 1] = { ...last, content: fullText.slice(0, i) };
        }
        return copy;
      });
      if (i < total) {
        typeTimer.current = setTimeout(tick, 16);
      } else {
        setStreaming(false);
      }
    };
    tick();
  }, []);

  // Clear any in-flight typewriter on unmount.
  useEffect(() => () => {
    if (typeTimer.current) clearTimeout(typeTimer.current);
  }, []);

  const refreshList = useCallback(() => {
    listConversations()
      .then(setConversations)
      .catch(() => {});
  }, []);

  // The question now lives in the input; don't fill it in again on reload.
  useEffect(() => {
    sessionStorage.removeItem(ASK_KEY);
    if (window.location.search) window.history.replaceState(null, '', '/chat');
  }, []);

  // Resume a saved conversation on first load.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    getConversation(saved)
      .then((data) => {
        if (data.messages.length > 0) {
          setConversationId(saved);
          instantScroll.current = true;
          setMessages([WELCOME, ...data.messages]);
          setHasMore(data.has_more);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      })
      .catch(() => {
        /* backend unreachable — keep the welcome screen, don't wipe the id */
      })
      .finally(() => setRestoring(false));
  }, []);

  useEffect(() => {
    // Don't yank to the bottom when we just prepended older messages.
    if (skipAutoScroll.current) {
      skipAutoScroll.current = false;
      return;
    }
    // Jump instantly on first load/open; smooth-scroll for new messages after.
    const behavior = instantScroll.current ? 'auto' : 'smooth';
    instantScroll.current = false;
    bottomRef.current?.scrollIntoView({ behavior });
  }, [messages, loading]);

  // Load the previous batch when the user scrolls near the top.
  const loadOlder = useCallback(async () => {
    if (loadingOlder || !hasMore || !conversationId) return;
    const firstReal = messages.find((m) => m.id != null);
    if (!firstReal?.id) return;
    setLoadingOlder(true);
    const el = scrollRef.current;
    const prevHeight = el?.scrollHeight ?? 0;
    try {
      const data = await getConversation(conversationId, firstReal.id);
      skipAutoScroll.current = true;
      setMessages((prev) => [prev[0], ...data.messages, ...prev.slice(1)]);
      setHasMore(data.has_more);
      // keep the viewport anchored on the message the user was reading
      requestAnimationFrame(() => {
        if (el) el.scrollTop = el.scrollHeight - prevHeight;
      });
    } catch {
      /* ignore */
    } finally {
      setLoadingOlder(false);
    }
  }, [loadingOlder, hasMore, conversationId, messages]);

  const handleScroll = () => {
    if (scrollRef.current && scrollRef.current.scrollTop < 80) loadOlder();
  };

  const runTurn = async (text: string, regenerate: boolean) => {
    setLoading(true);
    const isNew = !conversationId;
    try {
      const data = await sendMessage(text, conversationId, regenerate);
      if (isNew) {
        setConversationId(data.conversation_id);
        localStorage.setItem(STORAGE_KEY, data.conversation_id);
      }
      refreshList();
      animateReply(data.reply);
    } catch (err) {
      if (err instanceof SessionExpiredError) {
        // On the way to the login page: keep what they wrote for afterwards.
        sessionStorage.setItem(ASK_KEY, text);
        return;
      }
      const content =
        err instanceof Error && err.message
          ? err.message
          : 'Sorry, something went wrong. Please check the backend is running.';
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content, isError: true, created_at: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: text, created_at: new Date().toISOString() },
    ]);
    runTurn(text, false);
  };

  const handleRetry = () => {
    if (loading) return;
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;
    const last = messages[messages.length - 1];
    const lastWasError = last?.role === 'assistant' && last.isError === true;
    // Drop the trailing assistant message (the error or the previous answer).
    setMessages((prev) => {
      const copy = [...prev];
      if (copy[copy.length - 1]?.role === 'assistant') copy.pop();
      return copy;
    });
    // If the previous answer succeeded it was saved server-side → ask the
    // backend to replace it (regenerate). If it errored, nothing was saved → resend.
    runTurn(lastUser.content, !lastWasError);
  };

  const handleNewChat = () => {
    localStorage.removeItem(STORAGE_KEY);
    setConversationId(null);
    setMessages([WELCOME]);
    setHasMore(false);
    setSidebarOpen(false);
  };

  const handleSelect = async (id: string) => {
    setSidebarOpen(false);
    if (id === conversationId) return;
    try {
      const data = await getConversation(id);
      setConversationId(id);
      localStorage.setItem(STORAGE_KEY, id);
      instantScroll.current = true;
      setMessages([WELCOME, ...data.messages]);
      setHasMore(data.has_more);
    } catch {
      /* ignore */
    }
  };

  const handleDelete = async (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    try {
      await deleteConversation(id);
    } catch {
      refreshList(); // restore on failure
    }
    if (id === conversationId) handleNewChat();
  };

  const empty = messages.length === 1 && !loading && !restoring;
  const last = messages[messages.length - 1];
  const canRetry = !loading && !streaming && messages.length > 1 && last.role === 'assistant';

  return (
    <div className="flex h-dvh flex-col bg-paper">
      <Navbar />

      <div className="flex flex-1 overflow-hidden">
        <ConversationSidebar
          conversations={conversations}
          activeId={conversationId}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onSelect={handleSelect}
          onNew={handleNewChat}
          onDelete={handleDelete}
        />

        <main className="flex min-w-0 flex-1 flex-col">
          {/* Pheebemi: the 3D letter spins while it thinks. */}
          <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-4 sm:px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open your chats"
              className="-ml-1.5 rounded-xl p-2 hover:bg-cobalt-soft lg:hidden"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
            {!empty && (
              <div className="h-12 w-12 shrink-0">
                <SoloStage subject={FACE} busy={loading} close />
              </div>
            )}
            <p className="font-display font-bold">Pheebemi</p>
            <p role="status" className="text-muted">
              {loading ? 'Thinking…' : ''}
            </p>
          </div>

          <div ref={scrollRef} onScroll={handleScroll} className="thin-scroll flex-1 overflow-y-auto">
            {empty ? (
              <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center px-4 py-8 text-center">
                <div className="h-52 w-full max-w-sm cursor-grab touch-pan-y active:cursor-grabbing sm:h-64">
                  <SoloStage subject={FACE} />
                </div>
                <h1 className="mt-2 font-display text-3xl font-black sm:text-4xl">Səko! What shall we say?</h1>
                <p className="mt-3 max-w-md text-lg text-muted">
                  Write in English to learn it in Jenjo, or write in Jenjo to have it explained.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSend(s)}
                      className="rounded-xl bg-gold-soft px-4 py-2.5 font-bold transition-colors hover:bg-gold"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
                {restoring && <p className="py-10 text-center text-muted">Opening your last chat…</p>}
                {(loadingOlder || hasMore) && (
                  <p className="mb-4 text-center text-sm text-muted">
                    {loadingOlder ? 'Loading earlier messages…' : 'Scroll up for earlier messages'}
                  </p>
                )}

                {messages.slice(1).map((msg) => (
                  <ChatBubble
                    key={msg.id ?? `local-${msg.role}-${msg.created_at}`}
                    role={msg.role}
                    content={msg.content}
                    isError={msg.isError}
                    createdAt={msg.created_at}
                  />
                ))}

                {canRetry && (
                  <button
                    onClick={handleRetry}
                    className="mb-4 rounded-xl px-3 py-1.5 font-bold text-cobalt hover:bg-cobalt-soft"
                  >
                    {last && 'isError' in last && last.isError ? 'Try again' : 'Answer again'}
                  </button>
                )}

                {loading && (
                  <div className="mb-4 flex w-fit gap-1.5 rounded-3xl rounded-bl-md bg-mist px-5 py-5" aria-hidden="true">
                    <span className="typing-dot h-2.5 w-2.5 rounded-full bg-red" />
                    <span className="typing-dot h-2.5 w-2.5 rounded-full bg-gold [animation-delay:150ms]" />
                    <span className="typing-dot h-2.5 w-2.5 rounded-full bg-leaf [animation-delay:300ms]" />
                  </div>
                )}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-line">
            <div className="mx-auto max-w-3xl sm:px-3">
              <ChatInput onSend={handleSend} disabled={loading || streaming} initialValue={draft} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
