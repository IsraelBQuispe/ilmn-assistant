import type { ChatAttachment } from '../types/chat';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_TEXT_CHARS = 180_000;

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);

const TEXT_DOCUMENT_EXTENSIONS = new Set([
  'txt',
  'csv',
  'md',
  'markdown',
  'json',
  'ts',
  'tsx',
  'js',
  'jsx',
  'mjs',
  'cjs',
  'py',
  'html',
  'htm',
  'css',
  'scss',
  'sql',
  'xml',
  'yaml',
  'yml',
  'sh',
  'bash',
  'java',
  'c',
  'cpp',
  'h',
  'hpp',
  'go',
  'rs',
  'php',
  'rb',
  'swift',
  'kt',
  'env',
  'log',
  'toml',
  'ini',
]);

export const ACCEPTED_FILE_INPUT =
  '.jpg,.jpeg,.png,.webp,.pdf,.txt,.csv,.md,.json,.ts,.tsx,.js,.jsx,.mjs,.cjs,.py,.html,.css,.scss,.sql,.xml,.yaml,.yml,.sh,.java,.c,.cpp,.go,.rs,.php,.rb,.swift,.kt,.log,image/jpeg,image/png,image/webp,application/pdf,text/plain,text/csv';

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx + 1).toLowerCase() : '';
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error(`No se pudo leer el archivo ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function createAttachmentId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface ProcessFilesResult {
  attachments: ChatAttachment[];
  errors: string[];
}

export async function processSelectedFiles(files: FileList | File[]): Promise<ProcessFilesResult> {
  const attachments: ChatAttachment[] = [];
  const errors: string[] = [];
  const fileArray = Array.from(files);

  for (const file of fileArray) {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push(`"${file.name}" supera el límite de 10 MB.`);
      continue;
    }

    const ext = getExtension(file.name);
    const isImage = IMAGE_MIME_TYPES.has(file.type) || IMAGE_EXTENSIONS.has(ext);
    const isPdf = file.type === 'application/pdf' || ext === 'pdf';
    const isTextDoc =
      file.type.startsWith('text/') ||
      file.type === 'application/json' ||
      file.type === 'application/xml' ||
      TEXT_DOCUMENT_EXTENSIONS.has(ext);

    if (!isImage && !isPdf && !isTextDoc) {
      errors.push(`Formato no compatible: "${file.name}".`);
      continue;
    }

    try {
      if (isImage) {
        const mimeType =
          file.type && IMAGE_MIME_TYPES.has(file.type)
            ? file.type
            : ext === 'png'
              ? 'image/png'
              : ext === 'webp'
                ? 'image/webp'
                : 'image/jpeg';

        const dataUrl = await readAsDataUrl(file);
        const commaIndex = dataUrl.indexOf(',');
        const base64Data = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;

        attachments.push({
          id: createAttachmentId(),
          name: file.name,
          mimeType,
          size: file.size,
          kind: 'image',
          base64Data,
          previewUrl: dataUrl,
        });
      } else if (isPdf) {
        const dataUrl = await readAsDataUrl(file);
        const commaIndex = dataUrl.indexOf(',');
        const base64Data = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;

        attachments.push({
          id: createAttachmentId(),
          name: file.name,
          mimeType: 'application/pdf',
          size: file.size,
          kind: 'document',
          base64Data,
        });
      } else {
        const rawText = await file.text();
        const extractedText =
          rawText.length > MAX_TEXT_CHARS
            ? `${rawText.slice(0, MAX_TEXT_CHARS)}\n\n[Contenido truncado por longitud]`
            : rawText;

        attachments.push({
          id: createAttachmentId(),
          name: file.name,
          mimeType: file.type || 'text/plain',
          size: file.size,
          kind: 'document',
          extractedText,
        });
      }
    } catch (err) {
      errors.push(
        err instanceof Error ? err.message : `No se pudo procesar "${file.name}".`
      );
    }
  }

  return { attachments, errors };
}
