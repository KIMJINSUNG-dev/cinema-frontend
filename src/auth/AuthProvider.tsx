/***
 * 하위 컴포넌트에 대한 인증(로그인) 정보 관리를 담당하는 컴포넌트
 * 
 * 작성이력
 * -2026-11-18: 파일 생성 및 작성
 ***/

import { useState, type ReactNode } from 'react';
import { AuthContext, type AuthStatus } from './authContext';
import { fetchMyInfo, login as authsLogin, type MyInfoResponse } from '../api/auths';
import { markLoginHistory, setAccessToken } from './tokenStore';

export function AuthProvider({ children }: { children: ReactNode }) {

    const [status, setStatus] = useState<AuthStatus>('GUEST');
    const [user, setUser] = useState<MyInfoResponse | null>(null);

    async function login(email: string, password: string) {

        const loginResponse = await authsLogin(email, password);
        setAccessToken(loginResponse.accessToken);
        markLoginHistory();
        const myInfo = await fetchMyInfo();
        setUser(myInfo);
        setStatus('AUTHENTICATED');
    }

    return (

        <AuthContext.Provider value={{ status, user, login }}>
            {children}
        </AuthContext.Provider>
    );
}