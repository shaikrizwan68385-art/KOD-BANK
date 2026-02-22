import React, { useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
    Sparkles,
    Terminal,
    Lightbulb,
    Rocket,
    AlertCircle,
    Bot
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatWindow = ({ messages, onCardClick, isTyping, user }) => {
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const starterCards = [
        { icon: Terminal, text: 'How do I transfer money securely?', color: '#fbbf24' },
        { icon: Sparkles, text: 'Explain fixed deposits to me', color: '#fbbf24' },
        { icon: Rocket, text: 'Tips for saving 20% of my income', color: '#fbbf24' },
        { icon: Lightbulb, text: 'Show me my recent transactions', color: '#fbbf24' },
    ];

    return (
        <div className="brokod-main">
            <header className="brokod-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Bot size={24} color="var(--brokod-primary)" />
                    <div>
                        <h2 style={{ fontSize: '1rem', fontWeight: '700' }}>BroKod AI Agent</h2>
                        <span style={{ fontSize: '0.7rem', color: 'var(--success)' }}>Online & Ready to help</span>
                    </div>
                </div>
            </header>

            <div className="brokod-messages">
                {messages.length === 0 ? (
                    <div className="brokod-hero">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                        >
                            <div className="brokod-logo-large">
                                <Bot size={40} />
                            </div>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem' }}>
                                Yo <span style={{ color: 'var(--brokod-primary)' }}>{user.fullName.split(' ')[0]}</span>!
                            </h1>
                            <p style={{ color: 'var(--brokod-text-dim)', maxWidth: '500px', fontSize: '1.1rem' }}>
                                I'm BroKod, your banking buddy. Need help with transfers, tips, or just want to chat about finance? I got you.
                            </p>
                        </motion.div>

                        <div className="brokod-card-grid">
                            {starterCards.map((card, idx) => (
                                <motion.div
                                    key={idx}
                                    whileHover={{ y: -5, borderColor: 'var(--brokod-primary)' }}
                                    onClick={() => onCardClick(card.text)}
                                    className="brokod-starter-card"
                                >
                                    <card.icon size={20} color="var(--brokod-primary)" style={{ marginBottom: '10px' }} />
                                    <p style={{ fontSize: '0.9rem', fontWeight: '500' }}>{card.text}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <AnimatePresence>
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={msg.role === 'user' ? 'brokod-message-user' : 'brokod-message-ai'}
                                >
                                    {msg.role === 'user' ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            {msg.image && (
                                                <img
                                                    src={msg.image}
                                                    style={{ maxWidth: '300px', borderRadius: '12px', border: '2px solid rgba(0,0,0,0.1)' }}
                                                    alt="Uploaded"
                                                />
                                            )}
                                            <div style={{ fontWeight: '500' }}>{msg.text}</div>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            <div className="prose prose-invert" style={{ color: msg.isError ? 'var(--error)' : 'inherit' }}>
                                                {msg.isError && <AlertCircle size={16} inline style={{ marginRight: '8px' }} />}
                                                <ReactMarkdown>{msg.text}</ReactMarkdown>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                            {isTyping && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="brokod-message-ai"
                                    style={{ width: 'fit-content' }}
                                >
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} style={{ width: '8px', height: '8px', background: 'var(--brokod-primary)', borderRadius: '50%' }} />
                                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} style={{ width: '8px', height: '8px', background: 'var(--brokod-primary)', borderRadius: '50%' }} />
                                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} style={{ width: '8px', height: '8px', background: 'var(--brokod-primary)', borderRadius: '50%' }} />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatWindow;
