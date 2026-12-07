export type MessageRole = 'user' | 'assistant';

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  kind: 'image' | 'document';
  base64Data?: string;
  previewUrl?: string;
  extractedText?: string;
}

export interface ChatMessageItem {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  attachments?: ChatAttachment[];
  isError?: boolean;
}

export type AssistantModeId =
  | 'general'
  | 'developer'
  | 'engineering'
  | 'architect'
  | 'academy';

export interface AssistantMode {
  id: AssistantModeId;
  label: string;
  description: string;
  systemContext: string;
}

export interface Conversation {
  id: string;
  title: string;
  modeId?: AssistantModeId;
  guideLabel?: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessageItem[];
}

export type ConnectionState = 'online' | 'checking' | 'offline';

export type AuthProvider = 'Google' | 'LinkedIn' | 'GitHub' | 'ILMN';

export interface UserProfile {
  name: string;
  email: string;
  picture?: string;
  provider: AuthProvider;
}

export type ThemeMode = 'dark' | 'light';

export type LanguageCode = 'ES' | 'EN-US' | 'EN-UK' | 'PT-BR' | 'AR-AE' | 'ZH' | 'FR';

export interface LanguageOption {
  code: LanguageCode;
  flag: string;
  label: string;
  htmlLang: string;
  aiLanguageInstruction: string;
}
