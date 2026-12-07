import { useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  copyLabel?: string;
  copiedLabel?: string;
  codeFallbackLabel?: string;
}

interface CodeBlockProps {
  language?: string;
  code: string;
  copyLabel: string;
  copiedLabel: string;
  codeFallbackLabel: string;
}

function CodeBlock({
  language,
  code,
  copyLabel,
  copiedLabel,
  codeFallbackLabel,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silencioso si el portapapeles no está disponible
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-black/15 bg-zinc-50 dark:border-white/[0.12] dark:bg-black">
      <div className="flex items-center justify-between border-b border-black/10 px-4 py-2 dark:border-white/[0.08]">
        <span className="font-mono text-xs font-medium tracking-wide text-zinc-600 dark:text-[#A1A1AA]">
          {language || codeFallbackLabel}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : copyLabel}
          className="conic-glow-btn inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
              <span>{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
              <span>{copyLabel}</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed text-black dark:text-[#E2E8F0]">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownRenderer({
  content,
  copyLabel = 'Copiar',
  copiedLabel = 'Copiado',
  codeFallbackLabel = 'código',
}: MarkdownRendererProps) {
  return (
    <div className="markdown-prose text-[15px] leading-[1.7] tracking-[0.005em] text-zinc-900 dark:text-[#E2E8F0]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-5 mb-3 font-display text-xl font-semibold tracking-tight text-black first:mt-0 dark:text-white">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-5 mb-2.5 font-display text-lg font-semibold tracking-tight text-black first:mt-0 dark:text-white">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-4 mb-2 font-display text-base font-semibold text-black first:mt-0 dark:text-white">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="my-3 first:mt-0 last:mb-0">{children}</p>,
          ul: ({ children }) => (
            <ul className="my-3 list-disc space-y-1.5 pl-5 marker:text-[#3B82F6] first:mt-0 last:mb-0">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-3 list-decimal space-y-1.5 pl-5 marker:font-mono marker:text-xs marker:text-zinc-500 dark:marker:text-[#A1A1AA] first:mt-0 last:mb-0">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1 leading-[1.65]">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-black dark:text-white">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-zinc-700 dark:text-[#CBD5E1]">{children}</em>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 underline decoration-blue-600/40 underline-offset-4 transition-colors hover:text-blue-500 dark:text-[#60A5FA] dark:decoration-[#3B82F6]/40 dark:hover:text-[#93C5FD]"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-4 rounded-xl border border-black/12 bg-zinc-50 px-4 py-3 text-sm text-zinc-700 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-[#CBD5E1]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-5 border-black/10 dark:border-white/[0.1]" />,
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-black/12 dark:border-white/[0.1]">
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-black/12 bg-zinc-50 text-xs font-semibold text-black dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-white">
              {children}
            </thead>
          ),
          th: ({ children }) => <th className="px-4 py-2.5">{children}</th>,
          td: ({ children }) => (
            <td className="border-t border-black/8 px-4 py-2.5 text-zinc-900 dark:border-white/[0.06] dark:text-[#E2E8F0]">
              {children}
            </td>
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || '');
            const textContent = extractText(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || textContent.includes('\n');

            if (isBlock) {
              return (
                <CodeBlock
                  language={match?.[1]}
                  code={textContent}
                  copyLabel={copyLabel}
                  copiedLabel={copiedLabel}
                  codeFallbackLabel={codeFallbackLabel}
                />
              );
            }

            return (
              <code
                {...props}
                className="rounded-md border border-black/12 bg-zinc-100 px-1.5 py-0.5 font-mono text-[13px] text-black dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-white"
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (node && typeof node === 'object' && 'props' in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return extractText(props?.children);
  }
  return '';
}
