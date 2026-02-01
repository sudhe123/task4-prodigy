import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import socket from '../socket';

const Chat = () => {
    const { currentUser, logout, loading } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [activeRoom, setActiveRoom] = useState('General');
    const [users, setUsers] = useState([]); // In a real app, this would be fetched
    const [isSocketConnected, setIsSocketConnected] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!currentUser && !loading) {
            navigate('/login');
        }
    }, [currentUser, loading, navigate]);

    useEffect(() => {
        if (currentUser) {
            socket.auth = { userId: currentUser.id };
            socket.connect();
            setIsSocketConnected(true);

            socket.emit('join_room', activeRoom);

            socket.on('receive_message', (data) => {
                setMessages((prev) => [...prev, data]);
            });

            return () => {
                socket.off('receive_message');
                socket.disconnect();
            };
        }
    }, [currentUser, activeRoom]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (messageInput.trim() && currentUser) {
            const messageData = {
                room: activeRoom,
                content: messageInput,
                sender: currentUser, // Sending full user object for display ease (in prod send ID)
                senderId: currentUser.id, // For backend
                timestamp: new Date().toISOString(),
            };

            socket.emit('send_message', messageData);
            setMessages((prev) => [...prev, messageData]); // Optimistic update
            setMessageInput('');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="app-container">
            <div className="chat-container">
                {/* Sidebar */}
                <div className="sidebar">
                    <div className="sidebar-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <div className="avatar">{currentUser?.username?.charAt(0).toUpperCase()}</div>
                            <div>
                                <div style={{ fontWeight: 'bold' }}>{currentUser?.username}</div>
                                <div style={{ fontSize: '0.8rem', color: '#10b981' }}>Online</div>
                            </div>
                        </div>
                        <button onClick={handleLogout} style={{
                            background: 'transparent',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-muted)',
                            padding: '5px 10px',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '0.8rem'
                        }}>Logout</button>
                    </div>
                    <div className="user-list">
                        <div className={`user-item ${activeRoom === 'General' ? 'active' : ''}`} onClick={() => setActiveRoom('General')}>
                            <div className="avatar" style={{ background: '#6366f1' }}>#</div>
                            <span>General Public Room</span>
                        </div>
                        {/* Placeholder for other users/rooms */}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="chat-area">
                    <div className="sidebar-header" style={{ borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
                        <h3 style={{ margin: 0 }}>{activeRoom}</h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {isSocketConnected ? 'Connected' : 'Connecting...'}
                        </span>
                    </div>

                    <div className="messages">
                        {messages.map((msg, index) => {
                            const isMyMessage = msg.senderId === currentUser.id;
                            return (
                                <div key={index} className={`message ${isMyMessage ? 'sent' : 'received'}`}>
                                    {!isMyMessage && <div style={{ fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '2px', color: '#a5b4fc' }}>{msg.sender.username}</div>}
                                    {msg.content}
                                    <div className="message-meta">
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="input-area" onSubmit={handleSendMessage}>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Type a message..."
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                        />
                        <button type="submit" className="send-btn">
                            ➤
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Chat;
