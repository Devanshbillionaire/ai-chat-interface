// ─── App Constants ────────────────────────────────────────────────────────────

export const APP_NAME = 'AI Chat';
export const APP_VERSION = '1.0.0';

// ─── Storage Keys ─────────────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  CONVERSATIONS: 'ai_chat_conversations',
  SETTINGS: 'ai_chat_settings',
  THEME: 'ai_chat_theme',
  PINNED: 'ai_chat_pinned',
  FAVORITES: 'ai_chat_favorites',
};

// ─── Default Settings ─────────────────────────────────────────────────────────

export const DEFAULT_SETTINGS = {
  apiUrl: import.meta.env.VITE_API_URL || 'https://api.groq.com/openai/v1/chat/completions',
apiKey: import.meta.env.VITE_API_KEY || '',
  model: 'llama-3.1-8b-instant',
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1,
  systemPrompt: 'You are a helpful, harmless, and honest AI assistant.',
  streamingEnabled: true,
};

// ─── Models ───────────────────────────────────────────────────────────────────

export const MODELS = [
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B (Fastest)', provider: 'Groq' },
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Smart)', provider: 'Groq' },
  { id: 'openai/gpt-oss-20b', name: 'GPT-OSS 20B', provider: 'Groq' },
  { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B (Best)', provider: 'Groq' },
  { id: 'qwen/qwen3.6-27b', name: 'Qwen 3.6 27B', provider: 'Groq' },
  { id: 'meta-llama/llama-4-scout-17b-16e-instruct', name: 'Llama 4 Scout 17B', provider: 'Groq' },
  { id: 'deepseek-r1-distill-llama-70b', name: 'DeepSeek R1 70B', provider: 'Groq' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
  { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
];

// ─── Suggested Prompts ────────────────────────────────────────────────────────

export const SUGGESTED_PROMPTS = [
  { icon: '✍️', title: 'Write a cover letter', prompt: 'Help me write a professional cover letter for a software engineering position.' },
  { icon: '🐛', title: 'Debug my code', prompt: 'Help me debug this code and explain what went wrong.' },
  { icon: '🎨', title: 'Design ideas', prompt: 'Give me creative design ideas for a modern web application.' },
  { icon: '📚', title: 'Explain a concept', prompt: 'Explain how neural networks work in simple terms.' },
  { icon: '🌐', title: 'Translate text', prompt: 'Translate the following text to Spanish and explain any nuances.' },
  { icon: '📊', title: 'Data analysis', prompt: 'Help me analyze this dataset and identify key insights.' },
];

// ─── Keyboard Shortcuts ───────────────────────────────────────────────────────

export const SHORTCUTS = {
  SUBMIT: 'Enter',
  NEW_LINE: 'Shift+Enter',
  SEND: 'Ctrl+Enter',
  NEW_CHAT: 'Ctrl+Shift+O',
  SEARCH: 'Ctrl+K',
  ESCAPE: 'Escape',
  TOGGLE_SIDEBAR: 'Ctrl+B',
};

// ─── Message Roles ────────────────────────────────────────────────────────────

export const ROLES = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system',
};

// ─── Toast Types ──────────────────────────────────────────────────────────────

export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  INFO: 'info',
  WARNING: 'warning',
};

// ─── Theme ────────────────────────────────────────────────────────────────────

export const THEMES = {
  DARK: 'dark',
  LIGHT: 'light',
};

// ─── API Error Codes ──────────────────────────────────────────────────────────

export const API_ERRORS = {
  401: 'Invalid API key. Please check your settings.',
  403: 'Access forbidden. You may not have permission for this model.',
  404: 'API endpoint not found. Please check your API URL.',
  429: 'Rate limit exceeded. Please wait a moment and try again.',
  500: 'Server error. The AI service is experiencing issues.',
  503: 'Service unavailable. Please try again later.',
};
