export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  AUDIO = 'audio',
  FILE = 'file',
}

export interface Message {
  id: string;
  senderId: string; // 'me' or contactId
  type: MessageType;
  content: string; // Text content or Base64 image/file
  timestamp: number;
  duration?: number; // Duration for audio messages in seconds
  fileName?: string; // For file messages
  fileSize?: string; // For file messages
  transcription?: string; // Voice to text content
  
  // New fields for Huchuan/File Transfer features
  status?: 'sending' | 'sent' | 'error';
  uploadProgress?: number; // 0 to 100
  fileUrl?: string; // Simulated direct link
}

export interface Contact {
  id: string;
  name: string;
  avatar: string;
  lastMessage?: string;
  lastTime?: string;
  systemInstruction?: string; // Gemini 的人设提示词
  isHuchuan?: boolean; // Is this the File Transfer bot?
}

export interface RoleTemplate {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
}

export enum ViewState {
  CONTACTS = 'contacts',
  CHAT = 'chat',
  CAMERA = 'camera',
}