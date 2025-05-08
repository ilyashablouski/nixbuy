import axios from 'axios';

import { getClientToken } from './getClientToken';

export async function getCurrentUserId(): Promise<string | null> {
    try {
        const token = await getClientToken();

        if (!token) {
            throw new Error('Нет accessToken');
        }

        const response = await axios.get(
            process.env.NEXT_PUBLIC_MY_PLOFILE as string,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        return response.data.data.id;
    } catch {
        return null;
    }
}
