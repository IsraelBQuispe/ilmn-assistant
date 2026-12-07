import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowUp,
  Blocks,
  Check,
  ChevronDown,
  Code2,
  Cpu,
  FileCode2,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Mic,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Square,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { UiTranslations } from '../i18n/translations';
import type {
  AssistantMode,
  AssistantModeId,
  ChatAttachment,
  ConnectionState,
} from '../types/chat';
import { ACCEPTED_FILE_INPUT, formatFileSize } from '../utils/fileAttachments';

interface ChatInputBarProps {
  value: string;
  onChange: (value: string) => void;
  attachments: ChatAttachment[];
  onAddFiles: (files: FileList | File[]) => void;
  onRemoveAttachment: (id: string) => void;
  attachmentError: string | null;
  onDismissAttachmentError: () => void;
  modes: AssistantMode[];
  activeMode: AssistantMode;
  onSelectMode: (modeId: AssistantModeId) => void;
  onOpenVoiceMode: () => void;
  onSubmit: () => void;
  onStop: () => void;
  isStreaming: boolean;
  connectionState: ConnectionState;
  t: UiTranslations;
}

function ModeIcon({ id }: { id: AssistantModeId }) {
  const cls = 'h-4 w-4 shrink-0 text-black dark:text-white';
  switch (id) {
    case 'general':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'developer':
      return <Code2 className={cls} aria-hidden="true" />;
    case 'engineering':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'architect':
      return <Blocks className={cls} aria-hidden="true" />;
    case 'academy':
      return <GraduationCap className={cls} aria-hidden="true" />;
  }
}

function DocumentIcon({ filename }: { filename: string }) {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const cls = 'h-4 w-4 text-black dark:text-white';
  if (ext === 'csv') {
    return <FileSpreadsheet className={cls} aria-hidden="true" />;
  }
  if (
    ['ts', 'tsx', 'js', 'jsx', 'py', 'json', 'html', 'css', 'sql', 'sh', 'go', 'rs'].includes(ext)
  ) {
    return <FileCode2 className={cls} aria-hidden="true" />;
  }
  return <FileText className={cls} aria-hidden="true" />;
}

export function ChatInputBar({
  value,
  onChange,
  attachments,
  onAddFiles,
  onRemoveAttachment,
  attachmentError,
  onDismissAttachmentError,
  modes,
  activeMode,
  onSelectMode,
  onOpenVoiceMode,
  onSubmit,
  onStop,
  isStreaming,
  connectionState,
  t,
}: ChatInputBarProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const modeMenuRef = useRef<HTMLDivElement | null>(null);
  const [isModeMenuOpen, setIsModeMenuOpen] = useState(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [value]);

  useEffect(() => {
    if (!isModeMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (modeMenuRef.current && !modeMenuRef.current.contains(event.target as Node)) {
        setIsModeMenuOpen(false);
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsModeMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isModeMenuOpen]);

  const canSend = (value.trim().length > 0 || attachments.length > 0) && !isStreaming;

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        onSubmit();
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files: File[] = [];
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length > 0) {
      onAddFiles(files);
    }
  };

  return (
    <div className="relative z-40 shrink-0 bg-white px-3 pt-2 pb-[max(0.85rem,env(safe-area-inset-bottom))] dark:bg-black sm:px-6 sm:pt-3 sm:pb-5">
      <div className="mx-auto max-w-4xl">
        {/* Alerta de error de adjuntos */}
        {attachmentError && (
          <div className="conic-glow-capsule mb-3 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-xs text-black dark:text-white">
            <span>{attachmentError}</span>
            <button
              type="button"
              onClick={onDismissAttachmentError}
              aria-label="Cerrar aviso de archivo"
              className="conic-glow-btn inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-black dark:text-white"
            >
              <X className="h-3.5 w-3.5 text-black dark:text-white" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Vista previa compacta en miniatura encima de la cápsula */}
        {attachments.length > 0 && (
          <div
            aria-label="Archivos adjuntos listos para enviar"
            className="mb-3 flex flex-wrap items-center gap-2.5"
          >
            {attachments.map((att) =>
              att.kind === 'image' && att.previewUrl ? (
                <div
                  key={att.id}
                  className="conic-glow-capsule group relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl"
                  title={`${att.name} (${formatFileSize(att.size)})`}
                >
                  <img
                    src={att.previewUrl}
                    alt={att.name}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onRemoveAttachment(att.id)}
                    aria-label={`Eliminar imagen ${att.name}`}
                    className="conic-glow-btn absolute top-1 right-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                  >
                    <X className="h-3 w-3 text-black dark:text-white" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div
                  key={att.id}
                  className="conic-glow-capsule relative flex h-14 max-w-[220px] items-center gap-2.5 rounded-2xl pr-9 pl-3"
                >
                  <DocumentIcon filename={att.name} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-black dark:text-white">
                      {att.name}
                    </p>
                    <p className="text-[11px] tabular-nums text-zinc-500 dark:text-[#A1A1AA]">
                      {formatFileSize(att.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveAttachment(att.id)}
                    aria-label={`Eliminar documento ${att.name}`}
                    className="conic-glow-btn absolute top-1.5 right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                  >
                    <X className="h-3 w-3 text-black dark:text-white" aria-hidden="true" />
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {/* Contenedor relativo z-50 para que el menú flote sobre ILMN ASSISTANT sin empujar ni recortar */}
        <div ref={modeMenuRef} className="relative z-50">
          {isModeMenuOpen && (
            <div
              role="menu"
              aria-label="Selector de modos especializados"
              className="conic-glow-menu absolute bottom-[calc(100%+10px)] left-0 z-50 w-[min(92vw,350px)] rounded-2xl p-2"
            >
              <div className="px-2.5 pt-1 pb-1.5">
                <p className="font-display text-xs font-semibold text-black dark:text-white">
                  {t.specializedModesTitle}
                </p>
              </div>

              <div className="space-y-1.5">
                {modes.map((mode) => {
                  const isSelected = mode.id === activeMode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      onClick={() => {
                        onSelectMode(mode.id);
                        setIsModeMenuOpen(false);
                      }}
                      className={`conic-glow-btn flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                        isSelected ? 'conic-glow-active' : ''
                      }`}
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg">
                        <ModeIcon id={mode.id} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate font-display text-xs font-semibold text-black dark:text-white">
                            {mode.label}
                          </span>
                          {isSelected && (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-black dark:text-white"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="mt-0.5 line-clamp-1 block text-[11px] text-zinc-600 dark:text-white/75">
                          {mode.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cápsula principal de chat: interior 100% sólido (#000000 o #FFFFFF), borde 1.5px */}
          <div className="conic-glow-capsule rounded-[26px] p-2.5 sm:p-3">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_FILE_INPUT}
              onChange={handleFileChange}
              className="hidden"
            />

            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={t.inputPlaceholder}
              aria-label={t.inputPlaceholder}
              className="max-h-[168px] min-h-[44px] w-full resize-none bg-transparent px-2.5 py-1.5 text-[15px] leading-relaxed text-black placeholder-zinc-500 focus:outline-none dark:text-white dark:placeholder-white/45"
            />

            {/* Fila de herramientas dentro de la cápsula */}
            <div className="mt-1.5 flex items-center justify-between gap-2 pt-1">
              <div className="flex min-w-0 items-center gap-2">
                {/* Botón de adjuntar "+" */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isStreaming}
                  aria-label={t.attachTooltip}
                  title={t.attachTooltip}
                  className="conic-glow-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                >
                  <Plus className="h-4.5 w-4.5 text-black dark:text-white" aria-hidden="true" />
                </button>

                {/* Botón compacto selector de modos */}
                <button
                  type="button"
                  onClick={() => setIsModeMenuOpen((prev) => !prev)}
                  aria-expanded={isModeMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`${t.specializedModesTitle}: ${activeMode.label}`}
                  className={`conic-glow-btn inline-flex h-10 max-w-[215px] items-center gap-2 rounded-full px-3.5 text-xs font-semibold text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] sm:max-w-[260px] ${
                    isModeMenuOpen ? 'conic-glow-active' : ''
                  }`}
                >
                  <SlidersHorizontal
                    className="h-3.5 w-3.5 shrink-0 text-black dark:text-white"
                    aria-hidden="true"
                  />
                  <span className="truncate text-black dark:text-white">{activeMode.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-black transition-transform duration-150 dark:text-white ${
                      isModeMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Micrófono y Enviar */}
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenVoiceMode}
                  disabled={isStreaming}
                  aria-label={t.voiceTooltip}
                  title={t.voiceTooltip}
                  className="conic-glow-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                >
                  <Mic className="h-4.5 w-4.5 text-black dark:text-white" aria-hidden="true" />
                </button>

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={onStop}
                    aria-label={t.stopLabel}
                    className="conic-glow-btn conic-glow-primary inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-black dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                  >
                    <Square
                      className="h-3.5 w-3.5 fill-current text-black dark:text-white"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSubmit}
                    disabled={!canSend}
                    aria-label={t.sendLabel}
                    className={`conic-glow-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-black active:scale-95 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] ${
                      canSend ? 'conic-glow-primary' : ''
                    }`}
                  >
                    <ArrowUp className="h-4.5 w-4.5 text-black dark:text-white" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Estado de conexión visible */}
        <div className="mt-2.5 flex items-center justify-between gap-3 px-1 text-xs text-zinc-500 dark:text-[#71717A]">
          <div className="flex min-w-0 items-center gap-2">
            {connectionState === 'online' ? (
              <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-[#A1A1AA]">
                <Wifi className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden="true" />
                <span className="font-medium text-black dark:text-white">{t.online}</span>
              </span>
            ) : connectionState === 'checking' ? (
              <span className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-[#A1A1AA]">
                <Wifi className="h-3.5 w-3.5 text-[#D946EF]" aria-hidden="true" />
                <span>{t.connecting}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#FF007F]">
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-medium">{t.offline}</span>
              </span>
            )}
          </div>

          <span className="hidden shrink-0 text-[11px] text-zinc-500 dark:text-[#71717A] sm:inline">
            {t.inputHints}
          </span>
        </div>
      </div>
    </div>
  );
}
