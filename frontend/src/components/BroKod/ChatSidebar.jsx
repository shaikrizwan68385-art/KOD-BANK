import React, { useState } from 'react';
import {
    MessageSquare,
    Search,
    History,
    Star,
    Settings,
    PanelLeft,
    Plus,
    ArrowLeft,
    LayoutDashboard
} from 'lucide-react';
import { motion } from 'framer-motion';

const ChatSidebar = ({ onNewChat, onBack, user }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const menuItems = [
        { icon: MessageSquare, label: 'Recent Chats', active: true },
        { icon: Star, label: 'Favorites' },
    ];

    return (
        <motion.div
            animate={{ width: isCollapsed ? '80px' : '280px' }}
            className="brokod-sidebar"
            style={{
                width: isCollapsed ? '80px' : '280px',
                transition: 'width 0.3s ease'
            }}
        >
            <div style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {!isCollapsed && (
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            background: 'var(--brokod-primary)',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#000',
                            fontWeight: 'bold'
                        }}>B</div>
                        <span style={{ fontWeight: '700', fontSize: '1.2rem', color: 'var(--brokod-primary)' }}>BroKod</span>
                    </div>
                )}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    style={{ padding: '8px', borderRadius: '8px', color: 'var(--brokod-text-dim)', background: 'transparent', border: 'none', cursor: 'pointer' }}
                >
                    <PanelLeft size={20} />
                </button>
            </div>

            <div style={{ padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                    onClick={onBack}
                    className="btn-brokod"
                    style={{
                        background: 'transparent',
                        border: '1px solid var(--brokod-border)',
                        color: 'var(--brokod-text-main)',
                        justifyContent: isCollapsed ? 'center' : 'flex-start'
                    }}
                >
                    <ArrowLeft size={18} />
                    {!isCollapsed && "Exit Chat"}
                </button>

                {!isCollapsed && (
                    <button
                        onClick={onNewChat}
                        className="btn-brokod"
                        style={{ width: '100%', justifyContent: 'center' }}
                    >
                        <Plus size={18} />
                        New Chat
                    </button>
                )}
            </div>

            <div style={{ flex: 1, padding: '0 12px' }}>
                {menuItems.map((item, idx) => (
                    <button
                        key={idx}
                        style={{
                            width: '100%',
                            padding: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            borderRadius: '10px',
                            color: item.active ? 'var(--brokod-primary)' : 'var(--brokod-text-dim)',
                            background: item.active ? 'rgba(255, 204, 0, 0.1)' : 'transparent',
                            border: 'none',
                            marginBottom: '4px',
                            cursor: 'pointer',
                            textAlign: 'left'
                        }}
                    >
                        <item.icon size={20} />
                        {!isCollapsed && <span style={{ fontSize: '14px', fontWeight: '500' }}>{item.label}</span>}
                    </button>
                ))}
            </div>

            <div style={{ padding: '20px', borderTop: '1px solid var(--brokod-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--brokod-text-dim)' }}>
                    <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'var(--brokod-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold'
                    }}>
                        {user?.fullName?.charAt(0) || 'U'}
                    </div>
                    {!isCollapsed && (
                        <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '14px', color: 'white', fontWeight: '600' }}>{user.fullName}</p>
                            <p style={{ fontSize: '11px' }}>KOD Bank Member</p>
                        </div>
                    )}
                    {!isCollapsed && <Settings size={18} style={{ cursor: 'pointer' }} />}
                </div>
            </div>
        </motion.div>
    );
};

export default ChatSidebar;
