/***
 * 로그인 기능 테스트용 임시 컴포넌트
 * 
 * 작성이력
 * -2026-11-17: 파일 생성 및 작성
 * -2026-11-18: 로그인 기능을 AuthProvider 기반으로 수정
***/
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '../auth/useAuth';
import axios from 'axios';
import { refreshAccessToken } from '../auth/refresh';

function getErrorMessage(error: unknown) {

    if (axios.isAxiosError(error) && typeof error.response?.data === 'string') {

        return error.response.data;
    }

    return '요청에 실패했습니다.';
}

function getTokenIssuedTime(token: string) {

    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const { iat } = JSON.parse(json);
    return new Date(iat * 1000).toLocaleTimeString();
}

function AuthTest() {
    
    const auth = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const loginMutation = useMutation({
    
        mutationFn: async (data: { email: string; password: string }) => {
    
            await auth.login(data.email, data.password);
        },
    });
    
    const reissueTestMutation = useMutation({
    
        mutationFn: async () => {
    
            const newToken = await refreshAccessToken();
            return getTokenIssuedTime(newToken);
        }
    });

    return (
        <section>
            <p>상태: {auth.status}</p>
            <form onSubmit={(e) => {

                e.preventDefault();
                loginMutation.mutate({ email, password });
            }}>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type='text' />
                <input value={password} onChange={(e) => setPassword(e.target.value)} type='password' />
                <button type='submit'>로그인</button>
            </form>
            <button type='button' onClick={() => reissueTestMutation.mutate()}>재발급 테스트</button>
            {auth.user && <button type='button' onClick={() => auth.logout()}>로그아웃</button>}
            {loginMutation.isPending && <p>로그인 중...</p>}
            {auth.user && <p>{auth.user.nickname} ({auth.user.role})</p>}
            {loginMutation.isError && <p>{getErrorMessage(loginMutation.error)}</p>}
            {reissueTestMutation.isPending && <p>토큰 재발급 테스트 중...</p>}
            {reissueTestMutation.isSuccess && <p>재발급 성공. 발급 시각: {reissueTestMutation.data}</p>}
            {reissueTestMutation.isError && <p>{getErrorMessage(reissueTestMutation.error)}</p>}
        </section>
    );
}

export default AuthTest;