import { useEffect, useState } from 'react';
import { MessageSquare, Plus, Settings, Trash2, User, X } from 'lucide-react';
import type { UiTranslations } from '../i18n/translations';
import { sanitizeHttpsUrl } from '../services/authService';
import type { Conversation, UserProfile } from '../types/chat';
import { ProviderBadgeIcon } from './ProviderBadgeIcon';

interface SidebarProps {
  isMobileOpen: boolean;
  isDesktopCollapsed: boolean;
  onCloseMobile: () => void;
  user: UserProfile;
  onNewChat: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onOpenSettings: () => void;
  t: UiTranslations;
  locale: string;
}

function formatConversationMeta(
  isoDate: string,
  count: number,
  locale: string,
  t: UiTranslations
): string {
  const unit = count === 1 ? t.messageSingular : t.messagePlural;
  try {
    const d = new Date(isoDate);
    const formatted = new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
    }).format(d);
    return `${formatted} · ${count} ${unit}`;
  } catch {
    return `${count} ${unit}`;
  }
}

export function Sidebar({
  isMobileOpen,
  isDesktopCollapsed,
  onCloseMobile,
  user,
  onNewChat,
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onOpenSettings,
  t,
  locale,
}: SidebarProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const safeAvatarUrl = sanitizeHttpsUrl(user.picture);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user.picture]);

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm transition-opacity lg:hidden"
        />
      )}

      <aside
        aria-label="Perfil, historial y configuración"
        className={`fixed inset-y-0 left-0 z-50 flex w-[288px] flex-col border-r border-black/10 bg-white text-black transition-transform duration-200 ease-out dark:border-white/[0.1] dark:bg-black dark:text-white lg:static lg:z-auto ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDesktopCollapsed ? 'lg:hidden' : 'lg:translate-x-0'}`}
      >
        {/* Cabecera limpia de barra lateral */}
        <div className="flex items-center justify-between gap-3 border-b border-black/10 px-4 py-3.5 dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5 truncate">
            <span className="font-display text-sm font-bold tracking-[0.06em] text-black dark:text-white">
              ILMN
            </span>
            <span className="text-xs text-zinc-400 dark:text-[#52525B]" aria-hidden="true">
              ·
            </span>
            <span className="truncate text-xs font-medium text-zinc-600 dark:text-[#A1A1AA]">
              Assistant
            </span>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú lateral"
            className="conic-glow-btn inline-flex h-10 w-10 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] lg:hidden"
          >
            <X className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
          </button>
        </div>

        {/* Tarjeta compacta de Perfil del Usuario encima de + Nueva consulta */}
        <div className="px-4 pt-4">
          <div
            className="conic-glow-capsule flex items-center gap-3 rounded-2xl px-3.5 py-3"
            title={user.email}
          >
            <div className="conic-glow-btn flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
              {safeAvatarUrl && !avatarFailed ? (
                <img
                  src={safeAvatarUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-4.5 w-4.5 text-black dark:text-white" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-semibold text-black dark:text-white">
                {user.name}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-600 dark:text-[#A1A1AA]">
                <ProviderBadgeIcon provider={user.provider} className="h-3.5 w-3.5" />
                <span className="truncate">{user.provider}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Botón + Nueva consulta */}
        <div className="px-4 pt-3.5 pb-4">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="conic-glow-btn conic-glow-primary flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 font-display text-sm font-semibold text-black dark:text-white active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
          >
            <Plus className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
            <span>{t.newConsultation}</span>
          </button>
        </div>

        <hr className="mx-4 border-black/10 dark:border-white/[0.08]" />

        {/* Historial limpio de conversaciones */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <section aria-labelledby="history-heading">
            <div className="flex items-center justify-between px-1 pb-3">
              <h2
                id="history-heading"
                className="font-display text-xs font-semibold tracking-wide text-zinc-600 dark:text-[#A1A1AA]"
              >
                {t.historyTitle}
              </h2>
              {conversations.length > 0 && (
                <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-[#71717A]">
                  {conversations.length}
                </span>
              )}
            </div>

            {conversations.length === 0 ? (
              <p className="px-1 py-2 text-xs leading-relaxed text-zinc-500 dark:text-[#71717A]">
                {t.historyEmpty}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {conversations.map((conv) => {
                  const isActive = conv.id === activeConversationId;
                  return (
                    <li key={conv.id} className="group relative flex items-center">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConversation(conv.id);
                          onCloseMobile();
                        }}
                        className={`conic-glow-btn flex min-h-[46px] w-full items-start gap-2.5 rounded-2xl px-3.5 py-2.5 pr-11 text-left text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                          isActive ? 'conic-glow-active' : ''
                        }`}
                      >
                        <MessageSquare
                          className="mt-1 h-3.5 w-3.5 shrink-0 text-black dark:text-white"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-black dark:text-white">
                            {conv.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
                            {formatConversationMeta(conv.updatedAt, conv.messages.length, locale, t)}
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteConversation(conv.id);
                        }}
                        aria-label={conv.title}
                        className="conic-glow-btn absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-black opacity-100 dark:text-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] lg:opacity-0 lg:group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Botón fijo de Configuración en la parte inferior */}
        <div className="shrink-0 border-t border-black/10 p-4 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobile();
            }}
            className="conic-glow-btn flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-full px-4 py-2.5 font-display text-sm font-semibold text-black dark:text-white active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
          >
            <Settings className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
            <span>{t.settingsTitle}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
