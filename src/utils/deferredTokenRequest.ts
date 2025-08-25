import { getServerToken } from '@/api';

// Кеш для токена чтобы не делать повторные запросы
let tokenCache: { token: string | null; timestamp: number } = {
  token: null,
  timestamp: 0
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 минут

export const getDeferredServerToken = async (delay: number = 100) => {
  // Проверяем кеш
  const now = Date.now();
  if (tokenCache.token && (now - tokenCache.timestamp) < CACHE_DURATION) {
    return { data: { accessToken: tokenCache.token } };
  }

  // Добавляем задержку чтобы не блокировать рендеринг
  await new Promise(resolve => setTimeout(resolve, delay));
  
  try {
    const response = await getServerToken();
    
    // Обновляем кеш
    if (response.data?.accessToken) {
      tokenCache = {
        token: response.data.accessToken,
        timestamp: now
      };
    }
    
    return response;
  } catch (error) {
    console.error('Ошибка получения токена:', error);
    throw error;
  }
};

// Очистка кеша при логауте
export const clearTokenCache = () => {
  tokenCache = { token: null, timestamp: 0 };
};