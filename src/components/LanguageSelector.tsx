import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { STRATEGIC_LANGUAGES } from '../i18n/translations';
import type { LanguageCode } from '../types/chat';

interface LanguageSelectorProps {
  language: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
}

export function LanguageSelector({ language, onSelectLanguage }: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative z-50">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`Idioma activo: ${language}. Cambiar idioma`}
        className={`conic-glow-btn inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
          isOpen ? 'conic-glow-active' : ''
        }`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-black dark:text-white" aria-hidden="true" />
        <span className="font-mono tracking-wider text-black dark:text-white">{language}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-black transition-transform duration-150 dark:text-white ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Selector de idiomas estratégicos"
          className="conic-glow-menu absolute top-[calc(100%+10px)] right-0 z-50 max-h-[75dvh] w-[min(92vw,340px)] overflow-y-auto rounded-2xl p-2"
        >
          <div className="space-y-1.5">
            {STRATEGIC_LANGUAGES.map((item) => {
              const isSelected = item.code === language;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => {
                    onSelectLanguage(item.code);
                    setIsOpen(false);
                  }}
                  className={`conic-glow-btn flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                    isSelected ? 'conic-glow-active' : ''
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="text-base leading-none" aria-hidden="true">
                      {item.flag}
                    </span>
                    <span className="truncate text-xs font-medium text-black dark:text-white">
                      {item.label}
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono text-[11px] font-semibold text-zinc-600 dark:text-white/75">
                      {item.code}
                    </span>
                    {isSelected && (
                      <Check
                        className="h-3.5 w-3.5 text-black dark:text-white"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
