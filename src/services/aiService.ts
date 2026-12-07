import type { ChatAttachment, ChatMessageItem } from '../types/chat';

export const AI_SERVICE_CONFIG = {
  baseUrl: import.meta.env.VITE_AI_API_BASE_URL ?? 'http://localhost:4000/v1',
  chatEndpoint: '/chat/completions',
  imageEndpoint: '/images/generations',
  healthEndpoint: '/models',
  apiKey: 'Bearer sk-1234',
  requestTimeoutMs: 60000,
} as const;

export interface AiAttachmentPayload {
  name: string;
  mimeType: string;
  kind: 'image' | 'document';
  base64Data?: string;
  extractedText?: string;
}

export interface SendChatStreamParams {
  messages: Pick<ChatMessageItem, 'role' | 'content' | 'attachments'>[];
  guideContext?: string;
  signal?: AbortSignal;
  onDelta: (chunk: string) => void;
}

export interface HealthCheckResult {
  online: boolean;
  configured: boolean;
}

function buildUrl(path: string): string {
  const base = AI_SERVICE_CONFIG.baseUrl.replace(/\/+$/, '');
  return `${base}${path}`;
}

/**
 * Verifica si el servidor local LiteLLM (puerto 4000) está encendido.
 */
export async function checkAiConnection(signal?: AbortSignal): Promise<HealthCheckResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { online: false, configured: false };
  }

  try {
    const response = await fetch(buildUrl(AI_SERVICE_CONFIG.healthEndpoint), {
      method: 'GET',
      headers: { Authorization: AI_SERVICE_CONFIG.apiKey },
      cache: 'no-store',
      signal,
    });

    return {
      online: response.ok,
      configured: response.ok,
    };
  } catch {
    return { online: false, configured: false };
  }
}

/**
 * Detecta si el usuario está pidiendo generar una imagen.
 */
function isImageRequest(text: string): boolean {
  const lower = text.toLowerCase();
  return /\b(genera|crea|dibuja|diseña|haz)\s+(una\s+|un\s+)?(imagen|foto|ilustración|ilustracion|logo|dibujo|retrato|arte)\b/i.test(lower);
}

/**
 * Envía mensajes al servidor LiteLLM (Google -> Groq -> OpenRouter -> Hugging Face)
 * con soporte para streaming, archivos adjuntos y generación automática de imágenes.
 */
export async function sendChatStream({
  messages,
  guideContext,
  signal,
  onDelta,
}: SendChatStreamParams): Promise<void> {
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  const lastText = lastUserMessage?.content ?? '';

  // 1. Si el usuario pide generar una imagen, usa el modelo gratuito FLUX de Hugging Face
  if (lastText && isImageRequest(lastText)) {
    onDelta('Generando imagen con IA...\n\n');
    const imgResponse = await fetch(buildUrl(AI_SERVICE_CONFIG.imageEndpoint), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: AI_SERVICE_CONFIG.apiKey,
      },
      body: JSON.stringify({
        model: 'generador-imagenes',
        prompt: lastText,
        n: 1,
        size: '1024x1024',
        response_format: 'b64_json',
      }),
      signal,
    });

    if (!imgResponse.ok) {
      throw new Error(`Error al generar imagen (${imgResponse.status}). Verifica tu servidor LiteLLM.`);
    }

    const imgData = await imgResponse.json();
    const b64 = imgData?.data?.[0]?.b64_json;
    const url = imgData?.data?.[0]?.url;

    if (b64) {
      onDelta(`![Imagen generada](data:image/png;base64,${b64})`);
      return;
    } else if (url) {
      onDelta(`![Imagen generada](${url})`);
      return;
    }
  }

  // 2. Para consultas normales, código y documentos: construye el historial con adjuntos
  const systemPrompt =
    guideContext ||
    'Eres ILMN ASSISTANT, una plataforma de inteligencia artificial de alto nivel experta en programación multi-lenguaje, ingeniería de software y hardware, arquitectura de prompts, soluciones tecnológicas sociales y educación desde nivel básico hasta universitario y avanzado. Responde con precisión, estructura clara y bloques de código copiables.';

  const formattedMessages: any[] = [{ role: 'system', content: systemPrompt }];

  for (const m of messages) {
    const role = m.role === 'assistant' ? 'assistant' : 'user';
    if (m.attachments && m.attachments.length > 0 && role === 'user') {
      const contentParts: any[] = [{ type: 'text', text: m.content || 'Analiza los archivos adjuntos.' }];
      for (const att of m.attachments) {
        if (att.kind === 'image' && att.base64Data) {
          const dataUrl = att.base64Data.startsWith('data:')
            ? att.base64Data
            : `data:${att.mimeType};base64,${att.base64Data}`;
          contentParts.push({ type: 'image_url', image_url: { url: dataUrl } });
        } else if (att.extractedText) {
          contentParts[0].text += `\n\n--- Archivo adjunto: ${att.name} ---\n${att.extractedText}`;
        }
      }
      formattedMessages.push({ role, content: contentParts });
    } else {
      formattedMessages.push({ role, content: m.content });
    }
  }

  const response = await fetch(buildUrl(AI_SERVICE_CONFIG.chatEndpoint), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: AI_SERVICE_CONFIG.apiKey,
    },
    body: JSON.stringify({
      model: 'modelo-maestro',
      messages: formattedMessages,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    let errorMessage = `Error del servidor LiteLLM (${response.status}). Asegúrate de que iniciar.bat esté encendido.`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) {
        errorMessage = errJson.error.message;
      }
    } catch {
      // Ignorar si no es JSON
    }
    throw new Error(errorMessage);
  }

  if (!response.body) {
    throw new Error('No se recibió flujo de respuesta del servidor.');
  }

  // Procesa el streaming en tiempo real compatible con OpenAI / LiteLLM
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;
      const dataStr = trimmed.slice(5).trim();
      if (dataStr === '[DONE]') return;

      try {
        const parsed = JSON.parse(dataStr);
        const delta = parsed?.choices?.[0]?.delta?.content;
        if (delta) {
          onDelta(delta);
        }
      } catch {
        // Ignorar fragmentos parciales
      }
    }
  }
}

/**
 * Genera un título conciso y legible para guardar en el historial local.
 */
export function deriveConversationTitle(firstPrompt: string, attachmentNames?: string[]): string {
  const cleaned = firstPrompt.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    if (attachmentNames && attachmentNames.length > 0) {
      return `Archivo: ${attachmentNames[0]}`.slice(0, 46);
    }
    return 'Nueva consulta';
  }
  if (cleaned.length <= 46) {
    return cleaned;
  }
  return `${cleaned.slice(0, 43).trimEnd()}...`;
}
