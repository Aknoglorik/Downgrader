import React, { useEffect, useRef } from 'react';
import { useNikita } from '../helpers/useNikita';
import { createPortal } from 'react-dom';
import './nikita.css'; // стили ниже


export const NikitaModal: React.FC = () => {
    const {
        isOpen,
        toggleWidget,
        draftText,
        setDraftText,
        messages,
        isLoading,
        error,
        sendMessage,
    } = useNikita();

    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isOpen, isLoading]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void sendMessage();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            void sendMessage();
        }
    };

    const content = (
        <div className="widget-container">
            {isOpen ? (
                <div className="widget-window">
                    <div className="widget-header">
                        <img className='ava' src='/nikita_live.webp' />
                        <span>Никита (Тех. поддержка)</span>
                        <button type="button" onClick={toggleWidget} aria-label="Свернуть">
                            ✕
                        </button>
                    </div>

                    <div className="widget-messages">
                        {messages.length === 0 && (
                            <div className="widget-empty">Напишите сообщение, чтобы начать диалог</div>
                        )}

                        {messages.map((msg) => (
                            <div
                            key={msg.id}
                            className={`widget-bubble ${
                                msg.sender === 'user' ? 'widget-bubble--user' : 'widget-bubble--bot'
                            }`}
                            >
                            {msg.text}
                            </div>
                        ))}

                        {isLoading && (
                            <div className="widget-bubble widget-bubble--bot widget-typing">Печатает...</div>
                        )}

                        {error && <div className="widget-error">{error}</div>}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="widget-form" onSubmit={handleSubmit}>
                        <textarea
                            value={draftText}
                            onChange={(e) => setDraftText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={2}
                            placeholder="Введите сообщение..."
                            disabled={isLoading}
                        />
                        <button type="submit" disabled={isLoading || !draftText.trim()}>
                            Отправить
                        </button>
                    </form>
                </div>

            ) : (
                <button type="button" className="widget-trigger-btn" onClick={toggleWidget}>
                    💬 Чат
                </button>
            )}
        </div>
    );

    if (typeof document === 'undefined') return content;
    return createPortal(content, document.body);
};
