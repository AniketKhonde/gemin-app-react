import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { createChatroom, deleteChatroom, setCurrentChatroom } from '../store/chatSlice';
import { logout } from '../store/authSlice';
import { toggleTheme } from '../store/themeSlice';
import { useDebounce } from '../hooks/useDebounce';
import { formatTimestamp } from '../utils';
import { Chatroom } from '../types';
import { 
  Plus, 
  Search, 
  Moon, 
  Sun, 
  LogOut, 
  MessageSquare, 
  Trash2, 
  MoreVertical,
  Menu,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';

interface DashboardPageProps {
  isMobile?: boolean;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ isMobile = false }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { chatrooms, currentChatroom } = useSelector((state: RootState) => state.chat);
  const { theme } = useSelector((state: RootState) => state.theme);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newChatroomName, setNewChatroomName] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState<Chatroom | null>(null);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const filteredChatrooms = chatrooms.filter(chatroom =>
    chatroom.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
  );

  const handleCreateChatroom = async () => {
    if (!newChatroomName.trim()) return;
    
    try {
      await dispatch(createChatroom(newChatroomName.trim())).unwrap();
      setNewChatroomName('');
      setShowCreateModal(false);
      toast.success('Chatroom created successfully!');
    } catch (error) {
      toast.error('Failed to create chatroom');
    }
  };

  const handleDeleteChatroom = async (chatroom: Chatroom) => {
    try {
      await dispatch(deleteChatroom(chatroom.id)).unwrap();
      setShowDeleteModal(null);
      toast.success('Chatroom deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete chatroom');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully!');
  };

  const handleChatroomSelect = (chatroom: Chatroom) => {
    dispatch(setCurrentChatroom(chatroom));
    if (isMobile) {
      setShowMobileSidebar(false);
    }
  };

  const sidebarContent = (
    <div className={`${isMobile ? 'w-full' : 'w-80'} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Gemini Chat
          </h1>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => dispatch(toggleTheme())}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <LogOut className="w-4 h-4" />
            </button>
            {isMobile && (
              <button
                onClick={() => setShowMobileSidebar(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        
        {/* User Info */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
            <span className="text-white font-medium">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {user?.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {user?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search chatrooms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Chatrooms List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Chatrooms
            </h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="p-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {filteredChatrooms.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                {searchTerm ? 'No chatrooms found' : 'No chatrooms yet'}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="mt-2 text-primary-600 hover:text-primary-700 text-sm"
                >
                  Create your first chatroom
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredChatrooms.map((chatroom) => (
                <div
                  key={chatroom.id}
                  className={`relative group p-3 rounded-lg cursor-pointer transition-colors ${
                    currentChatroom?.id === chatroom.id
                      ? 'bg-primary-100 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => handleChatroomSelect(chatroom)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {chatroom.name}
                      </h3>
                      {chatroom.lastMessage && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1">
                          {chatroom.lastMessage}
                        </p>
                      )}
                      {chatroom.lastMessageTime && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          {formatTimestamp(chatroom.lastMessageTime)}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowMenu(showMenu === chatroom.id ? null : chatroom.id);
                        }}
                        className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                      >
                        <MoreVertical className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Dropdown Menu */}
                  {showMenu === chatroom.id && (
                    <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDeleteModal(chatroom);
                          setShowMenu(null);
                        }}
                        className="w-full px-3 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span className="text-sm">Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      {isMobile && (
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between">
          <button
            onClick={() => setShowMobileSidebar(true)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            Gemini Chat
          </h1>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => dispatch(toggleTheme())}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      {!isMobile && sidebarContent}

      {/* Mobile Sidebar Overlay */}
      {isMobile && showMobileSidebar && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowMobileSidebar(false)} />
          <div className="fixed left-0 top-0 h-full w-80 max-w-[85vw]">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      {!currentChatroom ? (
        <div className={`${isMobile ? 'flex-1' : 'flex-1'} bg-gray-50 dark:bg-gray-900 flex items-center justify-center`}>
          <div className="text-center">
            <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Welcome to Gemini Chat
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              {isMobile ? 'Tap the menu to select a chatroom' : 'Select a chatroom to start chatting'}
            </p>
          </div>
        </div>
      ) : null}

      {/* Create Chatroom Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Create New Chatroom
            </h3>
            <input
              type="text"
              placeholder="Enter chatroom name..."
              value={newChatroomName}
              onChange={(e) => setNewChatroomName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 mb-4"
              onKeyPress={(e) => e.key === 'Enter' && handleCreateChatroom()}
            />
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateChatroom}
                disabled={!newChatroomName.trim()}
                className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white rounded-lg disabled:cursor-not-allowed"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Delete Chatroom
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete "{showDeleteModal.name}"? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteChatroom(showDeleteModal)}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardPage; 