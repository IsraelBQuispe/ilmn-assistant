import type { UserProfile } from '../types/chat';

export const GOOGLE_CLIENT_ID = '522526873950-qsdnu2to7asq8c3poe9vboiorpmmbit9.apps.googleusercontent.com';

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const GOOGLE_USERINFO_ENDPOINT = 'https://www.googleapis.com/oauth2/v3/userinfo';
const GOOGLE_OAUTH_SCOPES =
  'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email';

export type GoogleAuthErrorCode =
  | 'CLIENT_ID_NOT_CONFIGURED'
  | 'GSI_LOAD_FAILED'
  | 'POPUP_CANCELLED'
  | 'TOKEN_FAILED'
  | 'USERINFO_FAILED';

export class GoogleAuthError extends Error {
  readonly code: GoogleAuthErrorCode;

  constructor(code: GoogleAuthErrorCode, message: string) {
    super(message);
    this.name = 'GoogleAuthError';
    this.code = code;
  }
}

interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClientError {
  type?: string;
  message?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
}

interface GoogleOAuth2Namespace {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    prompt?: string;
    callback: (response: GoogleTokenResponse) => void | Promise<void>;
    error_callback?: (error: GoogleTokenClientError) => void;
  }) => GoogleTokenClient;
  revoke: (token: string, done?: () => void) => void;
}

interface GoogleAccountsNamespace {
  oauth2?: GoogleOAuth2Namespace;
}

declare global {
  interface Window {
    google?: {
      accounts?: GoogleAccountsNamespace;
    };
  }
}

interface GoogleUserInfoResponse {
  sub?: string;
  name?: string;
  given_name?: string;
  email?: string;
  picture?: string;
}

// Mantiene el token de acceso únicamente en memoria (nunca en localStorage ni sessionStorage)
let inMemoryAccessToken: string | null = null;
let gsiLoadPromise: Promise<void> | null = null;

export function getResolvedGoogleClientId(): string {
  const envClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();
  if (envClientId) {
    return envClientId;
  }
  return GOOGLE_CLIENT_ID.trim();
}

export function isGoogleClientConfigured(): boolean {
  const clientId = getResolvedGoogleClientId();
  return Boolean(clientId) && clientId !== 'PEGA_AQUI_TU_CLIENT_ID';
}

export function sanitizeHttpsUrl(rawUrl?: string): string | undefined {
  if (!rawUrl || typeof rawUrl !== 'string') return undefined;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

function loadGoogleIdentityScript(): Promise<void> {
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (gsiLoadPromise) {
    return gsiLoadPromise;
  }

  gsiLoadPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${GSI_SCRIPT_SRC}"]`
    );

    const checkReady = () => {
      if (window.google?.accounts?.oauth2) {
        resolve();
        return true;
      }
      return false;
    };

    if (existingScript) {
      if (checkReady()) return;

      const onLoad = () => {
        if (checkReady()) return;
        gsiLoadPromise = null;
        reject(new GoogleAuthError('GSI_LOAD_FAILED', 'Google Identity Services no está disponible.'));
      };
      const onError = () => {
        gsiLoadPromise = null;
        reject(new GoogleAuthError('GSI_LOAD_FAILED', 'No se pudo cargar Google Identity Services.'));
      };

      existingScript.addEventListener('load', onLoad, { once: true });
      existingScript.addEventListener('error', onError, { once: true });

      // Si el script ya terminó de cargar antes de adjuntar el listener
      window.setTimeout(() => {
        if (window.google?.accounts?.oauth2) {
          resolve();
        }
      }, 250);
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (checkReady()) return;
      gsiLoadPromise = null;
      reject(new GoogleAuthError('GSI_LOAD_FAILED', 'Google Identity Services no se inicializó.'));
    };
    script.onerror = () => {
      gsiLoadPromise = null;
      reject(new GoogleAuthError('GSI_LOAD_FAILED', 'No se pudo cargar el script de Google OAuth.'));
    };
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}

async function fetchGoogleUserProfile(accessToken: string): Promise<UserProfile> {
  const response = await fetch(GOOGLE_USERINFO_ENDPOINT, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new GoogleAuthError(
      'USERINFO_FAILED',
      `Google userinfo respondió con estado ${response.status}.`
    );
  }

  const data = (await response.json()) as GoogleUserInfoResponse;
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const name =
    (typeof data.name === 'string' && data.name.trim()) ||
    (typeof data.given_name === 'string' && data.given_name.trim()) ||
    (email ? email.split('@')[0] : '');

  if (!email || !name) {
    throw new GoogleAuthError(
      'USERINFO_FAILED',
      'La respuesta de Google no incluyó nombre o correo electrónico.'
    );
  }

  return {
    name,
    email,
    picture: sanitizeHttpsUrl(data.picture),
    provider: 'Google',
  };
}

export async function signInWithGoogle(): Promise<UserProfile> {
  if (!isGoogleClientConfigured()) {
    throw new GoogleAuthError(
      'CLIENT_ID_NOT_CONFIGURED',
      'Configura tu GOOGLE_CLIENT_ID en src/services/authService.ts para autenticar con Google.'
    );
  }

  await loadGoogleIdentityScript();

  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new GoogleAuthError(
      'GSI_LOAD_FAILED',
      'El cliente oficial de Google OAuth 2.0 no está disponible.'
    );
  }

  const clientId = getResolvedGoogleClientId();

  return new Promise<UserProfile>((resolve, reject) => {
    let settled = false;

    const finishError = (err: GoogleAuthError) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    const tokenClient = oauth2.initTokenClient({
      client_id: clientId,
      scope: GOOGLE_OAUTH_SCOPES,
      prompt: 'select_account',
      callback: async (tokenResponse) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          finishError(
            new GoogleAuthError(
              'TOKEN_FAILED',
              tokenResponse.error_description ||
                tokenResponse.error ||
                'No se recibió un token de acceso válido de Google.'
            )
          );
          return;
        }

        inMemoryAccessToken = tokenResponse.access_token;

        try {
          const profile = await fetchGoogleUserProfile(tokenResponse.access_token);
          if (!settled) {
            settled = true;
            resolve(profile);
          }
        } catch (err) {
          inMemoryAccessToken = null;
          finishError(
            err instanceof GoogleAuthError
              ? err
              : new GoogleAuthError('USERINFO_FAILED', 'No se pudo obtener el perfil de Google.')
          );
        }
      },
      error_callback: (err) => {
        const type = err?.type ?? '';
        if (type === 'popup_closed' || type === 'popup_failed_to_open') {
          finishError(
            new GoogleAuthError(
              'POPUP_CANCELLED',
              'La ventana de Google se cerró o fue bloqueada antes de completar el acceso.'
            )
          );
          return;
        }
        finishError(
          new GoogleAuthError(
            'TOKEN_FAILED',
            err?.message || 'Error al solicitar acceso OAuth 2.0 con Google.'
          )
        );
      },
    });

    tokenClient.requestAccessToken({ prompt: 'select_account' });
  });
}

export function revokeGoogleSession(): void {
  const token = inMemoryAccessToken;
  inMemoryAccessToken = null;

  if (token && window.google?.accounts?.oauth2?.revoke) {
    try {
      window.google.accounts.oauth2.revoke(token);
    } catch {
      // Ignora errores de revocación si la sesión ya expiró
    }
  }
}
