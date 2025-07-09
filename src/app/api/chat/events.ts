export enum SubscribeEventEnum {
  CreateMessage = 'message:create',
  GetChat = 'chat:get',
  GetMessages = 'message:old',
  JoinRooms = 'joinRooms',
  GetChats = 'chats:get',
  ReadNotification = 'notification:read',
  ReadNotifications = 'notifications:read',
  GetNotifications = 'notifications:get',
  DisputeInit = 'arbitrage:initiate',
  DisputeInitiated = 'arbitrage:initiated',
}

export enum EmitEventEnum {
  CreateMessageWithFile = 'message:file:create',
  ChangeOnline = 'user:changeOnline',
  JoinedRooms = 'joinedRooms',
  NewMessage = 'message:new',
  NewChat = 'chat:new',
  NewChatConversation = 'chat:new:conversation',
  GetChat = 'chat:get',
  ActivateChat = 'chat:setActive',
  DeactivateChat = 'chat:setInactive',
  StartHeartbeat = 'chat:heartbeat',
  MessageList = 'messages:list',
  ChatList = 'chats:list',
  Error = 'errors:get',
  NewNotification = 'notification:get',
}
