export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  countryCode: string;
}

export interface Chatroom {
  id: string;
  name: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  chatroomId: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: string;
  imageUrl?: string;
  isTyping?: boolean;
}

export interface Country {
  name: string;
  code: string;
  dialCode: string;
  flag: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface ChatState {
  chatrooms: Chatroom[];
  currentChatroom: Chatroom | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  hasMoreMessages: boolean;
  currentPage: number;
}

export interface AppState {
  auth: AuthState;
  chat: ChatState;
  theme: 'light' | 'dark';
}

export interface OTPFormData {
  phone: string;
  countryCode: string;
  otp: string;
}

export interface LoginFormData {
  name: string;
  email: string;
  phone: string;
  countryCode: string;
} 