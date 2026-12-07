import { TRANSLATIONS } from '../i18n/translations';
import type { AssistantMode, AssistantModeId, LanguageCode } from '../types/chat';

interface ModeDefinition {
  id: AssistantModeId;
  systemContext: string;
}

const MODE_DEFINITIONS: ModeDefinition[] = [
  {
    id: 'general',
    systemContext:
      'Modo activo: Modo General. Ofrece asistencia versátil, clara, directa y resolutiva para tareas cotidianas, análisis rápido, redacción y consultas generales.',
  },
  {
    id: 'developer',
    systemContext:
      'Modo activo: Modo Desarrollador. Prioriza código limpio, listo para producción, arquitectura modular, mejores prácticas en cualquier lenguaje y depuración precisa con bloques de código ejecutables.',
  },
  {
    id: 'engineering',
    systemContext:
      'Modo activo: Ingeniería Software & Hardware. Aborda los problemas con rigor de ingeniería de sistemas, lógica formal, análisis de causa raíz, microcontroladores, electrónica y diseño de circuitos.',
  },
  {
    id: 'architect',
    systemContext:
      'Modo activo: Arquitecto de Prompts & Tech. Diseña prompts maestros estructurados listos para copiar y crear aplicaciones, recomienda plataformas y herramientas óptimas, y formula soluciones tecnológicas viables ante problemas sociales y reales.',
  },
  {
    id: 'academy',
    systemContext:
      'Modo activo: Modo Academia & Investigación. Adapta el rigor, vocabulario y profundidad pedagógica exactamente al nivel solicitado (primaria, secundaria, preparatoria, universitario o investigación avanzada) con ejemplos claros y verificación conceptual.',
  },
];

export const DEFAULT_MODE_ID: AssistantModeId = 'general';

export function getLocalizedModes(language: LanguageCode = 'ES'): AssistantMode[] {
  const modeCopy = TRANSLATIONS[language].modes;
  return MODE_DEFINITIONS.map((def) => ({
    id: def.id,
    label: modeCopy[def.id].label,
    description: modeCopy[def.id].description,
    systemContext: def.systemContext,
  }));
}

export function getLocalizedAssistantMode(
  modeId?: AssistantModeId,
  language: LanguageCode = 'ES'
): AssistantMode {
  const modes = getLocalizedModes(language);
  return modes.find((m) => m.id === modeId) ?? modes[0];
}
