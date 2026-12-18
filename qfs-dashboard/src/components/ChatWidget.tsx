import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Pencil, Check } from 'lucide-react';
import io, { Socket } from 'socket.io-client';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { API_URL, SOCKET_URL } from '../api';

interface Message {
  _id: string;
  sender: { _id: string; fullName: string; email: string; role?: string };
  text: string;
  createdAt: string;
  edited?: boolean;
}

export function ChatWidget({ raised = false }: { raised?: boolean }) {
  const { user, token } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [unread, setUnread] = useState(0);
  const [editMessageId, setEditMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    if (!user || !token) return;

    fetch(`${API_URL}/user/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setMessages(Array.isArray(data) ? data : []))
      .catch(() => setMessages([]));

    const newSocket = io(SOCKET_URL, { auth: { token }, autoConnect: false });
    setSocket(newSocket);
    const connectTimer = window.setTimeout(() => newSocket.connect(), 0);

    newSocket.on('newMessage', (msg: Message) => {
      setMessages(prev => prev.some(m => m._id === msg._id) ? prev : [...prev, msg]);
      if (!openRef.current) setUnread(prev => prev + 1);
    });

    newSocket.on('messageEdited', (updatedMsg: Message) => {
      setMessages(prev => prev.map(m => m._id === updatedMsg._id ? updatedMsg : m));
    });

    return () => {
      window.clearTimeout(connectTimer);
      newSocket.disconnect();
      setSocket(null);
    };
  }, [user, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  useEffect(() => {
    if (open && user && messages.length === 0) {
      const welcomeMsg: Message = {
        _id: 'welcome-' + Date.now(),
        sender: { _id: 'support', fullName: 'QFS Support', email: 'support@qfs.com', role: 'admin' },
        text: 'Welcome to QFS Support. How can we help you today?',
        createdAt: new Date().toISOString(),
        edited: false
      };
      setMessages([welcomeMsg]);
    }
  }, [open, user, messages.length]);

  const sendMessage = () => {
    if (!input.trim() || !socket) return;
    socket.emit('sendMessage', { text: input.trim(), receiverId: null }, (res: any) => {
      if (!res.success) console.error(res.error);
    });
    setInput('');
  };

  const startEdit = (msg: Message) => {
    setEditMessageId(msg._id);
    setEditText(msg.text);
  };

  const saveEdit = () => {
    if (!socket || !editMessageId || !editText.trim()) return;
    socket.emit('editMessage', { messageId: editMessageId, newText: editText.trim() }, (res: any) => {
      if (!res.success) console.error(res.error);
    });
    setEditMessageId(null);
    setEditText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className={`fixed ${raised ? 'bottom-24' : 'bottom-6'} right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-transform hover:scale-105 dark:text-[#0a0b0d]`}
          aria-label="Open chat"
        >
          <MessageCircle size={21} />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
      )}

      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-slate-950/30 sm:hidden" onClick={() => setOpen(false)} />
          <div className="fixed bottom-4 right-4 z-50 flex h-[540px] max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:bottom-6 sm:right-6 sm:w-[380px]">
            <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3.5">
              <div>
                <h3 className="text-sm font-semibold text-ink">QFS Support</h3>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-xs text-muted">Online</span>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                <X size={17} />
              </button>
            </div>

            {!user ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface2 text-muted">
                  <MessageCircle size={22} />
                </span>
                <p className="text-sm text-muted">Please log in to use live chat.</p>
                <button
                  onClick={() => { setOpen(false); navigate('/login'); }}
                  className="qfs-btn qfs-btn-primary"
                >
                  Go to login
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto bg-bg/60 p-4">
                  {messages.map(msg => (
                    <div key={msg._id} className={`flex ${msg.sender._id === user._id ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm ${
                          msg.sender._id === user._id
                            ? 'rounded-br-md bg-primary text-white dark:text-[#0a0b0d]'
                            : 'rounded-bl-md border border-line bg-surface text-ink'
                        }`}
                      >
                        {msg.sender._id !== user._id && (
                          <p className="mb-1 text-[11px] font-semibold text-muted">
                            {msg.sender.role === 'admin' ? 'QFS Support Team' : msg.sender.fullName}
                          </p>
                        )}
                        {editMessageId === msg._id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              value={editText}
                              onChange={e => setEditText(e.target.value)}
                              className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white/15 px-2 py-1 text-sm text-current outline-none"
                            />
                            <button onClick={saveEdit} aria-label="Save edit" className="opacity-80 hover:opacity-100">
                              <Check size={15} />
                            </button>
                          </div>
                        ) : (
                          <p className="leading-snug">{msg.text}</p>
                        )}
                        <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] opacity-65">
                          {msg.edited && <span>edited</span>}
                          <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {msg.sender._id === user._id && editMessageId !== msg._id && (
                            <button onClick={() => startEdit(msg)} aria-label="Edit message" className="hover:opacity-100">
                              <Pencil size={11} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="shrink-0 border-t border-line p-3">
                  <div className="flex gap-2">
                    <input
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Type your message..."
                      className="qfs-input !py-2.5"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!input.trim()}
                      aria-label="Send message"
                      className="qfs-btn qfs-btn-primary !px-3"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
