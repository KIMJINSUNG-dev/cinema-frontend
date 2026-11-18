/***
 * AuthContext 사용 및 사용 방식 검증을 담당하는 파일
 * 
 * 작성이력
 * -2026-11-18: 파일 생성 및 작성
 ***/

import { useContext } from 'react';
import { AuthContext } from './authContext';

export function useAuth() {

    const value = useContext(AuthContext);
    if (value === null) {

        throw new Error('useAuth는 AuthProvider 안에서만 사용할 수 있습니다.');
    }
    return value;
}