import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react';
import { ChatInputBar } from './components/ChatInputBar';
import { ChatMessage } from './components/ChatMessage';
import { LanguageSelector } from './components/LanguageSelector';
import { LoginScreen } from './components/LoginScreen';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { VoiceOverlay } from './components/VoiceOverlay';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  DEFAULT_MODE_ID,
  getLocalizedAssistantMode,
  getLocalizedModes,
} from './data/guides';
import {
  DEFAULT_LANGUAGE,
  getLanguageOption,
  STRATEGIC_LANGUAGES,
  TRANSLATIONS,
} from './i18n/translations';
import {
  checkAiConnection,
  deriveConversationTitle,
  sendChatStream,
} from './services/aiService';
import { revokeGoogleSession, sanitizeHttpsUrl } from './services/authService';
import type {
  AssistantModeId,
  ChatAttachment,
  ChatMessageItem,
  ConnectionState,
  Conversation,
  LanguageCode,
  ThemeMode,
  UserProfile,
} from './types/chat';
import { processSelectedFiles } from './utils/fileAttachments';

const STORAGE_KEY = 'ilmn_assistant_conversations_v1';
const THEME_STORAGE_KEY = 'ilmn_assistant_theme_v1';
const PROFILE_STORAGE_KEY = 'ilmn_assistant_profile_v1';
const AUTH_STORAGE_KEY = 'ilmn_assistant_authenticated_v1';
const LANGUAGE_STORAGE_KEY = 'ilmn_assistant_language_v1';

const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Usuario ILMN',
  email: 'usuario@ilmn.ai',
  provider: 'Google',
};

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadSavedConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Conversation =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as Conversation).id === 'string' &&
        Array.isArray((item as Conversation).messages)
    );
  } catch {
    return [];
  }
}

function loadSavedTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function loadSavedProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (
      parsed &&
      typeof parsed.name === 'string' &&
      typeof parsed.email === 'string' &&
      (parsed.provider === 'Google' ||
        parsed.provider === 'GitHub' ||
        parsed.provider === 'LinkedIn' ||
        parsed.provider === 'ILMN')
    ) {
      return {
        name: parsed.name,
        email: parsed.email,
        picture: sanitizeHttpsUrl(parsed.picture),
        provider: parsed.provider,
      };
    }
    return DEFAULT_USER_PROFILE;
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

function loadAuthenticatedState(): boolean {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw === 'true';
  } catch {
    return false;
  }
}

function loadSavedLanguage(): LanguageCode {
  try {
    const raw = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw && STRATEGIC_LANGUAGES.some((l) => l.code === raw)) {
      return raw as LanguageCode;
    }
    return DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function stripHeavyAttachmentData(conversations: Conversation[]): Conversation[] {
  return conversations.map((conv) => ({
    ...conv,
    messages: conv.messages.map((msg) => ({
      ...msg,
      attachments: msg.attachments?.map((att) => ({
        id: att.id,
        name: att.name,
        mimeType: att.mimeType,
        size: att.size,
        kind: att.kind,
      })),
    })),
  }));
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadSavedTheme());
  const [language, setLanguage] = useState<LanguageCode>(() => loadSavedLanguage());
  const [userProfile, setUserProfile] = useState<UserProfile>(() => loadSavedProfile());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    loadAuthenticatedState()
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadSavedConversations()
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [selectedModeId, setSelectedModeId] = useState<AssistantModeId>(DEFAULT_MODE_ID);
  const [inputValue, setInputValue] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [isVoiceModeOpen, setIsVoiceModeOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] = useState(false);
  const [connectionState, setConnectionState] = useState<ConnectionState>('checking');

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[language];
  const currentLanguageOption = useMemo(() => getLanguageOption(language), [language]);
  const localizedModes = useMemo(() => getLocalizedModes(language), [language]);

  // Sincronización de tema oscuro/claro en <html> y localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignora si el almacenamiento está bloqueado
    }
  }, [theme]);

  // Sincronización de idioma en <html lang="..."> y localStorage
  useEffect(() => {
    document.documentElement.lang = currentLanguageOption.htmlLang;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignora si el almacenamiento está bloqueado
    }
  }, [language, currentLanguageOption.htmlLang]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(userProfile));
    } catch {
      // Ignora si el almacenamiento está bloqueado
    }
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, isAuthenticated ? 'true' : 'false');
    } catch {
      // Ignora si el almacenamiento está bloqueado
    }
  }, [isAuthenticated]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  const activeMode = useMemo(() => {
    const modeId = activeConversation?.modeId ?? selectedModeId;
    return getLocalizedAssistantMode(modeId, language);
  }, [activeConversation?.modeId, selectedModeId, language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(stripHeavyAttachmentData(conversations))
        );
      } catch {
        // Ignora si el almacenamiento está bloqueado
      }
    }
  }, [conversations]);

  const verifyConnection = useCallback(async () => {
    const result = await checkAiConnection();
    setConnectionState(result.online ? 'online' : 'offline');
  }, []);

  useEffect(() => {
    void verifyConnection();

    const handleOnline = () => {
      setConnectionState('checking');
      void verifyConnection();
    };
    const handleOffline = () => {
      setConnectionState('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    const intervalId = window.setInterval(() => {
      void verifyConnection();
    }, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.clearInterval(intervalId);
    };
  }, [verifyConnection]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeConversation?.messages.length, activeConversation?.messages.at(-1)?.content]);

  const handleStopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
  }, []);

  const handleNewChat = useCallback(() => {
    if (isStreaming) {
      handleStopStreaming();
    }
    setActiveConversationId(null);
    setInputValue('');
    setPendingAttachments([]);
    setAttachmentError(null);
  }, [handleStopStreaming, isStreaming]);

  const handleDeleteConversation = useCallback(
    (id: string) => {
      if (id === activeConversationId && isStreaming) {
        handleStopStreaming();
      }
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    },
    [activeConversationId, handleStopStreaming, isStreaming]
  );

  const handleClearHistory = useCallback(() => {
    if (isStreaming) {
      handleStopStreaming();
    }
    setConversations([]);
    setActiveConversationId(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignora errores de almacenamiento
    }
  }, [handleStopStreaming, isStreaming]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleSignOutOrSwitch = useCallback(() => {
    if (isStreaming) {
      handleStopStreaming();
    }
    revokeGoogleSession();
    setIsSettingsOpen(false);
    setIsMobileSidebarOpen(false);
    setIsAuthenticated(false);
  }, [handleStopStreaming, isStreaming]);

  const handleSignIn = useCallback((profile: UserProfile) => {
    setUserProfile(profile);
    setIsAuthenticated(true);
  }, []);

  const handleSelectMode = useCallback(
    (modeId: AssistantModeId) => {
      setSelectedModeId(modeId);
      if (activeConversationId) {
        const mode = getLocalizedAssistantMode(modeId, language);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversationId
              ? { ...c, modeId, guideLabel: mode.label }
              : c
          )
        );
      }
    },
    [activeConversationId, language]
  );

  const handleAddFiles = useCallback(async (files: FileList | File[]) => {
    setAttachmentError(null);
    const result = await processSelectedFiles(files);
    if (result.errors.length > 0) {
      setAttachmentError(result.errors.join(' '));
    }
    if (result.attachments.length > 0) {
      setPendingAttachments((prev) => [...prev, ...result.attachments].slice(0, 6));
    }
  }, []);

  const handleRemoveAttachment = useCallback((id: string) => {
    setPendingAttachments((prev) => prev.filter((att) => att.id !== id));
  }, []);

  const handleVoiceComplete = useCallback((transcribedText: string) => {
    setIsVoiceModeOpen(false);
    if (!transcribedText.trim()) {
      return;
    }
    setInputValue((prev) => {
      const existing = prev.trim();
      return existing ? `${existing} ${transcribedText}` : transcribedText;
    });
  }, []);

  const sendMessage = useCallback(
    async (
      rawText: string,
      options?: {
        attachments?: ChatAttachment[];
        modeId?: AssistantModeId;
      }
    ) => {
      const text = rawText.trim();
      const attachmentsToSend = options?.attachments ?? [];
      if ((!text && attachmentsToSend.length === 0) || isStreaming) return;

      const currentMode = getLocalizedAssistantMode(
        options?.modeId ?? activeConversation?.modeId ?? selectedModeId,
        language
      );
      const now = new Date().toISOString();
      const userMsg: ChatMessageItem = {
        id: createId(),
        role: 'user',
        content: text,
        createdAt: now,
        attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined,
      };
      const assistantMsgId = createId();
      const assistantPlaceholder: ChatMessageItem = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        createdAt: now,
      };

      let targetConversationId = activeConversationId;
      let historyForRequest: Pick<ChatMessageItem, 'role' | 'content' | 'attachments'>[] = [];

      if (!targetConversationId) {
        const newId = createId();
        targetConversationId = newId;
        const newConversation: Conversation = {
          id: newId,
          title: deriveConversationTitle(
            text,
            attachmentsToSend.map((a) => a.name)
          ),
          modeId: currentMode.id,
          guideLabel: currentMode.label,
          createdAt: now,
          updatedAt: now,
          messages: [userMsg, assistantPlaceholder],
        };
        historyForRequest = [
          {
            role: 'user',
            content: text,
            attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined,
          },
        ];
        setConversations((prev) => [newConversation, ...prev]);
        setActiveConversationId(newId);
      } else {
        const existing = conversations.find((c) => c.id === targetConversationId);
        const priorMessages = (existing?.messages ?? []).filter((m) => !m.isError);
        historyForRequest = [
          ...priorMessages.map((m) => ({
            role: m.role,
            content: m.content,
            attachments: m.attachments,
          })),
          {
            role: 'user',
            content: text,
            attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined,
          },
        ];

        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConversationId
              ? {
                  ...c,
                  modeId: currentMode.id,
                  guideLabel: currentMode.label,
                  updatedAt: now,
                  messages: [...c.messages, userMsg, assistantPlaceholder],
                }
              : c
          )
        );
      }

      setInputValue('');
      setPendingAttachments([]);
      setAttachmentError(null);
      setIsStreaming(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        await sendChatStream({
          messages: historyForRequest,
          guideContext: `${currentMode.systemContext}\n${currentLanguageOption.aiLanguageInstruction}`,
          signal: controller.signal,
          onDelta: (chunk) => {
            setConversations((prev) =>
              prev.map((c) => {
                if (c.id !== targetConversationId) return c;
                return {
                  ...c,
                  updatedAt: new Date().toISOString(),
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId ? { ...m, content: m.content + chunk } : m
                  ),
                };
              })
            );
          },
        });
        setConnectionState('online');
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== targetConversationId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId && !m.content.trim()
                    ? { ...m, content: t.stoppedNotice }
                    : m
                ),
              };
            })
          );
        } else {
          const errorMessage =
            err instanceof Error
              ? err.message
              : 'No se pudo completar la respuesta. Verifica tu conexión e inténtalo de nuevo.';
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== targetConversationId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, content: errorMessage, isError: true }
                    : m
                ),
              };
            })
          );
          void verifyConnection();
        }
      } finally {
        abortControllerRef.current = null;
        setIsStreaming(false);
      }
    },
    [
      activeConversation?.modeId,
      activeConversationId,
      conversations,
      currentLanguageOption.aiLanguageInstruction,
      isStreaming,
      language,
      selectedModeId,
      t.stoppedNotice,
      verifyConnection,
    ]
  );

  const handleRetryLast = useCallback(() => {
    if (!activeConversation || isStreaming) return;
    const msgs = activeConversation.messages;
    const lastErrorIdx = msgs.findIndex((m) => m.isError);
    if (lastErrorIdx === -1) return;

    const lastUserMessage = [...msgs]
      .slice(0, lastErrorIdx)
      .reverse()
      .find((m) => m.role === 'user');
    if (!lastUserMessage) return;

    const cleanedMessages = msgs.slice(0, lastErrorIdx - 1);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id ? { ...c, messages: cleanedMessages } : c
      )
    );

    void sendMessage(lastUserMessage.content, {
      attachments: lastUserMessage.attachments,
      modeId: activeConversation.modeId,
    });
  }, [activeConversation, isStreaming, sendMessage]);

  if (!isAuthenticated) {
    return (
      <LoginScreen
        initialProfile={userProfile}
        language={language}
        onSelectLanguage={setLanguage}
        onSignIn={handleSignIn}
      />
    );
  }

  return (
    <div className="relative flex h-[100dvh] w-full overflow-hidden bg-white text-black dark:bg-black dark:text-white">
      {/* Barra lateral izquierda */}
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        isDesktopCollapsed={isDesktopSidebarCollapsed}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        user={userProfile}
        onNewChat={handleNewChat}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(id) => {
          if (isStreaming) handleStopStreaming();
          setActiveConversationId(id);
        }}
        onDeleteConversation={handleDeleteConversation}
        onOpenSettings={() => setIsSettingsOpen(true)}
        t={t}
        locale={currentLanguageOption.htmlLang}
      />

      {/* Área principal */}
      <div className="relative flex min-w-0 flex-1 flex-col bg-white dark:bg-black">
        {/* Cabecera compacta superior */}
        <header className="relative z-40 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-black/10 bg-white px-3 dark:border-white/[0.08] dark:bg-black sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Menu"
              className="conic-glow-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] lg:hidden"
            >
              <Menu className="h-5 w-5 text-black dark:text-white" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setIsDesktopSidebarCollapsed((prev) => !prev)}
              aria-label="Toggle sidebar"
              className="conic-glow-btn hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] lg:inline-flex"
            >
              {isDesktopSidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
              )}
            </button>

            <span className="truncate font-display text-sm font-semibold text-black dark:text-white">
              {activeConversation ? activeConversation.title : 'ILMN ASSISTANT'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {activeConversation && (
              <button
                type="button"
                onClick={handleNewChat}
                className="conic-glow-btn inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
              >
                <Plus className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
                <span className="hidden sm:inline">{t.newShort}</span>
              </button>
            )}
            <LanguageSelector language={language} onSelectLanguage={setLanguage} />
          </div>
        </header>

        {/* Zona de conversación o pantalla de bienvenida limpia */}
        <main className="relative z-10 flex-1 overflow-y-auto bg-white dark:bg-black">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <div className="flex min-h-full flex-col">
              <WelcomeScreen subtitle={t.welcomeSubtitle} />
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-3 py-6 sm:px-6 sm:py-8">
              {activeConversation.messages.map((msg, index) => {
                const isLast = index === activeConversation.messages.length - 1;
                return (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    isStreaming={isStreaming && isLast && msg.role === 'assistant'}
                    onRetry={msg.isError ? handleRetryLast : undefined}
                    t={t}
                    locale={currentLanguageOption.htmlLang}
                  />
                );
              })}
              <div ref={messagesEndRef} className="h-2" />
            </div>
          )}
        </main>

        {/* Barra inferior fija con Conic Glow y selector de modos */}
        <ChatInputBar
          value={inputValue}
          onChange={setInputValue}
          attachments={pendingAttachments}
          onAddFiles={(files) => {
            void handleAddFiles(files);
          }}
          onRemoveAttachment={handleRemoveAttachment}
          attachmentError={attachmentError}
          onDismissAttachmentError={() => setAttachmentError(null)}
          modes={localizedModes}
          activeMode={activeMode}
          onSelectMode={handleSelectMode}
          onOpenVoiceMode={() => setIsVoiceModeOpen(true)}
          onSubmit={() => {
            void sendMessage(inputValue, { attachments: pendingAttachments });
          }}
          onStop={handleStopStreaming}
          isStreaming={isStreaming}
          connectionState={connectionState}
          t={t}
        />
      </div>

      {/* Modal flotante de Configuración */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        user={userProfile}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        conversationCount={conversations.length}
        onClearHistory={handleClearHistory}
        onSwitchAccount={handleSignOutOrSwitch}
        onSignOut={handleSignOutOrSwitch}
        t={t}
      />

      {/* Modo de voz interactivo */}
      <VoiceOverlay
        isOpen={isVoiceModeOpen}
        onClose={() => setIsVoiceModeOpen(false)}
        onComplete={handleVoiceComplete}
        t={t}
        speechLang={currentLanguageOption.htmlLang}
      />
    </div>
  );
}
