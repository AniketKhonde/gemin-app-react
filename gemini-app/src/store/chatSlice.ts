import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, Chatroom, Message } from '../types';

const initialState: ChatState = {
  chatrooms: [],
  currentChatroom: null,
  messages: [],
  isLoading: false,
  error: null,
  hasMoreMessages: true,
  currentPage: 1,
};

// Simulate AI response
const generateAIResponse = (userMessage: string): string => {
  return 'Hi, I am Gemini. Nice to talk to you!';
};

export const createChatroom = createAsyncThunk(
  'chat/createChatroom',
  async (name: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newChatroom: Chatroom = {
      id: Date.now().toString(),
      name,
      unreadCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return newChatroom;
  }
);

export const deleteChatroom = createAsyncThunk(
  'chat/deleteChatroom',
  async (chatroomId: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return chatroomId;
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (data: { content: string; chatroomId: string; imageUrl?: string }) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const userMessage: Message = {
      id: Date.now().toString(),
      chatroomId: data.chatroomId,
      content: data.content,
      sender: 'user',
      timestamp: new Date().toISOString(),
      imageUrl: data.imageUrl,
    };
    
    return userMessage;
  }
);

export const simulateAIResponse = createAsyncThunk(
  'chat/simulateAIResponse',
  async ({ chatroomId, userMessage }: { chatroomId: string; userMessage: string }) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    const aiMessage: Message = {
      id: 'ai-' + Date.now().toString(), // ensure unique id
      chatroomId,
      content: generateAIResponse(userMessage),
      sender: 'ai',
      timestamp: new Date().toISOString(),
    };
    return aiMessage;
  }
);

export const loadMoreMessages = createAsyncThunk(
  'chat/loadMoreMessages',
  async (data: { chatroomId: string; page: number }) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate mock old messages
    const mockMessages: Message[] = Array.from({ length: 20 }, (_, index) => ({
      id: `old-${Date.now() - index * 1000}`,
      chatroomId: data.chatroomId,
      content: `This is an old message ${index + 1}`,
      sender: Math.random() > 0.5 ? 'user' : 'ai',
      timestamp: new Date(Date.now() - (index + 1) * 86400000).toISOString(),
    }));
    
    return {
      messages: mockMessages,
      hasMore: data.page < 5, // Simulate 5 pages of messages
    };
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setCurrentChatroom: (state, action: PayloadAction<Chatroom | null>) => {
      state.currentChatroom = action.payload;
      state.messages = [];
      state.currentPage = 1;
      state.hasMoreMessages = true;
    },
    addTypingIndicator: (state, action: PayloadAction<string>) => {
      const typingMessage: Message = {
        id: 'typing-' + Date.now().toString(), // ensure unique id
        chatroomId: action.payload,
        content: 'Gemini is typing...',
        sender: 'ai',
        timestamp: new Date().toISOString(),
        isTyping: true,
      };
      state.messages.push(typingMessage);
    },
    removeTypingIndicator: (state) => {
      state.messages = state.messages.filter(msg => !msg.isTyping);
    },
    updateChatroomLastMessage: (state, action: PayloadAction<{ chatroomId: string; message: string }>) => {
      const chatroom = state.chatrooms.find(c => c.id === action.payload.chatroomId);
      if (chatroom) {
        chatroom.lastMessage = action.payload.message;
        chatroom.lastMessageTime = new Date().toISOString();
        chatroom.updatedAt = new Date().toISOString();
      }
    },
    initializeChatData: (state) => {
      // Load data from localStorage
      const savedChatrooms = localStorage.getItem('chatrooms');
      const savedMessages = localStorage.getItem('messages');
      
      if (savedChatrooms) {
        state.chatrooms = JSON.parse(savedChatrooms);
      }
      
      if (savedMessages) {
        state.messages = JSON.parse(savedMessages);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // createChatroom
      .addCase(createChatroom.fulfilled, (state, action) => {
        state.chatrooms.unshift(action.payload);
        // Save to localStorage
        localStorage.setItem('chatrooms', JSON.stringify(state.chatrooms));
      })
      // deleteChatroom
      .addCase(deleteChatroom.fulfilled, (state, action) => {
        state.chatrooms = state.chatrooms.filter(c => c.id !== action.payload);
        if (state.currentChatroom?.id === action.payload) {
          state.currentChatroom = null;
          state.messages = [];
        }
        // Save to localStorage
        localStorage.setItem('chatrooms', JSON.stringify(state.chatrooms));
      })
      // sendMessage
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.messages.push(action.payload);
        // Save to localStorage
        localStorage.setItem('messages', JSON.stringify(state.messages));
      })
      // simulateAIResponse
      .addCase(simulateAIResponse.fulfilled, (state, action) => {
        console.log('simulateAIResponse.fulfilled called with payload:', action.payload);
        // Remove typing indicator
        state.messages = state.messages.filter(msg => !msg.isTyping);
        // Add AI response
        state.messages.push(action.payload);
        console.log('Updated messages array:', state.messages);
        // Save to localStorage
        localStorage.setItem('messages', JSON.stringify(state.messages));
      })
      // loadMoreMessages
      .addCase(loadMoreMessages.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadMoreMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages.unshift(...action.payload.messages);
        state.hasMoreMessages = action.payload.hasMore;
        state.currentPage += 1;
        // Save to localStorage
        localStorage.setItem('messages', JSON.stringify(state.messages));
      })
      .addCase(loadMoreMessages.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

export const {
  setCurrentChatroom,
  addTypingIndicator,
  removeTypingIndicator,
  updateChatroomLastMessage,
  initializeChatData,
} = chatSlice.actions;

export default chatSlice.reducer; 