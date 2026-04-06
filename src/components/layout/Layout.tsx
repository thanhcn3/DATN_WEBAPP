import React from 'react';
import Header from './Header';
import Footer from './Footer';
import AuthModal from '../auth/AuthModal';
import Chatbot from '../common/Chatbot';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="app-layout">
      <Header />
      <main className="main-content">
        {children}
      </main>
      <Footer />
      <AuthModal />
      <Chatbot />
    </div>
  );
};

export default Layout;
