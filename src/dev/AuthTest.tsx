/***
 * 로그인 기능 테스트용 임시 컴포넌트
 * 
 * 작성이력
 * -2026-11-17: 파일 생성 및 작성
***/
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchMyInfo, login, reissue } from '../api/auths';
import { markLoginHistory, setAccessToken } from '../auth/tokenStore';
import axios from 'axios';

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
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const loginMutation = useMutation({
    
        mutationFn: async (data: { email: string; password: string }) => {
    
            const loginResponse = await login(data.email, data.password);
            setAccessToken(loginResponse.accessToken);
            markLoginHistory();
            return await fetchMyInfo();
        },
    });
    
    const reissueTestMutation = useMutation({
    
        mutationFn: async () => {
    
            const newToken = await reissue();
            setAccessToken(newToken);
            return getTokenIssuedTime(newToken);
        }
    });

    return (
        <section>
            <form onSubmit={(e) => {

                e.preventDefault();
                loginMutation.mutate({ email, password });
            }}>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type='text' />
                <input value={password} onChange={(e) => setPassword(e.target.value)} type='password' />
                <button type='submit'>로그인</button>
            </form>
            <button type='button' onClick={() => reissueTestMutation.mutate()}>재발급 테스트</button>
            {loginMutation.isPending && <p>로그인 중...</p>}
            {loginMutation.isSuccess && <p>{loginMutation.data.nickname} ({loginMutation.data.role})</p>}
            {loginMutation.isError && <p>{getErrorMessage(loginMutation.error)}</p>}
            {reissueTestMutation.isPending && <p>토큰 재발급 테스트 중...</p>}
            {reissueTestMutation.isSuccess && <p>재발급 성공. 발급 시각: {reissueTestMutation.data}</p>}
            {reissueTestMutation.isError && <p>{getErrorMessage(reissueTestMutation.error)}</p>}
        </section>
    );
}

export default AuthTest;