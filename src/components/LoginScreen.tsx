import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { GoogleAuthError, signInWithGoogle } from '../services/authService';
import type { AuthProvider, LanguageCode, UserProfile } from '../types/chat';
import { IlmnLogo } from './IlmnLogo';
import { LanguageSelector } from './LanguageSelector';
import { ProviderBadgeIcon } from './ProviderBadgeIcon';

interface LoginScreenProps {
  initialProfile?: UserProfile | null;
  language: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
  onSignIn: (profile: UserProfile) => void;
}

type AuthTab = 'signin' | 'create';

function deriveDisplayName(identifier: string, fallback = 'Usuario ILMN'): string {
  const cleaned = identifier.trim();
  if (!cleaned) return fallback;
  if (cleaned.includes('@')) {
    const localPart = cleaned.split('@')[0]?.trim();
    if (!localPart) return fallback;
    return localPart
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return cleaned;
}

function deriveEmail(identifier: string, fallbackEmail: string): string {
  const cleaned = identifier.trim();
  if (cleaned.includes('@')) return cleaned;
  if (cleaned) {
    const slug = cleaned
      .toLowerCase()
      .replace(/\s+/g, '.')
      .replace(/[^a-z0-9._-]/g, '');
    return slug ? `${slug}@ilmn.ai` : fallbackEmail;
  }
  return fallbackEmail;
}

export function LoginScreen({
  initialProfile,
  language,
  onSelectLanguage,
  onSignIn,
}: LoginScreenProps) {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<AuthTab>('signin');
  const [identifier, setIdentifier] = useState(() =>
    initialProfile?.email && initialProfile.email !== 'usuario@ilmn.ai'
      ? initialProfile.email
      : ''
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setValidationError(t.loginValidationError);
      return;
    }
    setValidationError(null);
    onSignIn({
      name: deriveDisplayName(identifier),
      email: deriveEmail(identifier, 'usuario@ilmn.ai'),
      provider: 'ILMN',
    });
  };

  const handleGoogleSignIn = async () => {
    if (isGoogleLoading) return;
    setValidationError(null);
    setIsGoogleLoading(true);
    try {
      const realGoogleProfile = await signInWithGoogle();
      onSignIn(realGoogleProfile);
    } catch (err) {
      if (err instanceof GoogleAuthError) {
        if (err.code === 'CLIENT_ID_NOT_CONFIGURED') {
          setValidationError(t.loginGoogleMissingClientId);
        } else if (err.code === 'POPUP_CANCELLED') {
          setValidationError(t.loginGoogleCancelled);
        } else {
          setValidationError(t.loginGoogleError);
        }
      } else {
        setValidationError(t.loginGoogleError);
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleProviderSignIn = (provider: AuthProvider, fallbackEmail: string) => {
    if (provider === 'Google') {
      void handleGoogleSignIn();
      return;
    }
    setValidationError(null);
    onSignIn({
      name: deriveDisplayName(identifier),
      email: deriveEmail(identifier, fallbackEmail),
      provider,
    });
  };

  const providerButtons: {
    id: AuthProvider;
    label: string;
    fallbackEmail: string;
  }[] = [
    {
      id: 'Google',
      label: isGoogleLoading ? t.loginGoogleLoading : t.loginContinueGoogle,
      fallbackEmail: '',
    },
    {
      id: 'LinkedIn',
      label: t.loginContinueLinkedIn,
      fallbackEmail: 'perfil.ilmn@linkedin.com',
    },
    {
      id: 'GitHub',
      label: t.loginContinueGitHub,
      fallbackEmail: 'dev.ilmn@users.noreply.github.com',
    },
  ];

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col bg-white text-black dark:bg-black dark:text-white">
      {/* Selector de Idiomas Estratégicos Global en esquina superior derecha */}
      <header className="relative z-40 flex w-full shrink-0 items-center justify-end px-4 pt-4 sm:px-8 sm:pt-6">
        <LanguageSelector language={language} onSelectLanguage={onSelectLanguage} />
      </header>

      {/* Contenedor adaptativo: Split Screen en PC/Laptop, Vertical Centrado en Celular/Tablet */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-8 sm:px-8 lg:py-12">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Lado Izquierdo (PC) / Parte Superior (Móvil): Identidad de Marca */}
          <section className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="conic-glow-capsule inline-flex h-24 w-24 items-center justify-center rounded-3xl p-3 sm:h-28 sm:w-28">
              <IlmnLogo className="h-full w-full text-black dark:text-white" />
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-black [text-wrap:balance] dark:text-white sm:text-5xl lg:text-6xl">
              ILMN ASSISTANT
            </h1>

            <p className="mt-4 max-w-md font-display text-base leading-relaxed font-medium tracking-wide text-zinc-700 dark:text-[#D4D4D8] sm:text-lg">
              {t.motto}
            </p>
          </section>

          {/* Lado Derecho (PC) / Parte Inferior (Móvil): Tarjeta única de acceso */}
          <section className="flex w-full justify-center lg:justify-end">
            <div className="conic-glow-capsule w-full max-w-md rounded-3xl p-6 sm:p-8">
              {/* Pestañas: Iniciar sesión / Crear cuenta */}
              <div className="grid grid-cols-2 gap-2.5" role="tablist" aria-label={t.loginTabSignIn}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'signin'}
                  onClick={() => {
                    setActiveTab('signin');
                    setValidationError(null);
                  }}
                  className={`conic-glow-btn min-h-[44px] rounded-full px-4 py-2 font-display text-xs font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] sm:text-sm ${
                    activeTab === 'signin' ? 'conic-glow-active' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {t.loginTabSignIn}
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'create'}
                  onClick={() => {
                    setActiveTab('create');
                    setValidationError(null);
                  }}
                  className={`conic-glow-btn min-h-[44px] rounded-full px-4 py-2 font-display text-xs font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] sm:text-sm ${
                    activeTab === 'create' ? 'conic-glow-active' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {t.loginTabCreate}
                </button>
              </div>

              {/* Formulario de credenciales */}
              <form onSubmit={handleFormSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-[#D4D4D8]"
                  >
                    {t.loginIdentifierLabel}
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder={t.loginIdentifierPlaceholder}
                    className="conic-glow-capsule h-11 w-full rounded-2xl px-4 text-sm text-black placeholder-zinc-400 focus:outline-none dark:text-white dark:placeholder-white/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-[#D4D4D8]"
                  >
                    {t.loginPasswordLabel}
                  </label>
                  <div className="conic-glow-capsule flex h-11 w-full items-center rounded-2xl pr-1.5 pl-4">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={activeTab === 'create' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      placeholder={t.loginPasswordPlaceholder}
                      className="h-full min-w-0 flex-1 bg-transparent text-sm text-black placeholder-zinc-400 focus:outline-none dark:text-white dark:placeholder-white/40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t.loginHidePassword : t.loginShowPassword}
                      className="conic-glow-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4 text-black dark:text-white" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {validationError && (
                  <p role="alert" className="text-xs leading-relaxed font-medium text-[#FF007F]">
                    {validationError}
                  </p>
                )}

                <button
                  type="submit"
                  className="conic-glow-btn conic-glow-primary mt-1 flex min-h-[48px] w-full items-center justify-center rounded-full px-5 py-2.5 font-display text-sm font-semibold text-black active:scale-[0.99] dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                >
                  {activeTab === 'signin' ? t.loginSubmitSignIn : t.loginSubmitCreate}
                </button>
              </form>

              {/* Divisor limpio */}
              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-black/15 dark:bg-white/15" aria-hidden="true" />
                <span className="text-center text-xs font-medium text-zinc-500 dark:text-[#A1A1AA]">
                  {t.loginDivider}
                </span>
                <span className="h-px flex-1 bg-black/15 dark:bg-white/15" aria-hidden="true" />
              </div>

              {/* Tres botones apilados con iconos oficiales */}
              <div className="space-y-3">
                {providerButtons.map((p) => {
                  const isDisabled = p.id === 'Google' && isGoogleLoading;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleProviderSignIn(p.id, p.fallbackEmail)}
                      className="conic-glow-btn flex min-h-[46px] w-full items-center justify-center gap-3 rounded-full px-5 py-2.5 font-display text-sm font-semibold text-black active:scale-[0.99] dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                    >
                      {p.id === 'Google' && isGoogleLoading ? (
                        <Loader2
                          className="h-4.5 w-4.5 shrink-0 animate-spin text-black dark:text-white"
                          aria-hidden="true"
                        />
                      ) : (
                        <ProviderBadgeIcon provider={p.id} className="h-4.5 w-4.5 shrink-0" />
                      )}
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
