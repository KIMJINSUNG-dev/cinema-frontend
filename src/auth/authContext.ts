/***
 * AuthProvider의 형식을 정의하는 파일
 * 
 * 작성이력
 * -2026-11-18: 파일 생성 및 작성
 ***/
import { createContext } from 'react';
import type { MyInfoResponse } from '../api/auths';

export type AuthStatus = 'CHECKING' | 'AUTHENTICATED' | 'GUEST';

export interface AuthContextValue {

    status: AuthStatus;
    user:   MyInfoResponse | null;
    login:  (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);