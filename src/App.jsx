import React, { useState, useCallback, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { ChatProvider } from './context/ChatContext.jsx';
import { useChat } from './context/ChatContext.jsx';
import { useOnlineStatus } from './hooks/useOnlineStatus.js';
import { useKeyboard } from './hooks/useKeyboard.js';
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import Toast from './components/Toast.jsx';
import './styles/globals.css';
import './styles/variables.css';
import './styles/components.css';
import './App.css';

/* ─── Inner layout (needs ChatContext) ────────────────────────────────────── */
const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { createConversation } = useChat();
  const isOnline = useOnlineStatus();
  const [wasOffline, setWasOffline] = useState(false);

  const toggleSidebar = useCallback(() => setSidebarOpen((p) => !p), []);
  const openSettings  = useCallback(() => setSettingsOpen(true),  []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  // Auto-close sidebar on mobile when resizing up
  useEffect(() => {
    const handler = () => {
      if (window.innerWidth >= 768) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // Track offline → online transitions
  useEffect(() => {
    if (!isOnline) setWasOffline(true);
  }, [isOnline]);

  // Global keyboard shortcuts
  useKeyboard([
    { key: 'b',  ctrl: true,                    callback: toggleSidebar    },
    { key: 'k',  ctrl: true,                    callback: () => setSidebarOpen(true) },
    { key: 'O',  ctrl: true, shift: true,       callback: createConversation },
    { key: ',',  ctrl: true,                    callback: openSettings      },
  ]);

  return (
    <div className="app">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenSettings={openSettings}
      />

      <div className={`app__main ${sidebarOpen ? 'app__main--sidebar-open' : ''}`}>
        {/* Offline banner */}
        {!isOnline && (
          <div className="app__offline-banner" role="alert">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="1" y1="1" x2="23" y2="23"/>
              <path d="M16.72 11.06A10.94 10.94 0 0119 12.55M5 12.55a10.94 10.94 0 015.17-2.39M10.71 5.05A16 16 0 0122.56 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11a6 6 0 016.95 0M12 20h.01"/>
            </svg>
            You are offline — responses may not work until connection is restored.
          </div>
        )}

        <Navbar onToggleSidebar={toggleSidebar} onOpenSettings={openSettings} />
        <ChatWindow />
      </div>

      <SettingsModal isOpen={settingsOpen} onClose={closeSettings} />
      <Toast />
    </div>
  );
};

/* ─── Root app with all providers ─────────────────────────────────────────── */
const App = () => (
  <ThemeProvider>
    <ToastProvider>
      <SettingsProvider>
        <ChatProvider>
          <Layout />
        </ChatProvider>
      </SettingsProvider>
    </ToastProvider>
  </ThemeProvider>
);

export default App;
