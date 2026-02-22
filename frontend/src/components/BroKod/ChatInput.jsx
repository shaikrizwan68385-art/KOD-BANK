import React, { useState, useRef } from 'react';
import {
    ImageIcon,
    SendHorizontal,
    X,
    Mic
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatInput = ({ onSend, disabled }) => {
    const [message, setMessage] = useState('');
    const [image, setImage] = useState(null);
    const fileInputRef = useRef(null);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        if (disabled) return;
        if (e && e.key && e.key !== 'Enter') return;
        if (e && e.shiftKey) return;
        if (e) e.preventDefault();

        if (message.trim() || image) {
            onSend(message, image);
            setMessage('');
            setImage(null);
        }
    };

    return (
        <div className="brokod-input-container">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                style={{ display: 'none' }}
            />

            <AnimatePresence>
                {image && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        style={{
                            position: 'relative',
                            width: '80px',
                            height: '80px',
                            marginBottom: '12px',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            border: '2px solid var(--brokod-primary)'
                        }}
                    >
                        <img src={image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button
                            onClick={() => setImage(null)}
                            style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                background: 'rgba(0,0,0,0.6)',
                                borderRadius: '50%',
                                padding: '2px',
                                color: 'white',
                                border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <X size={14} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{
                background: 'var(--brokod-card)',
                border: '1px solid var(--brokod-border)',
                borderRadius: '24px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                opacity: disabled ? 0.7 : 1,
            }}>
                <button
                    onClick={() => fileInputRef.current.click()}
                    style={{ background: 'transparent', border: 'none', color: 'var(--brokod-text-dim)', cursor: 'pointer' }}
                    className="hover-primary"
                >
                    <ImageIcon size={20} />
                </button>

                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleSubmit}
                    placeholder={disabled ? "BroKod is typing..." : "Talk to BroKod..."}
                    disabled={disabled}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        color: 'white',
                        fontSize: '1rem',
                        resize: 'none',
                        height: '24px',
                        flex: 1,
                        padding: '4px 0',
                        fontFamily: 'inherit',
                    }}
                    rows={1}
                />

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Mic size={20} color="var(--brokod-text-dim)" style={{ cursor: 'pointer' }} />
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSubmit()}
                        disabled={disabled || (!message.trim() && !image)}
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: (message.trim() || image) ? 'var(--brokod-primary)' : 'var(--brokod-border)',
                            color: (message.trim() || image) ? '#000' : '#666',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: 'none',
                            cursor: (message.trim() || image) ? 'pointer' : 'default'
                        }}
                    >
                        <SendHorizontal size={20} />
                    </motion.button>
                </div>
            </div>
            <style>{`
                .hover-primary:hover { color: var(--brokod-primary) !important; }
            `}</style>
        </div>
    );
};

export default ChatInput;
