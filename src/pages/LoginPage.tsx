/***
 * 로그인 페이지 컴포넌트
 * 
 * 작성이력
 * -2026-11-23: 파일 생성 및 작성
 ***/
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { Link, useLocation } from 'react-router';
import { getErrorMessage } from '../api/errors';

function isSignedup(state: unknown): boolean {

    return typeof state === 'object' && state !== null && 'signedUp' in state && state.signedUp === true;
}

function LoginPage() {

    const auth = useAuth();
    const location = useLocation();
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const loginMutation = useMutation({
        
        mutationFn: async (data: {email: string; password: string }) => {
            
            await auth.login(data.email, data.password);
        },
    });
    
    const signedUp = isSignedup(location.state);

    return (
        <section>
            {signedUp && <p>회원가입이 완료되었습니다.</p>}
            <form onSubmit={(e) => {

                e.preventDefault();
                loginMutation.mutate({ email, password });
            }}>
                <label htmlFor='email'>이메일</label>
                <input
                    id='email'
                    autoComplete='email'
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    type='email'
                />
                <label htmlFor='password'>비밀번호</label>
                <input 
                    id='password'
                    value={password} 
                    autoComplete='current-password' 
                    onChange={(e) => setPassword(e.target.value)} 
                    type='password' 
                />
                <button type='submit' disabled={loginMutation.isPending}>
                    {loginMutation.isPending ? '로그인 중...' : '로그인'}
                </button>
                {loginMutation.isError && <p>{getErrorMessage(loginMutation.error)}</p>}
            </form>
            <p>계정이 없으신가요? <Link to='/signup'>회원가입</Link></p>
        </section>
    );
}

export default LoginPage;