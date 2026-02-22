import React, { useState, useEffect } from 'react';
import ChatSidebar from './ChatSidebar';
import ChatWindow from './ChatWindow';
import ChatInput from './ChatInput';
import { sendMessageToHF } from '../../services/brokodApi';
import './BroKod.css';

const BroKod = ({ user, onBack }) => {
    const [messages, setMessages] = useState(() => {
        const saved = localStorage.getItem('brokod_messages');
        return saved ? JSON.parse(saved) : [];
    });
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        localStorage.setItem('brokod_messages', JSON.stringify(messages));
    }, [messages]);

    const handleSendMessage = async (text, imageData = null) => {
        if (!text.trim() && !imageData) return;

        const userMessage = {
            id: Date.now(),
            text,
            role: 'user',
            image: imageData,
            sender: user.fullName
        };
        setMessages(prev => [...prev, userMessage]);

        const aiMessageId = Date.now() + 1;
        const initialAiMessage = { id: aiMessageId, text: '', role: 'assistant' };
        setMessages(prev => [...prev, initialAiMessage]);

        setIsTyping(true);

        try {
            await sendMessageToHF(text, messages, (fullText) => {
                setIsTyping(false);
                setMessages(prev => prev.map(msg =>
                    msg.id === aiMessageId ? { ...msg, text: fullText } : msg
                ));
            }, imageData);
        } catch (error) {
            console.error("BroKod Error:", error);
            const errorMessage = {
                id: Date.now() + 2,
                text: `Oops! Something went wrong. ${error.message || "I couldn't connect."}`,
                role: 'assistant',
                isError: true
            };
            setMessages(prev => prev.map(msg =>
                msg.id === aiMessageId && msg.text === ''
                    ? errorMessage
                    : msg
            ).filter(msg => msg.id !== aiMessageId || msg.text !== ''));
        } finally {
            setIsTyping(false);
        }
    };

    const handleNewChat = () => {
        if (window.confirm("Start a fresh session with BroKod?")) {
            setMessages([]);
            localStorage.removeItem('brokod_messages');
        }
    };

    return (
        <div className="brokod-container animate-fade-in">
            <ChatSidebar onNewChat={handleNewChat} onBack={onBack} user={user} />
            <div className="brokod-main">
                <ChatWindow
                    messages={messages}
                    onCardClick={handleSendMessage}
                    isTyping={isTyping}
                    user={user}
                />
                <ChatInput onSend={handleSendMessage} disabled={isTyping} />
            </div>
        </div>
    );
};

export default BroKod;
