export interface Chat {
    id: string;
    name: string;
    avatar: string;
    status: 'Онлайн' | 'Оффлайн' | string;
    messages: { id: string; text: string; time: string }[];
}

export type ChatMessagesProps = {
    chat: Chat;
};

export type ChatCardProps = {
    chatId: string;
    chatName: string;
    messages: { id: string; text: string; time: string }[];
    unreadCount?: number;
    isActive: boolean;
    onClick: () => void;
    isSupport?: boolean;
    avatar?: string;
};

export interface Message {
    id: string;
    text: string;
    time: string;
}
export interface MessagesListProps {
    chatId: string;
    messages: {
        id: string;
        chatId: string;
        senderId: string;
        text: string;
    }[];
}

export interface ChatListProps {
    chats: Chat[];
    activeChatId: string | null;
    onSelectChat: (id: string) => void;
    calculateUnreadCount: (messages: Chat['messages']) => number;
}

export interface ChatInputProps {
    onSendMessage: (text: string) => void;
    onSendFile: (file: File) => void;
    onSendVoice: (audioBlob: Blob) => void;
}

// export interface MessagesListProps {
//     messages: Message[];
// }

export interface SearchInputProps {
    value: string;
    placeholder?: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    className?: string;
}
