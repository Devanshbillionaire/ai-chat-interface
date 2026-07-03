# AI Chat Interface

A modern, production-ready AI chat interface built with React + Vite. Designed to feel like ChatGPT meets Claude — dark glassmorphism aesthetic, streaming responses, full conversation management, and a complete settings panel.

![AI Chat Interface](https://via.placeholder.com/1200x630/0d0d0f/7c6ff7?text=AI+Chat+Interface)

---

## ✨ Features

### Chat
- 💬 Real-time **streaming** responses (SSE)
- ✋ **Stop generation** at any time
- 🔄 **Regenerate** the last response
- 📋 Copy individual messages or code blocks
- 🗑️ Delete individual messages
- 📊 Word count, character count, token estimate

### Conversations
- 📂 Full conversation **history** with local storage persistence
- ✏️ **Rename** conversations inline
- 📌 **Pin** important chats
- ⭐ **Favorite** chats
- 🔍 **Search** across all conversations
- 📤 **Export** conversations as JSON
- 📥 **Import** conversations from JSON
- 🗑️ Delete individual or all conversations
- 📅 Grouped by date (Today, Yesterday, Last 7 days…)

### Markdown & Code
- 📝 Full **Markdown rendering** (GFM)
- 🌈 **Syntax highlighting** via highlight.js (30+ languages)
- 📋 **Copy code** button per code block
- 📊 Tables, blockquotes, lists, headings

### UI / UX
- 🌙 **Dark** and ☀️ **Light** themes with persistence
- 📱 **Mobile responsive** with slide-in sidebar
- ⌨️ **Keyboard shortcuts** (see below)
- 🔔 **Toast notifications** for all actions
- 🟢 **Online/Offline** connection status indicator
- 🎨 Glassmorphism design with smooth animations
- ♿ ARIA labels & keyboard navigation

### Settings
- 🔑 API Key configuration (shown/hidden toggle)
- 🌐 Custom API endpoint (any OpenAI-compatible API)
- 🤖 Model selector (GPT-4o, GPT-3.5, Claude, etc.)
- 🎛️ Temperature, Max Tokens, Top P sliders
- 💬 System prompt editor
- 🔌 Connection test button
- ♻️ Reset to defaults

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Enter` | Send message |
| `Shift + Enter` | New line in input |
| `Escape` | Stop generating |
| `Ctrl + B` | Toggle sidebar |
| `Ctrl + K` | Open search |
| `Ctrl + Shift + O` | New chat |
| `Ctrl + ,` | Open settings |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- An OpenAI-compatible API key

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/ai-chat-interface.git
cd ai-chat-interface

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
```

### Configuration

Edit `.env`:

```env
VITE_API_URL=https://api.openai.com/v1/chat/completions
VITE_API_KEY=sk-your-key-here
```

> **Note:** You can also configure the API key in the Settings modal at runtime — it's stored in localStorage.

### Running locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for production

```bash
npm run build
```

Output goes to `dist/`.

---

## ☁️ Deploying to Vercel

### Option 1: Vercel CLI

```bash
npm i -g vercel
vercel
```

### Option 2: Vercel Dashboard

1. Push your repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your repository
4. Add environment variables:
   - `VITE_API_URL`
   - `VITE_API_KEY`
5. Click Deploy

> The `vercel.json` file handles SPA routing automatically.

---

## 🌐 Compatible APIs

Any OpenAI-compatible API endpoint works:

| Provider | URL |
|---|---|
| OpenAI | `https://api.openai.com/v1/chat/completions` |
| Groq | `https://api.groq.com/openai/v1/chat/completions` |
| Together AI | `https://api.together.xyz/v1/chat/completions` |
| OpenRouter | `https://openrouter.ai/api/v1/chat/completions` |
| Ollama (local) | `http://localhost:11434/v1/chat/completions` |

---

## 📁 Folder Structure

```
src/
├── components/          # All React components
│   ├── ui/              # Reusable primitives (Modal, Dropdown, Spinner)
│   ├── Avatar.jsx
│   ├── ChatInput.jsx
│   ├── ChatWindow.jsx
│   ├── CodeBlock.jsx
│   ├── ConversationItem.jsx
│   ├── MarkdownRenderer.jsx
│   ├── MessageBubble.jsx
│   ├── Navbar.jsx
│   ├── SearchBar.jsx
│   ├── SettingsModal.jsx
│   ├── Sidebar.jsx
│   ├── ThemeToggle.jsx
│   ├── Toast.jsx
│   ├── TypingIndicator.jsx
│   └── WelcomeScreen.jsx
├── context/             # React Context providers
│   ├── ChatContext.jsx
│   ├── SettingsContext.jsx
│   ├── ThemeContext.jsx
│   └── ToastContext.jsx
├── hooks/               # Custom React hooks
│   ├── useAutoScroll.js
│   ├── useKeyboard.js
│   ├── useLocalStorage.js
│   └── useOnlineStatus.js
├── services/
│   └── api.js           # All API logic (streaming + non-streaming)
├── constants/
│   └── index.js         # App-wide constants
├── utils/
│   └── index.js         # Helper functions
├── styles/
│   ├── globals.css      # Reset, animations, utilities
│   ├── variables.css    # Design tokens (dark + light themes)
│   └── components.css   # Shared component styles
├── App.jsx
└── main.jsx
```

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Framework | React 18 + Vite 5 |
| Styling | Plain CSS (CSS Variables, no framework) |
| Markdown | marked.js |
| Syntax Highlighting | highlight.js |
| Sanitization | DOMPurify |
| State | React Context API + custom hooks |
| Storage | localStorage |
| Deployment | Vercel |

---

## 🎨 Customization

### Change the accent color

In `src/styles/variables.css`, update:
```css
--accent-primary: #7c6ff7;        /* Main purple */
--accent-secondary: #06b6d4;      /* Cyan accent */
```

### Add a new model

In `src/constants/index.js`, add to `MODELS`:
```js
{ id: 'your-model-id', name: 'Display Name', provider: 'Provider' }
```

### Add suggested prompts

In `src/constants/index.js`, add to `SUGGESTED_PROMPTS`:
```js
{ icon: '🚀', title: 'Your title', prompt: 'Your prompt text here.' }
```

---

## 🔮 Future Improvements

- [ ] Multi-modal support (image uploads)
- [ ] Voice input / text-to-speech
- [ ] Conversation sharing via URL
- [ ] Plugin / tool calling UI
- [ ] Multiple API keys / profiles
- [ ] Prompt templates library
- [ ] Token usage tracking & billing dashboard
- [ ] PWA support (offline mode)
- [ ] i18n / multi-language support

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 👤 Author

Built with ❤️ by [Devansh Kumar](https://github.com/Devanshbillionaire)

- GitHub: [@Devanshbillionaire](https://github.com/Devanshbillionaire)
- LinkedIn: [devansh-kumar](https://www.linkedin.com/in/devansh-kumar-964273323/)
