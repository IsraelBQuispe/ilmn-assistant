import { useEffect, useState } from 'react';
import { Check, LogOut, Moon, RefreshCw, Sun, Trash2, User, X } from 'lucide-react';
import type { UiTranslations } from '../i18n/translations';
import { sanitizeHttpsUrl } from '../services/authService';
import type { ThemeMode, UserProfile } from '../types/chat';
import { ProviderBadgeIcon } from './ProviderBadgeIcon';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  conversationCount: number;
  onClearHistory: () => void;
  onSwitchAccount: () => void;
  onSignOut: () => void;
  t: UiTranslations;
}

export function SettingsModal({
  isOpen,
  onClose,
  user,
  theme,
  onToggleTheme,
  conversationCount,
  onClearHistory,
  onSwitchAccount,
  onSignOut,
  t,
}: SettingsModalProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const safeAvatarUrl = sanitizeHttpsUrl(user.picture);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user.picture]);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      setClearedNotice(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const isDark = theme === 'dark';

  const handleConfirmClear = () => {
    onClearHistory();
    setConfirmClear(false);
    setClearedNotice(true);
    window.setTimeout(() => setClearedNotice(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="conic-glow-menu w-full max-w-md rounded-3xl p-5 sm:p-6"
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between gap-3 pb-4">
          <h2
            id="settings-modal-title"
            className="font-display text-lg font-semibold text-black dark:text-white"
          >
            {t.settingsTitle}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="conic-glow-btn inline-flex h-10 w-10 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
          >
            <X className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5">
          {/* a) Cuenta Vinculada */}
          <section aria-labelledby="settings-account-heading" className="space-y-2.5">
            <h3
              id="settings-account-heading"
              className="font-display text-xs font-semibold tracking-wide text-zinc-600 dark:text-[#A1A1AA]"
            >
              {t.linkedAccount}
            </h3>

            <div className="conic-glow-capsule rounded-2xl p-3.5">
              <div className="flex items-center gap-3">
                <div className="conic-glow-btn flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full">
                  {safeAvatarUrl && !avatarFailed ? (
                    <img
                      src={safeAvatarUrl}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-5 w-5 text-black dark:text-white" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-semibold text-black dark:text-white">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    {user.email}
                  </p>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-black dark:text-white">
                    <ProviderBadgeIcon provider={user.provider} className="h-3.5 w-3.5" />
                    <span>
                      {t.connectedWith} {user.provider}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3.5">
                <button
                  type="button"
                  onClick={onSwitchAccount}
                  className="conic-glow-btn flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
                  <span>{t.switchAccount}</span>
                </button>
              </div>
            </div>
          </section>

          {/* b) Apariencia (Interruptor Tema Oscuro / Tema Claro) */}
          <section aria-labelledby="settings-appearance-heading" className="space-y-2.5">
            <h3
              id="settings-appearance-heading"
              className="font-display text-xs font-semibold tracking-wide text-zinc-600 dark:text-[#A1A1AA]"
            >
              {t.appearance}
            </h3>

            <div className="conic-glow-capsule flex items-center justify-between gap-4 rounded-2xl px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {isDark ? (
                  <Moon className="h-4.5 w-4.5 shrink-0 text-white" aria-hidden="true" />
                ) : (
                  <Sun className="h-4.5 w-4.5 shrink-0 text-black" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-black dark:text-white">
                    {isDark ? t.darkMode : t.lightMode}
                  </p>
                  <p className="truncate text-xs text-zinc-600 dark:text-[#A1A1AA]">
                    {isDark ? t.darkModeDesc : t.lightModeDesc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label={isDark ? t.lightMode : t.darkMode}
                onClick={onToggleTheme}
                className="conic-glow-btn relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-5 w-5 rounded-full bg-black transition-transform duration-200 dark:bg-white ${
                    isDark ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* c) Gestión de Datos */}
          <section aria-labelledby="settings-data-heading" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3
                id="settings-data-heading"
                className="font-display text-xs font-semibold tracking-wide text-zinc-600 dark:text-[#A1A1AA]"
              >
                {t.dataManagement}
              </h3>
              <span className="font-mono text-[11px] tabular-nums text-zinc-600 dark:text-[#A1A1AA]">
                {conversationCount}{' '}
                {conversationCount === 1 ? t.consultationSingular : t.consultationPlural}
              </span>
            </div>

            {confirmClear ? (
              <div className="conic-glow-capsule flex items-center justify-between gap-2 rounded-2xl p-2.5">
                <span className="px-2 text-xs font-medium text-black dark:text-white">
                  {t.confirmClearQuestion}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="conic-glow-btn min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClear}
                    className="conic-glow-btn min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                  >
                    {t.confirm}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={conversationCount === 0}
                className="conic-glow-btn flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
              >
                {clearedNotice ? (
                  <>
                    <Check className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
                    <span>{t.historyCleared}</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
                    <span>{t.clearHistory}</span>
                  </>
                )}
              </button>
            )}
          </section>

          {/* d) Acción de Salida */}
          <div className="pt-1">
            <button
              type="button"
              onClick={onSignOut}
              className="conic-glow-btn flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 font-display text-sm font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
            >
              <LogOut className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
