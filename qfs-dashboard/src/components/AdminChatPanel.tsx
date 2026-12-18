import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Send } from 'lucide-react';
import io, { Socket } from 'socket.io-client';
import { API_URL, SOCKET_URL } from '../api';

export function AdminChatPanel() {
  const { user, token } = useApp();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!token) return;
    const newSocket = io(SOCKET_URL, { auth: { token }, autoConnect: false });
    setSocket(newSocket);
    const connectTimer = window.setTimeout(() => newSocket.connect(), 0);
    newSocket.on('newMessage', (msg: any) => {
      setMessages(prev => {
        if (prev.find(m => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });
    newSocket.on('messageEdited', (updatedMsg: any) => {
      setMessages(prev => prev.map(m => m._id === updatedMsg._id ? updatedMsg : m));
    });
    return () => {
      window.clearTimeout(connectTimer);
      newSocket.disconnect();
      setSocket(null);
    };
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/admin/messages/${selectedUser}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setMessages(Array.isArray(data) ? data : []))
      .catch(() => setMessages([]));
  }, [token, selectedUser]);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setUsers(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim() || !socket) return;
    socket.emit('sendMessage', {
      text: input.trim(),
      receiverId: selectedUser || null
    }, (res: any) => {
      if (!res.success) console.error(res.error);
    });
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line p-3">
        <select
          value={selectedUser}
          onChange={e => setSelectedUser(e.target.value)}
          aria-label="Select conversation"
          className="qfs-input !py-2 text-xs"
        >
          <option value="">All public messages</option>
          {users.map((u: any) => (
            <option key={u._id} value={u._id}>{u.email}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="py-10 text-center text-xs text-muted">No messages yet.</p>
        )}
        {messages.map((msg: any) => {
          const isOwn = msg.sender?._id === user?._id;
          return (
            <div
              key={msg._id}
              className={`rounded-xl border px-3.5 py-3 ${
                isOwn
                  ? 'border-blue-200 bg-blue-50/70 dark:border-blue-900/50 dark:bg-blue-950/30'
                  : 'border-line bg-surface2'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className={`truncate text-[11px] font-semibold ${isOwn ? 'text-primary' : 'text-ink'}`}>
                  {isOwn ? 'QFS Support Team' : msg.sender?.fullName || msg.sender?.email || 'Unknown'}
                </span>
                <span className="shrink-0 text-[10px] text-muted">
                  {new Date(msg.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="break-words text-sm leading-relaxed text-ink">{msg.text}</p>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex items-center gap-2 border-t border-line p-3">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={selectedUser ? `Reply to ${users.find(u => u._id === selectedUser)?.email || 'user'}...` : 'Type a public message...'}
          className="qfs-input min-w-0 flex-1 !py-2 text-sm"
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim()}
          aria-label="Send message"
          className="qfs-btn qfs-btn-primary shrink-0 !p-2.5"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

export default AdminChatPanel;
