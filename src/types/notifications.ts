export interface INotification {
  createdAt: string,
  id: number,
  meta: {
    chatId?: string, 
    messageId?: number, 
    senderId?: number,
    senderName?: string | null,
    senderNameShort?: string | null,
    senderAvatar?: string | null,
    isSystemMessage?: boolean,
  },
  read: boolean,
  text: string,
  type: string,
  updatedAt: string,
  userId: number
}