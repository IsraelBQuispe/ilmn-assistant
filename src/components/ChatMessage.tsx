import { useState } from 'react';
import { AlertCircle, Check, Copy, FileText, RotateCcw } from 'lucide-react';
import type { UiTranslations } from '../i18n/translations';
import type { ChatMessageItem } from '../types/chat';
import { formatFileSize } from '../utils/fileAttachments';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatMessageProps {
  message: ChatMessageItem;
  isStreaming?: boolean;
  onRetry?: () => void;
  t: UiTranslations;
  locale: string;
}

function formatTime(isoDate: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

export function ChatMessage({ message, isStreaming = false, onRetry, t, locale }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopyFull = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignora si el navegador bloquea el portapapeles
    }
  };

  if (isUser) {
    const attachments = message.attachments ?? [];

    return (
      <div className="flex justify-end">
        <div className="conic-glow-capsule max-w-[88%] rounded-2xl px-4 py-3 text-black dark:text-white sm:max-w-[76%] sm:px-5 sm:py-3.5">
          {attachments.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-2">
              {attachments.map((att) =>
                att.kind === 'image' && att.previewUrl ? (
                  <div
                    key={att.id}
                    className="overflow-hidden rounded-xl border border-black/15 bg-white dark:border-white/[0.14] dark:bg-black"
                  >
                    <img
                      src={att.previewUrl}
                      alt={att.name}
                      className="max-h-44 max-w-[220px] object-cover"
                    />
                  </div>
                ) : (
                  <div
                    key={att.id}
                    className="flex items-center gap-2 rounded-xl border border-black/12 bg-zinc-50 px-3 py-2 text-xs dark:border-white/[0.12] dark:bg-black"
                  >
                    <FileText
                      className="h-3.5 w-3.5 shrink-0 text-black dark:text-white"
                      aria-hidden="true"
                    />
                    <span className="max-w-[160px] truncate font-medium text-black dark:text-white">
                      {att.name}
                    </span>
                    <span className="text-[11px] tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
                      {formatFileSize(att.size)}
                    </span>
                  </div>
                )
              )}
            </div>
          )}

          {message.content && (
            <p className="whitespace-pre-wrap text-[15px] leading-[1.6] tracking-[0.005em] text-black dark:text-white">
              {message.content}
            </p>
          )}
          <div className="mt-1.5 flex justify-end text-[11px] tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
            {formatTime(message.createdAt, locale)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <div
        aria-hidden="true"
        className="conic-glow-btn mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-[11px] font-bold tracking-wider text-black dark:text-white"
      >
        IL
      </div>

      <div className="min-w-0 flex-1 rounded-2xl border border-black/12 bg-white px-4 py-3.5 text-black dark:border-white/[0.1] dark:bg-black dark:text-white sm:px-6 sm:py-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-[#A1A1AA]">
            <span className="font-display font-semibold text-black dark:text-white">
              ILMN Assistant
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatTime(message.createdAt, locale)}</span>
          </div>

          {!isStreaming && message.content.trim().length > 0 && !message.isError && (
            <button
              type="button"
              onClick={handleCopyFull}
              aria-label={copied ? t.copied : t.copy}
              className="conic-glow-btn inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.copy}</span>
                </>
              )}
            </button>
          )}
        </div>

        {message.isError ? (
          <div className="flex flex-col gap-3 rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-sm text-red-700 dark:text-red-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500 dark:text-red-400" aria-hidden="true" />
              <p className="leading-relaxed">{message.content}</p>
            </div>
            {onRetry && (
              <div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="conic-glow-btn conic-glow-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
                  <span>{t.retry}</span>
                </button>
              </div>
            )}
          </div>
        ) : message.content ? (
          <div>
            <MarkdownRenderer
              content={message.content}
              copyLabel={t.copy}
              copiedLabel={t.copied}
              codeFallbackLabel={t.codeBlockFallback}
            />
            {isStreaming && (
              <span
                aria-label={t.analyzing}
                className="mt-2 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-[#3B82F6] align-middle"
              />
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 py-1 text-sm text-zinc-600 dark:text-[#A1A1AA]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#3B82F6]" />
            <span>{t.analyzing}</span>
          </div>
        )}
      </div>
    </div>
  );
}
