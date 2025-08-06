import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { sendMessage, simulateAIResponse, loadMoreMessages, addTypingIndicator } from '../store/chatSlice';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { formatTimestamp, imageToBase64, validateImage, copyToClipboard } from '../utils';
import { 
  Send, 
  Image as ImageIcon, 
  Copy, 
  Loader2, 
  ArrowUp,
  ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';

interface ChatroomInterfaceProps {
  isMobile?: boolean;
}

const ChatroomInterface: React.FC<ChatroomInterfaceProps> = ({ isMobile = false }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentChatroom, messages, isLoading, hasMoreMessages, currentPage } = useSelector(
    (state: RootState) => state.chat
  );

  
  const [messageText, setMessageText] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { elementRef: loadMoreRef, isIntersecting } = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.1,
    rootMargin: '100px',
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load more messages when scrolling to top
  useEffect(() => {
    if (isIntersecting && hasMoreMessages && !isLoading && currentChatroom) {
      dispatch(loadMoreMessages({ chatroomId: currentChatroom.id, page: currentPage }));
    }
  }, [isIntersecting, hasMoreMessages, isLoading, currentChatroom, currentPage, dispatch]);

  // Simulate AI response after user sends message
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.sender === 'user' && currentChatroom) {
      // Only respond if the last message is not immediately followed by an AI response or typing indicator
      const hasTypingIndicator = messages.some(msg => msg.isTyping);
      const lastAi = messages[messages.length - 2];
      if (!hasTypingIndicator && (!lastAi || lastAi.sender !== 'ai')) {
        dispatch(addTypingIndicator(currentChatroom.id));
        const timer = setTimeout(() => {
          dispatch(simulateAIResponse({
            chatroomId: currentChatroom.id,
            userMessage: lastMessage.content,
          }));
        }, 5000); // 5 seconds delay
        return () => clearTimeout(timer);
      }
    }
  }, [messages, currentChatroom, dispatch]);

  // Debug: Log messages array after every render
  useEffect(() => {
    console.log('Current messages:', messages);
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageText.trim() && !selectedImage) return;
    if (!currentChatroom) return;

    try {
      let imageUrl: string | undefined;
      
      if (selectedImage) {
        imageUrl = await imageToBase64(selectedImage);
      }

      await dispatch(sendMessage({
        content: messageText.trim(),
        chatroomId: currentChatroom.id,
        imageUrl,
      })).unwrap();

      setMessageText('');
      setSelectedImage(null);
      setImagePreview(null);
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!validateImage(file)) {
      toast.error('Please select a valid image file (JPEG, PNG, GIF, WebP) under 5MB');
      return;
    }

    setSelectedImage(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCopyMessage = async (content: string) => {
    const success = await copyToClipboard(content);
    if (success) {
      toast.success('Message copied to clipboard');
    } else {
      toast.error('Failed to copy message');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!currentChatroom) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400">
            Select a chatroom to start chatting
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isMobile ? 'flex-1' : 'flex-1'} flex flex-col bg-white dark:bg-gray-800`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          {isMobile && (
            <button
              onClick={() => window.history.back()}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
            <span className="text-white font-medium">G</span>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
              {currentChatroom.name}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Chat with Gemini
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Load More Indicator */}
        {hasMoreMessages && (
          <div ref={loadMoreRef} className="flex justify-center py-2">
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            ) : (
              <ArrowUp className="w-5 h-5 text-gray-400" />
            )}
          </div>
        )}

        {/* Messages List */}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`group relative ${isMobile ? 'max-w-[85%]' : 'max-w-xs lg:max-w-md'} ${message.sender === 'user' ? 'ml-auto' : ''}`}>
              <div
                className={`message-bubble ${
                  message.sender === 'user' ? 'message-user' : 'message-ai'
                } ${message.isTyping ? 'animate-pulse' : ''} ${
                  isMobile ? 'text-sm' : ''
                }`}
              >
                {message.imageUrl && (
                  <div className="mb-2">
                    <img
                      src={message.imageUrl}
                      alt=""
                      className="max-w-full rounded-lg"
                    />
                  </div>
                )}
                <p className="text-sm">{message.content}</p>
                <p className="text-xs opacity-70 mt-1">
                  {formatTimestamp(message.timestamp)}
                </p>
              </div>
              
              {/* Copy Button */}
              {!message.isTyping && (
                <button
                  onClick={() => handleCopyMessage(message.content)}
                  className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-gray-800 dark:bg-gray-200 rounded-full"
                >
                  <Copy className="w-3 h-3 text-white dark:text-gray-800" />
                </button>
              )}
            </div>
          </div>
        ))}

        {/* End of messages */}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        {/* Image Preview */}
        {imagePreview && (
          <div className="mb-3 relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="max-w-xs rounded-lg"
            />
            <button
              onClick={() => {
                setSelectedImage(null);
                setImagePreview(null);
              }}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
            >
              ×
            </button>
          </div>
        )}

        <div className="flex space-x-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 flex-shrink-0"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
          
          <div className="flex-1 relative">
            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              rows={1}
              style={{ minHeight: '40px', maxHeight: '120px' }}
            />
          </div>
          
          <button
            onClick={handleSendMessage}
            disabled={!messageText.trim() && !selectedImage}
            className="send-btn"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatroomInterface; 