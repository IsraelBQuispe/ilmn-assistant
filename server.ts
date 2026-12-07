import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import type { Content, Part } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const SYSTEM_INSTRUCTION = `Eres ILMN ASSISTANT, una plataforma integral de inteligencia artificial de alta gama.

Puedes operar dinámicamente bajo cinco modos estratégicos según el contexto que indique la solicitud:
1. Modo General: diversidad de tareas cotidianas, consultas rápidas y asistencia integral.
2. Modo Desarrollador: programación en cualquier lenguaje, creación de aplicaciones y depuración de código.
3. Ingeniería Software & Hardware: resolución lógica de sistemas, arquitectura, electrónica y circuitos.
4. Arquitecto de Prompts & Tech: generación de bloques de prompts listos para crear apps, recomendaciones de plataformas y soluciones tecnológicas a problemas sociales.
5. Modo Academia & Investigación: aprendizaje exacto adaptado desde nivel primaria y secundaria hasta universitario y avanzado.
Además, analizas imágenes, capturas de errores, diagramas, PDFs, datos CSV y archivos de código adjuntos.

Lineamientos de respuesta:
1. Responde en el idioma del usuario (por defecto en español claro, directo y elegante).
2. Estructura tus respuestas con Markdown limpio: encabezados breves, listas ordenadas o con viñetas, y pasos accionables.
3. Cuando incluyas código, prompts reutilizables, comandos o configuraciones, utiliza siempre bloques de código Markdown con su identificador de lenguaje (por ejemplo, \`\`\`typescript, \`\`\`python, \`\`\`markdown, \`\`\`bash) para que el usuario pueda copiarlos fácilmente.`;

interface IncomingAttachment {
  name: string;
  mimeType: string;
  kind: 'image' | 'document';
  base64Data?: string;
  extractedText?: string;
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
  attachments?: IncomingAttachment[];
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapMessagesToContents(messages: IncomingMessage[]): Content[] {
  const mapped: Content[] = [];

  for (const m of messages) {
    const parts: Part[] = [];
    const attachments = Array.isArray(m.attachments) ? m.attachments : [];

    for (const att of attachments) {
      if (att.base64Data && (att.kind === 'image' || att.mimeType === 'application/pdf')) {
        parts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.base64Data,
          },
        });
      } else if (typeof att.extractedText === 'string' && att.extractedText.length > 0) {
        parts.push({
          text: `[Archivo adjunto: ${att.name}]\n\`\`\`\n${att.extractedText}\n\`\`\``,
        });
      }
    }

    const trimmedText = typeof m.content === 'string' ? m.content.trim() : '';
    if (trimmedText.length > 0) {
      parts.push({ text: trimmedText });
    } else if (parts.length > 0) {
      parts.push({ text: 'Analiza el contenido adjunto y ofrece observaciones claras y accionables.' });
    }

    if (parts.length > 0) {
      mapped.push({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts,
      });
    }
  }

  return mapped;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const configured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
    res.json({
      ok: true,
      status: 'online',
      configured,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const body = req.body as {
      messages?: IncomingMessage[];
      guideContext?: string;
    };

    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Se requiere al menos un mensaje para iniciar la consulta.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'No se detectó una clave de API válida en el servidor. Configura GEMINI_API_KEY en el panel Settings > Secrets.',
      });
      return;
    }

    const contents = mapMessagesToContents(body.messages);
    if (contents.length === 0) {
      res.status(400).json({ error: 'El contenido del mensaje no puede estar vacío.' });
      return;
    }

    const systemInstruction = body.guideContext
      ? `${SYSTEM_INSTRUCTION}\n\nContexto de guía activa: ${body.guideContext}`
      : SYSTEM_INSTRUCTION;

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let clientClosed = false;
    req.on('close', () => {
      clientClosed = true;
    });

    try {
      const stream = await ai.models.generateContentStream({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
        },
      });

      for await (const chunk of stream) {
        if (clientClosed) {
          break;
        }
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ type: 'delta', text })}\n\n`);
        }
      }

      if (!clientClosed) {
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Error inesperado al procesar la solicitud con el servicio de IA.';

      let friendlyMessage = message;
      if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403')) {
        friendlyMessage =
          'La clave de API no es válida o no tiene permisos. Verifica GEMINI_API_KEY en Settings > Secrets.';
      } else if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        friendlyMessage =
          'Se alcanzó el límite de solicitudes de la API. Intenta nuevamente en unos momentos.';
      }

      if (!clientClosed) {
        res.write(`data: ${JSON.stringify({ type: 'error', error: friendlyMessage })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ILMN ASSISTANT server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
