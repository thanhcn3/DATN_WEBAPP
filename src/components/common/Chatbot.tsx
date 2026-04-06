import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send, Bot, User, Minimize2, LogIn, UserCheck, AlertCircle } from 'lucide-react';
import { chatApi } from '../../api/chatApi';
import { useAuth } from '../../context/AuthContext';
import type { ChatMessage } from '../../types';

type MessageRole = 'admin' | 'user' | 'system' | 'bot';

type UiMessage = {
  id: string;
  role: MessageRole;
  messageType?: 'USER' | 'ADMIN' | 'BOT' | 'SYSTEM';
  text: string;
  timestamp: Date;
};

const formatTime = (date: Date) =>
  date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

const WELCOME_GUEST: UiMessage = {
  id: 'guest-welcome',
  role: 'system',
  text: 'Xin chao! Dang nhap de tao phong chat va tro chuyen voi quan tri vien.',
  timestamp: new Date(),
};

const toUiMessage = (message: ChatMessage): UiMessage => {
  let role: MessageRole = 'user';
  if (message.messageType === 'BOT') role = 'bot';
  else if (message.messageType === 'SYSTEM') role = 'system';
  else if (message.messageType === 'ADMIN' || message.senderRole === 'ADMIN') role = 'admin';
  return {
    id: message.id,
    role,
    messageType: message.messageType,
    text: message.content,
    timestamp: new Date(message.createdAt),
  };
};

const WS_BASE = (import.meta.env.VITE_WS_URL as string | undefined) ?? '';

const Chatbot: React.FC = () => {
  const { isAuthenticated, openModal } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([WELCOME_GUEST]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [roomData, setRoomData] = useState<ChatRoom | null>(null);
  const [handoffPending, setHandoffPending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const wsReconnectRef = useRef<number | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const fetchUnread = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    try {
      const res = await chatApi.getMyUnreadCount();
      setUnreadCount(res.data.data?.unreadCount ?? 0);
    } catch {
      setUnreadCount(0);
    }
  }, [isAuthenticated]);

  const fetchRoomAndMessages = useCallback(async () => {
    if (!isAuthenticated) {
      setMessages([{ ...WELCOME_GUEST, timestamp: new Date() }]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const roomRes = await chatApi.createOrGetMyRoom();
      const room = roomRes.data.data;
      setRoomData(room);

      const messageRes = await chatApi.getMyRoomMessages(100);
      const mapped = (messageRes.data.data ?? []).map(toUiMessage);

      const welcomeMsg: UiMessage = {
        id: 'auth-welcome',
        role: 'system',
        text: room.handoffRequested
          ? 'Yeu cau gap nhan vien da duoc chuyen. Vui long cho nhan vien tiep nhan...'
          : 'Chao mung ban den kenh ho tro. Chatbot se ho tro ban voi cac cau hoi thuong gap.',
        timestamp: new Date(room.createdAt),
      };

      setMessages([
        welcomeMsg,
        ...mapped,
      ]);

      await chatApi.markMyRoomAsRead();
      setUnreadCount(0);
    } catch {
      setError('Khong the tai cuoc tro chuyen. Vui long thu lai.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const connectWS = useCallback(() => {
    if (!WS_BASE || !isAuthenticated) return;
    if (wsRef.current) { wsRef.current.close(); wsRef.current = null; }
    if (wsReconnectRef.current) { clearTimeout(wsReconnectRef.current); wsReconnectRef.current = null; }
    const token = localStorage.getItem('access_token') ?? '';
    try {
      const ws = new WebSocket(`${WS_BASE}?token=${encodeURIComponent(token)}`);
      ws.onmessage = () => { fetchRoomAndMessages(); };
      ws.onclose = () => {
        wsRef.current = null;
        wsReconnectRef.current = window.setTimeout(connectWS, 3000);
      };
      wsRef.current = ws;
    } catch { /* WS unavailable — polling handles it */ }
  }, [isAuthenticated, fetchRoomAndMessages]);

  useEffect(() => {
    fetchUnread();
    const timer = window.setInterval(fetchUnread, 10000);
    return () => window.clearInterval(timer);
  }, [fetchUnread]);

  useEffect(() => {
    if (!isOpen || isMinimized) return;
    scrollToBottom();
  }, [messages, isOpen, isMinimized, scrollToBottom]);

  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;

    fetchRoomAndMessages();
    connectWS();
    // 5s polling — acts as fallback when WS is down/unavailable
    const timer = window.setInterval(fetchRoomAndMessages, 5000);
    return () => {
      window.clearInterval(timer);
      if (wsRef.current) { wsRef.current.close(); wsRef.current = null; }
      if (wsReconnectRef.current) { clearTimeout(wsReconnectRef.current); wsReconnectRef.current = null; }
    };
  }, [isOpen, isAuthenticated, fetchRoomAndMessages, connectWS]);

  const handleToggleOpen = () => {
    if (!isOpen) {
      setUnreadCount(0);
      setIsMinimized(false);
    }
    setIsOpen((prev) => !prev);
  };

  const handleHandoff = async () => {
    if (handoffPending || roomData?.handoffRequested) return;
    setHandoffPending(true);
    setError(null);
    try {
      await chatApi.requestHandoff({ reason: 'Muon gap nhan vien' });
      await fetchRoomAndMessages();
    } catch {
      setError('Khong the gui yeu cau gap nhan vien. Vui long thu lai.');
    } finally {
      setHandoffPending(false);
    }
  };

  const handleSend = async () => {
    const content = input.trim();
    if (!content || sending || loading || !isAuthenticated) {
      return;
    }

    setSending(true);
    setError(null);
    const optimisticMessage: UiMessage = {
      id: `tmp-${Date.now()}`,
      role: 'user',
      text: content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setInput('');

    try {
      const res = await chatApi.sendMyMessage({ content });
      const savedMessage = toUiMessage(res.data.data);

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticMessage.id),
        savedMessage,
      ]);

      await fetchRoomAndMessages();
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
      setInput(content);
      setError('Gui tin nhan that bai. Vui long thu lai.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isHandoffDone = !!roomData?.handoffRequested;

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div className={`chatbot-window ${isMinimized ? 'chatbot-window--minimized' : ''}`}>
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">
                <Bot size={18} />
                <span className="chatbot-status-dot" />
              </div>
              <div>
                <div className="chatbot-header-name">Ho tro truc tuyen</div>
                <div className="chatbot-header-status">
                  {!isAuthenticated
                    ? 'Vui long dang nhap de tro chuyen'
                    : isHandoffDone
                    ? 'Dang cho nhan vien tiep nhan'
                    : 'Chatbot + Nhan vien ho tro'}
                </div>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button
                className="chatbot-icon-btn"
                onClick={() => setIsMinimized((prev) => !prev)}
                title={isMinimized ? 'Mo rong' : 'Thu nho'}
              >
                <Minimize2 size={15} />
              </button>
              <button
                className="chatbot-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Dong"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              <div className="chatbot-messages">
                {loading && <div className="chatbot-time">Dang tai tin nhan...</div>}

                {messages.map((msg) => {
                  if (msg.role === 'system') {
                    return (
                      <div key={msg.id} className="chatbot-system-msg">
                        <span>{msg.text}</span>
                      </div>
                    );
                  }
                  if (msg.role === 'bot') {
                    return (
                      <div key={msg.id} className="chatbot-msg chatbot-msg--bot">
                        <div className="chatbot-msg-avatar chatbot-msg-avatar--bot">
                          <Bot size={14} />
                        </div>
                        <div className="chatbot-msg-content">
                          <div className="chatbot-badge chatbot-badge--bot">BOT</div>
                          <div className="chatbot-bubble chatbot-bubble--bot">{msg.text}</div>
                          <div className="chatbot-time">{formatTime(msg.timestamp)}</div>
                        </div>
                      </div>
                    );
                  }
                  if (msg.role === 'admin') {
                    return (
                      <div key={msg.id} className="chatbot-msg chatbot-msg--bot">
                        <div className="chatbot-msg-avatar chatbot-msg-avatar--admin">
                          <UserCheck size={14} />
                        </div>
                        <div className="chatbot-msg-content">
                          <div className="chatbot-badge chatbot-badge--admin">Nhan vien</div>
                          <div className="chatbot-bubble">{msg.text}</div>
                          <div className="chatbot-time">{formatTime(msg.timestamp)}</div>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={msg.id} className="chatbot-msg chatbot-msg--user">
                      <div className="chatbot-msg-content">
                        <div className="chatbot-bubble chatbot-bubble--user">{msg.text}</div>
                        <div className="chatbot-time">{formatTime(msg.timestamp)}</div>
                      </div>
                      <div className="chatbot-msg-avatar chatbot-msg-avatar--user">
                        <User size={14} />
                      </div>
                    </div>
                  );
                })}

                {error && <div className="chatbot-time" style={{ color: '#dc2626' }}>{error}</div>}

                <div ref={messagesEndRef} />
              </div>

              {isAuthenticated && isHandoffDone && (
                <div className="chatbot-handoff-waiting">
                  <AlertCircle size={13} />
                  <span>Dang cho nhan vien tiep nhan...</span>
                </div>
              )}

              {!isAuthenticated ? (
                <div className="chatbot-input-area" style={{ justifyContent: 'center' }}>
                  <button className="chatbot-send-btn" onClick={() => openModal('login')} title="Dang nhap">
                    <LogIn size={16} />
                  </button>
                </div>
              ) : (
                <div className="chatbot-footer">
                  {!isHandoffDone && (
                    <button
                      className="chatbot-handoff-btn"
                      onClick={handleHandoff}
                      disabled={handoffPending}
                      title="Yeu cau gap nhan vien"
                    >
                      <UserCheck size={14} />
                      {handoffPending ? 'Dang gui yeu cau...' : 'Gap nhan vien'}
                    </button>
                  )}
                  <div className="chatbot-input-area">
                    <input
                      className="chatbot-input"
                      type="text"
                      placeholder={isHandoffDone ? 'Nhap tin nhan cho nhan vien...' : 'Nhap cau hoi cua ban...'}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={sending || loading}
                      maxLength={2000}
                    />
                    <button
                      className="chatbot-send-btn"
                      onClick={handleSend}
                      disabled={!input.trim() || sending || loading}
                      title="Gui"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <button
        className="chatbot-toggle"
        onClick={handleToggleOpen}
        title={isOpen ? 'Dong chat' : 'Mo chat ho tro'}
        aria-label="Chat ho tro"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
        {!isOpen && unreadCount > 0 && (
          <span className="chatbot-unread">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>
    </div>
  );
};

export default Chatbot;
