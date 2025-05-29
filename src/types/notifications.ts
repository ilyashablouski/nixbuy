export interface INotification {
  createdAt: string,
  id: number,
  meta: {
    chatId?: string, 
    messageId?: number, 
    senderId?: number,
    name?: string | null,
    avatar?: string | null,
    isSystemMessage?: boolean,
  },
  read: boolean,
  text: string,
  type: string,
  updatedAt: string,
  userId: number
}