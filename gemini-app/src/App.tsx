import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import { initializeAuth } from './store/authSlice';
import { initializeChatData } from './store/chatSlice';
import { initializeTheme as initializeThemeAction } from './store/themeSlice';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ChatroomInterface from './components/ChatroomInterface';
import { useSelector } from 'react-redux';
import { RootState } from './store';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { currentChatroom } = useSelector((state: RootState) => state.chat);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Initialize app data from localStorage
    store.dispatch(initializeAuth());
    store.dispatch(initializeChatData());
    store.dispatch(initializeThemeAction());

    // Check if device is mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className={`h-screen flex ${isMobile ? 'flex-col' : ''}`}>
      <DashboardPage isMobile={isMobile} />
      {currentChatroom && <ChatroomInterface isMobile={isMobile} />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <div className="App">
        <AppContent />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </Provider>
  );
};

export default App;
