import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { SupportService } from '../../services/support.service';
import type { SupportMessage } from '../../services/support.service';

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [name, setName] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  const [session, setSession] = useState<SupportMessage | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Corporate theme: Orange (#f97316) + Khaki (#8c8672)
  const themeColor = '#f97316'; 
  const khakiColor = '#8c8672';

  useEffect(() => {
    // Load session from local storage on mount
    const savedSessionId = localStorage.getItem('support_session_id');
    if (savedSessionId) {
      loadSession(savedSessionId);
    }
    
    const handleOpenChat = () => setIsOpen(true);
    window.addEventListener('openChatWidget', handleOpenChat);
    return () => window.removeEventListener('openChatWidget', handleOpenChat);
  }, []);

  useEffect(() => {
    // Polling mechanism if chat is open and session exists
    let interval: number;
    if (isOpen && session?.sessionId) {
      interval = window.setInterval(() => {
        loadSession(session.sessionId!);
      }, 5000);
    }
    return () => window.clearInterval(interval);
  }, [isOpen, session?.sessionId]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.replies]);

  const loadSession = async (sessionId: string) => {
    try {
      const data = await SupportService.getBySessionId(sessionId);
      if (data) {
        setSession(data);
      }
    } catch (e) {
      console.error('Error loading session', e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSending(true);
    try {
      if (session) {
        // Reply to existing session
        await SupportService.reply(session.id!, message, false);
        await loadSession(session.sessionId!);
        setMessage('');
      } else {
        // Create new session
        if (!contact.trim()) {
           alert("Будь ласка, введіть телефон або email для створення звернення.");
           setIsSending(false);
           return;
        }
        const newSession = await SupportService.create({ name, contact, message });
        localStorage.setItem('support_session_id', newSession.sessionId!);
        setSession(newSession);
        setMessage('');
      }
    } catch (error) {
      console.error('Failed to send message', error);
      alert('Помилка при відправці повідомлення. Спробуйте пізніше.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      zIndex: 9999,
      fontFamily: '"Inter", sans-serif'
    }}>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: themeColor,
            color: 'white',
            border: 'none',
            outline: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(31, 182, 246, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <MessageCircle size={30} fill="currentColor" stroke="none" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div style={{
          width: '350px',
          height: '550px',
          backgroundColor: '#f5f7f9',
          borderRadius: '16px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'chatFadeIn 0.3s ease-out'
        }}>
           <style>{`
             @keyframes chatFadeIn {
               from { opacity: 0; transform: translateY(20px); }
               to { opacity: 1; transform: translateY(0); }
             }
           `}</style>

          {/* Header */}
          <div style={{
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            padding: '15px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'relative'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ position: 'relative' }}>
                <div style={{
                  width: '45px',
                  height: '45px',
                  borderRadius: '50%',
                  backgroundColor: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  border: '2px solid rgba(255,255,255,0.2)'
                }}>
                  <img src="/src/assets/logo.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                {/* Active dot */}
                <div style={{
                  position: 'absolute',
                  bottom: '2px',
                  right: '2px',
                  width: '10px',
                  height: '10px',
                  backgroundColor: '#4ade80',
                  borderRadius: '50%',
                  border: '2px solid var(--color-primary)'
                }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold' }}>TACTICRAFT</h3>
                <span style={{ fontSize: '0.85rem', opacity: 0.9 }}>Служба підтримки</span>
              </div>
            </div>
            
            <button 
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                padding: '5px',
                display: 'flex',
                borderRadius: '4px'
              }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div style={{
            flex: 1,
            backgroundColor: '#f5f7f9',
            padding: '20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{
              textAlign: 'center',
              color: khakiColor,
              fontSize: '0.85rem',
              marginBottom: '10px',
              padding: '5px 10px',
              backgroundColor: 'rgba(140, 134, 114, 0.1)',
              borderRadius: '8px'
            }}>
              Наші оператори онлайн та готові допомогти.
            </div>

            {session && (
              <div style={{
                alignSelf: 'flex-end',
                backgroundColor: themeColor,
                color: 'white',
                padding: '10px 14px',
                borderRadius: '16px 16px 4px 16px',
                maxWidth: '85%',
                fontSize: '0.9rem',
                wordBreak: 'break-word',
                boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
              }}>
                 {session.message}
                 <div style={{fontSize: '0.7rem', opacity: 0.8, textAlign: 'right', marginTop: '4px'}}>
                   {new Date(session.createdAt!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                 </div>
              </div>
            )}

            {session?.replies?.map((reply, idx) => (
              <div key={idx} style={{
                alignSelf: reply.isAdmin ? 'flex-start' : 'flex-end',
                backgroundColor: reply.isAdmin ? 'white' : themeColor,
                color: reply.isAdmin ? '#333' : 'white',
                padding: '10px 14px',
                borderRadius: reply.isAdmin ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
                maxWidth: '85%',
                fontSize: '0.9rem',
                wordBreak: 'break-word',
                boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                border: reply.isAdmin ? `1px solid ${khakiColor}40` : 'none'
              }}>
                {reply.isAdmin && (
                  <div style={{fontSize: '0.75rem', fontWeight: 'bold', color: khakiColor, marginBottom: '2px'}}>Менеджер</div>
                )}
                {reply.message}
                <div style={{fontSize: '0.7rem', opacity: 0.8, textAlign: 'right', marginTop: '4px'}}>
                  {new Date(reply.createdAt!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{
            borderTop: '1px solid #eee',
            backgroundColor: 'white',
            padding: '15px'
          }}>
            {session?.status === 'RESOLVED' ? (
              <div style={{ textAlign: 'center', padding: '10px 0' }}>
                <p style={{ color: khakiColor, marginBottom: '15px', fontWeight: '500', fontSize: '0.95rem' }}>
                  Сесію завершено. Дякуємо за звернення!
                </p>
                <button
                  onClick={() => {
                    localStorage.removeItem('support_session_id');
                    setSession(null);
                    setMessage('');
                  }}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: themeColor,
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e86a14'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = themeColor}
                >
                  Розпочати нову сесію
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                
                {/* Only show contact inputs if session doesn't exist yet */}
                {!session && (
                  <>
                    <input
                      type="text"
                      placeholder="Ваше ім'я (необов'язково)"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        fontSize: '0.9rem',
                        outline: 'none'
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Телефон або Email *"
                      value={contact}
                      onChange={e => setContact(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        fontSize: '0.9rem',
                        outline: 'none',
                        borderColor: contact.trim() ? '#ddd' : `${themeColor}60`
                      }}
                    />
                  </>
                )}
                
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'flex-end',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  backgroundColor: '#fafafa',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.02)'
                }}>
                  <textarea
                    placeholder="Введіть повідомлення..."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                      }
                    }}
                    required
                    style={{
                      flex: 1,
                      border: 'none',
                      backgroundColor: 'transparent',
                      resize: 'none',
                      minHeight: '40px',
                      maxHeight: '100px',
                      padding: '8px 0',
                      outline: 'none',
                      fontSize: '0.95rem'
                    }}
                  />
                  <button 
                    type="submit"
                    disabled={isSending || !message.trim()}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: message.trim() ? themeColor : '#ccc',
                      cursor: message.trim() ? 'pointer' : 'not-allowed',
                      padding: '10px',
                      display: 'flex',
                      transition: 'color 0.2s'
                    }}
                  >
                    <Send size={24} />
                  </button>
                </div>
              </form>
            )}
            
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              paddingTop: '10px',
              color: '#aaa'
            }}>
              <span style={{fontSize: '0.75rem', color: '#ccc'}}>TacticCraft Live Chat</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWidget;
