const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const TOKEN_KEY = 'pheebemi_token';
const USERNAME_KEY = 'pheebemi_username';
const AUTH_EVENT = 'pheebemi:auth';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getUsername(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(USERNAME_KEY);
}

function setAuth(token: string, username: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USERNAME_KEY, username);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

/** Run `notify` whenever someone logs in or out, in this tab or another. */
export function onAuthChange(notify: () => void) {
  window.addEventListener(AUTH_EVENT, notify);
  window.addEventListener('storage', notify);
  return () => {
    window.removeEventListener(AUTH_EVENT, notify);
    window.removeEventListener('storage', notify);
  };
}

/** The server no longer accepts the saved login. */
export class SessionExpiredError extends Error {
  constructor() {
    super('Your login has ended. Log in again to continue.');
  }
}

/** Fetch as the signed-in user. A saved token only proves someone logged in
 *  once; if the server rejects it, forget it so the app sends them to log in. */
async function authFetch(path: string, init: RequestInit = {}) {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Token ${token}`);
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (res.status === 401) {
    // Don't undo a newer login that landed while this request was in flight.
    if (getToken() === token) logout();
    throw new SessionExpiredError();
  }
  return res;
}

async function readError(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return body?.error || '';
  } catch {
    return '';
  }
}

export async function signup(username: string, password: string) {
  const res = await fetch(`${API_BASE}/api/auth/signup/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error((await readError(res)) || 'Sign up failed');
  const data = (await res.json()) as { token: string; username: string };
  setAuth(data.token, data.username);
  return data;
}

export async function login(username: string, password: string) {
  const res = await fetch(`${API_BASE}/api/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error((await readError(res)) || 'Login failed');
  const data = (await res.json()) as { token: string; username: string };
  setAuth(data.token, data.username);
  return data;
}

export interface Message {
  id?: number;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}

export async function sendMessage(
  message: string,
  conversationId: string | null,
  regenerate = false,
) {
  const response = await authFetch('/api/chat/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, conversation_id: conversationId, regenerate }),
  });
  if (!response.ok) {
    let detail = '';
    try {
      const body = await response.json();
      detail = body?.error || '';
    } catch {
      /* non-JSON error body */
    }
    throw new Error(detail || `API error: ${response.status}`);
  }
  return response.json() as Promise<{ reply: string; conversation_id: string }>;
}

export async function getConversation(conversationId: string, before?: number, limit = 20) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (before != null) params.set('before', String(before));
  const res = await authFetch(`/api/conversations/${conversationId}/?${params}`);
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  return res.json() as Promise<{
    conversation_id: string | null;
    messages: Message[];
    has_more: boolean;
  }>;
}

export interface ConversationSummary {
  id: string;
  title: string;
  updated_at: string;
}

export async function listConversations() {
  const res = await authFetch('/api/conversations/');
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  return res.json() as Promise<ConversationSummary[]>;
}

export async function deleteConversation(conversationId: string) {
  const res = await authFetch(`/api/conversations/${conversationId}/`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    throw new Error(`API error: ${res.status}`);
  }
}

async function getJson(path: string) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const getAlphabet = () => getJson('/api/alphabet/');

export const getVocabulary = (category?: string) =>
  getJson(`/api/vocabulary/${category ? `?category=${encodeURIComponent(category)}` : ''}`);

export const getPhrases = () => getJson('/api/phrases/');

export const getNumbers = () => getJson('/api/numbers/');
