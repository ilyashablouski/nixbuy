import { jwtDecode } from 'jwt-decode';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { refreshAccessToken } from '@/api';

export async function GET() {
  const cookiesStore = await cookies();
  const accessToken = cookiesStore.get('accessToken')?.value;
  const refreshToken = cookiesStore.get('refreshToken')?.value;

  if (!refreshToken) {
    return NextResponse.json({ error: 'Refresh token not found in cookies' }, { status: 401 });
  }

  if (!accessToken) {
    const refreshResponse = await refreshAccessToken(refreshToken);
    const newAccessToken = refreshResponse.data.accessToken;

    if (!newAccessToken) {
      return NextResponse.json({ error: 'Failed to refresh access token' }, { status: 401 });
    }

    const decodedNewAccessToken = jwtDecode(newAccessToken as string);

    cookiesStore.set('accessToken', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      expires: new Date(decodedNewAccessToken.exp! * 1000),
      sameSite: 'strict',
    });
    return NextResponse.json(
      {
        accessToken: newAccessToken,
        refreshToken,
        status: 'new_access_token',
      },
      { status: 200 },
    );
  }

  return NextResponse.json({ accessToken, refreshToken }, { status: 200 });
}
