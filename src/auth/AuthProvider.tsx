/***
 * 하위 컴포넌트에 대한 인증(로그인) 정보 관리를 담당하는 컴포넌트
 * 
 * 작성이력
 * -2026-11-18: 파일 생성 및 작성
 * -2026-11-19: 인증(로그인) 실패 시 로그아웃 처리를 담당하는 authFail 함수 작성 및
 *              로그아웃 처리 전파를 담당하는 authFailure.ts에의 authFail 등록 및 해제 처리 반영
 ***/
import { useEffect, useState, type ReactNode } from 'react';
import { AuthContext, type AuthStatus } from './authContext';
import { fetchMyInfo, login as authsLogin, logout as authsLogout, type MyInfoResponse } from '../api/auths';
import { clearAccessToken, clearLoginHistory, hasLoginHistory, markLoginHistory, setAccessToken } from './tokenStore';
import { refreshAccessToken } from './refresh';
import axios from 'axios';
import { broadcastAuth, onAuthMessage } from './authChannel';
import { setAuthFailureHandler } from './authFailure';

export function AuthProvider({ children }: { children: ReactNode }) {

    const [status, setStatus] = useState<AuthStatus>(
        hasLoginHistory() ? 'CHECKING' : 'GUEST'
    );
    const [user, setUser] = useState<MyInfoResponse | null>(null);

    async function login(email: string, password: string) {

        const loginResponse = await authsLogin(email, password);
        setAccessToken(loginResponse.accessToken);
        markLoginHistory();
        const myInfo = await fetchMyInfo();
        setUser(myInfo);
        setStatus('AUTHENTICATED');
        broadcastAuth('LOGIN');
    }

    async function logout() {

        try {

            await authsLogout();
        } catch { 

            // 토큰 만료 및 서버 오류여도 로컬 로그아웃 진행
        }
        clearAccessToken();
        clearLoginHistory();
        setUser(null);
        setStatus('GUEST');
        broadcastAuth('LOGOUT');
    }

    useEffect(() => {

        async function restore() {

            try {

                await refreshAccessToken();
                const myInfo = await fetchMyInfo();
                setUser(myInfo);
                setStatus('AUTHENTICATED');
            } catch (error) {

                if (axios.isAxiosError(error) && error.response?.status === 401) {

                    clearLoginHistory();
                }
                setStatus('GUEST');
            }
        }

        const stopListening = onAuthMessage((message) => {

            switch (message) {

                case 'LOGIN':
                    void restore();
                    break;

                case 'LOGOUT':
                    clearAccessToken();
                    setUser(null);
                    setStatus('GUEST');
                    break;
            }
        });
        
        function authFail() {

            clearAccessToken();
            clearLoginHistory();
            setUser(null);
            setStatus('GUEST');
            broadcastAuth('LOGOUT');
        }

        if (hasLoginHistory()) {

            void restore();
        }

        setAuthFailureHandler(authFail);

        return () => {
        
            stopListening();
            setAuthFailureHandler(null);
        }
    }, []);

    return (

        <AuthContext.Provider value={{ status, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}