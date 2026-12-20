import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    type ReactNode,
} from 'react';

const STORAGE_KEY_OPEN = 'widget_is_open';
const STORAGE_KEY_DRAFT = 'widget_draft';
const STORAGE_KEY_MESSAGES = 'widget_messages';

// Генерация UUIDv4 с фолбэком для небезопасного контекста (HTTP)
const generateId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
};

export interface ChatMessage {
    id: string;
    sender: 'user' | 'bot';
    text: string;
    timestamp: number;
}

interface NikitaContextType {
    isOpen: boolean;
    setIsOpen: (value: boolean) => void;
    toggleWidget: () => void;
    draftText: string;
    setDraftText: (text: string) => void;
    messages: ChatMessage[];
    isLoading: boolean;
    error: string | null;
    sendMessage: (text?: string) => Promise<void>;
    clearMessages: () => void;
}

const NikitaContext = createContext<NikitaContextType | undefined>(undefined);

export const NikitaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isOpen, setIsOpen] = useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        try {
            const saved = localStorage.getItem(STORAGE_KEY_OPEN);
            return saved !== null ? JSON.parse(saved) : true;
        } catch {
            return true;
        }
    });

    const [draftText, setDraftText] = useState<string>(() => {
        if (typeof window === 'undefined') return '';
        try {
            return localStorage.getItem(STORAGE_KEY_DRAFT) || '';
        } catch {
            return '';
        }
    });

    const [messages, setMessages] = useState<ChatMessage[]>(() => {
        if (typeof window === 'undefined') return [];
        try {
            const saved = localStorage.getItem(STORAGE_KEY_MESSAGES);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY_OPEN, JSON.stringify(isOpen));
        } catch {}
    }, [isOpen]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY_DRAFT, draftText);
        } catch {}
    }, [draftText]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
        } catch {}
    }, [messages]);

    const toggleWidget = useCallback(() => {
        setIsOpen((prev) => !prev);
    }, []);

    const clearMessages = useCallback(() => {
        setMessages([]);
        setError(null);
    }, []);

    const sendMessage = useCallback(
        async (overrideText?: string) => {
            const content = (overrideText ?? draftText).trim();
            if (!content || isLoading) return;

            const userMessage: ChatMessage = {
                id: generateId(),
                sender: 'user',
                text: content,
                timestamp: Date.now(),
            };

            setMessages((prev) => [...prev, userMessage]);
            if (overrideText === undefined) {
                setDraftText('');
            }
            setIsLoading(true);
            setError(null);

            try {
                const response = await fetch('/api/nikita/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ message: content }),
                });

                let data;
                if (!response.ok) {
                    data = 'ааа ээээ мозги мне офнули';
                } else {
                    data = await response.json();
                }

                // Подстраивается под популярные форматы ответа: { reply }, { message }, { text } или просто строка
                const replyText =
                    typeof data === 'string'
                        ? data
                        : data.reply ?? data.message ?? data.text ?? JSON.stringify(data);

                const botMessage: ChatMessage = {
                    id: generateId(),
                    sender: 'bot',
                    text: String(replyText),
                    timestamp: Date.now(),
                };

                setMessages((prev) => [...prev, botMessage]);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Не удалось отправить сообщение');
            } finally {
                setIsLoading(false);
            }
    }, [draftText, isLoading]);

    return (
        <NikitaContext.Provider
            value={{
            isOpen,
            setIsOpen,
            toggleWidget,
            draftText,
            setDraftText,
            messages,
            isLoading,
            error,
            sendMessage,
            clearMessages,
            }}
        >
            {children}
        </NikitaContext.Provider>
    );
};

export const useNikita = () => {
    const ctx = useContext(NikitaContext);
    if (!ctx) throw new Error('useNikita должен использоваться внутри NikitaProvider');
        return ctx;
};
