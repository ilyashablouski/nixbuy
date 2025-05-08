import { getServerToken, refreshAccessToken } from '@/api/token/token';

export const getClientToken = async (): Promise<string | null> => {
    try {
        const tokenResponse = await getServerToken();
        let token = tokenResponse?.data?.accessToken;

        if (!token) {
            const refreshToken = tokenResponse?.data?.refreshToken;
            if (refreshToken) {
                const resRefreshAccessToken = await refreshAccessToken(
                    refreshToken
                );
                token = resRefreshAccessToken?.data?.accessToken;
            }
        }

        return token || null;
    } catch {
        return null;
    }
};
