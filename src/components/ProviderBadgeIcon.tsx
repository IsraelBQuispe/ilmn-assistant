import { ShieldCheck } from 'lucide-react';
import type { AuthProvider } from '../types/chat';

interface ProviderBadgeIconProps {
  provider: AuthProvider;
  className?: string;
}

export function ProviderBadgeIcon({
  provider,
  className = 'h-4 w-4 shrink-0',
}: ProviderBadgeIconProps) {
  if (provider === 'Google') {
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        aria-hidden="true"
        fill="none"
      >
        <path
          d="M21.805 12.23c0-.68-.06-1.36-.185-2.02H12v3.83h5.505a4.705 4.705 0 0 1-2.04 3.09v2.56h3.305c1.935-1.78 3.035-4.405 3.035-7.46Z"
          fill="#4285F4"
        />
        <path
          d="M12 22c2.755 0 5.075-.91 6.765-2.46l-3.305-2.56c-.915.615-2.09.98-3.46.98-2.665 0-4.92-1.8-5.725-4.22H2.86v2.64A10 10 0 0 0 12 22Z"
          fill="#34A853"
        />
        <path
          d="M6.275 13.74A5.99 5.99 0 0 1 5.955 12c0-.605.115-1.19.32-1.74V7.62H2.86A9.99 9.99 0 0 0 2 12c0 1.61.385 3.135 1.06 4.38l3.215-2.64Z"
          fill="#FBBC05"
        />
        <path
          d="M12 6.04c1.5 0 2.845.515 3.905 1.53l2.925-2.925C17.07 2.99 14.755 2 12 2a10 10 0 0 0-9.14 5.62l3.415 2.64C7.08 7.84 9.335 6.04 12 6.04Z"
          fill="#EA4335"
        />
      </svg>
    );
  }

  if (provider === 'GitHub') {
    return (
      <svg
        viewBox="0 0 24 24"
        className={`${className} text-black dark:text-white`}
        aria-hidden="true"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
        />
      </svg>
    );
  }

  if (provider === 'LinkedIn') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
        <path
          d="M7.5 10v7.5M7.5 6.8v.2M11 17.5V10h2.8v1.1c.5-.7 1.4-1.3 2.6-1.3 2 0 3.1 1.3 3.1 3.6v4.1h-2.8v-3.7c0-1-.4-1.6-1.3-1.6-.9 0-1.6.6-1.6 1.7v3.6H11Z"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <ShieldCheck
      className={`${className} text-black dark:text-white`}
      aria-hidden="true"
    />
  );
}
